import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Crown,
  CheckCircle2,
  CreditCard,
  Zap,
  ShieldCheck,
  Receipt,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  getCurrentUser,
  refreshUserProfile,
  fetchPublicConfig,
  submitProCheckout,
  fetchMyPayments,
  AuthUser,
  PaymentOrder,
  PublicPlatformConfig,
} from '../../services/authService';

export const BillingStudio: React.FC = () => {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [config, setConfig] = useState<PublicPlatformConfig>({
    defaultFreeLimit: 20,
    proMonthlyPrice: 9,
    proYearlyPrice: 79,
    googleClientId: '',
    upiOrPaymentLink: '',
  });
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [payMethod, setPayMethod] = useState<'card_checkout' | 'upi_manual'>('card_checkout');
  const [txRef, setTxRef] = useState('');
  const [payments, setPayments] = useState<PaymentOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    fetchPublicConfig().then(setConfig);
    refreshUserProfile().then((u) => {
      if (u) setUser(u);
    });
    fetchMyPayments()
      .then(setPayments)
      .catch(() => null);
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setNotice({ ok: false, msg: 'Please log in first to upgrade your account.' });
      return;
    }
    if (payMethod === 'upi_manual' && !txRef.trim()) {
      setNotice({ ok: false, msg: 'Enter your UPI / payment transaction reference ID.' });
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      const res = await submitProCheckout(billingCycle, payMethod, txRef);
      setUser(res.user);
      setPayments((prev) => [res.order, ...prev]);
      setTxRef('');
      if (res.order.status === 'paid') {
        setNotice({
          ok: true,
          msg: `Welcome to AlphaStudio Pro! Unlimited posts unlocked (${res.order.transactionRef}).`,
        });
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      } else {
        setNotice({
          ok: true,
          msg: `Payment submitted (${res.order.transactionRef}). Pending Admin approval in Admin Panel.`,
        });
      }
    } catch (err: any) {
      setNotice({ ok: false, msg: err.message || 'Checkout failed' });
    } finally {
      setLoading(false);
    }
  };

  const used = user?.postsUsed ?? Number(localStorage.getItem('alphapost_guest_posts_used') || '0');
  const limit = user?.freePostLimit ?? config.defaultFreeLimit;
  const pct = Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  const isPro = user?.plan === 'pro' || user?.role === 'admin';
  const activePrice = billingCycle === 'yearly' ? config.proYearlyPrice : config.proMonthlyPrice;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#FAFAFA]">
              Subscription &amp; Pro Upgrade
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Start free with {limit} automated posts. Upgrade to Pro for unlimited publishing, 24/7 crons, and priority Gemini Pro models.
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1.5 rounded-full border-2 font-mono text-xs font-extrabold ${
            isPro
              ? 'border-[#4ADE80] bg-[#4ADE80]/15 text-[#4ADE80]'
              : 'border-[#FFD21F] bg-[#FFD21F]/15 text-[#FFD21F]'
          }`}
        >
          {isPro ? '★ PRO UNLIMITED ACTIVE' : `FREE STARTER · ${used} / ${limit} POSTS USED`}
        </span>
      </div>

      {!user && (
        <div className="nb-card-static border-[#FFD21F] p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#FDE68A]">
            Sign in with Google or email to sync your 20-post quota and unlock Pro across devices.
          </span>
          <Link to="/login" className="nb-btn-yellow text-xs px-4 py-2">
            Log in / Sign up
          </Link>
        </div>
      )}

      {/* Usage Quota Meter */}
      <div className="nb-card-static p-5">
        <div className="flex items-center justify-between text-xs font-bold mb-2">
          <span className="text-[#FAFAFA]">Monthly / Starter Publishing Quota</span>
          <span className="font-mono text-[#22D3EE]">
            {isPro ? 'UNLIMITED POSTS' : `${Math.max(0, limit - used)} free posts remaining`}
          </span>
        </div>
        <div className="h-3 w-full bg-[#09090B] border-2 border-[#2B2B36] overflow-hidden">
          <div
            className={`h-full transition-all ${
              isPro ? 'bg-[#4ADE80] w-full' : pct >= 90 ? 'bg-[#FF5E3A]' : 'bg-[#FFD21F]'
            }`}
            style={{ width: isPro ? '100%' : `${pct}%` }}
          />
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-start gap-2.5 border-2 p-4 text-xs font-bold ${
            notice.ok
              ? 'border-[#4ADE80] bg-[#4ADE80]/10 text-[#86EFAC]'
              : 'border-[#FF5E3A] bg-[#FF5E3A]/10 text-[#FCA5A5]'
          }`}
        >
          {notice.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{notice.msg}</span>
        </div>
      )}

      {/* Plans + Checkout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Plans Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#FAFAFA]">Choose Your Plan</h2>
            <div className="inline-flex border-2 border-[#2B2B36] bg-[#09090B] p-1">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3 py-1 text-xs font-extrabold ${
                  billingCycle === 'monthly' ? 'bg-[#FFD21F] text-[#09090B]' : 'text-[#A1A1AA]'
                }`}
              >
                Monthly (${config.proMonthlyPrice})
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-3 py-1 text-xs font-extrabold ${
                  billingCycle === 'yearly' ? 'bg-[#22D3EE] text-[#09090B]' : 'text-[#A1A1AA]'
                }`}
              >
                Yearly (${config.proYearlyPrice} · Save 27%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Free Card */}
            <div className="nb-card-static p-5 space-y-4">
              <div>
                <span className="font-mono text-[10px] uppercase text-[#A1A1AA]">Starter Tier</span>
                <h3 className="font-display text-xl font-extrabold text-[#FAFAFA]">Free</h3>
                <p className="font-display text-3xl font-extrabold text-[#FAFAFA] mt-1">
                  $0 <span className="text-xs font-normal text-[#A1A1AA]">/ forever</span>
                </p>
              </div>
              <ul className="space-y-2 text-xs text-[#D4D4D8]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> {limit} Free Posts &amp; AI Videos
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> Blogger &amp; Bluesky Connect
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> BYOK Gemini Key
                </li>
              </ul>
            </div>

            {/* Pro Card */}
            <div className="nb-card-accent p-5 space-y-4 border-[#FFD21F]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase text-[#FFD21F]">Recommended</span>
                <span className="rounded bg-[#FFD21F] px-2 py-0.5 font-mono text-[10px] font-black text-[#09090B]">
                  PRO
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold text-[#FAFAFA]">Pro Creator</h3>
                <p className="font-display text-3xl font-extrabold text-[#FFD21F] mt-1">
                  ${activePrice}{' '}
                  <span className="text-xs font-normal text-[#A1A1AA]">
                    / {billingCycle === 'yearly' ? 'year' : 'month'}
                  </span>
                </p>
              </div>
              <ul className="space-y-2 text-xs text-[#FAFAFA] font-medium">
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#FFD21F]" /> <strong>Unlimited</strong> Posts &amp; Videos
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#FFD21F]" /> Gemini 2.5 Pro &amp; Priority Models
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#FFD21F]" /> Unlimited Blogger &amp; Social Crons
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Checkout Box */}
        <div className="lg:col-span-5">
          <form onSubmit={handleCheckout} className="nb-card-static p-5 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-[#FAFAFA] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#FFD21F]" /> Upgrade Checkout
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayMethod('card_checkout')}
                className={`border-2 py-2 text-xs font-extrabold ${
                  payMethod === 'card_checkout'
                    ? 'border-[#FFD21F] bg-[#FFD21F]/15 text-[#FFD21F]'
                    : 'border-[#2B2B36] bg-[#09090B] text-[#A1A1AA]'
                }`}
              >
                Instant Card
              </button>
              <button
                type="button"
                onClick={() => setPayMethod('upi_manual')}
                className={`border-2 py-2 text-xs font-extrabold ${
                  payMethod === 'upi_manual'
                    ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                    : 'border-[#2B2B36] bg-[#09090B] text-[#A1A1AA]'
                }`}
              >
                UPI / Payment Link
              </button>
            </div>

            {payMethod === 'card_checkout' ? (
              <div className="space-y-3 border-2 border-[#2B2B36] bg-[#09090B] p-3 text-xs text-[#A1A1AA]">
                <p className="font-bold text-[#FAFAFA]">Instant Card / Test Activation</p>
                <p>
                  Simulates Stripe/Razorpay card checkout and immediately upgrades your account to{' '}
                  <strong className="text-[#4ADE80]">PRO</strong> in MongoDB Atlas.
                </p>
              </div>
            ) : (
              <div className="space-y-3 border-2 border-[#2B2B36] bg-[#09090B] p-3 text-xs">
                {config.upiOrPaymentLink ? (
                  <div className="flex items-center justify-between gap-2 text-[#22D3EE] font-mono">
                    <span className="truncate">{config.upiOrPaymentLink}</span>
                    {config.upiOrPaymentLink.startsWith('http') && (
                      <a
                        href={config.upiOrPaymentLink}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 underline flex items-center gap-1"
                      >
                        Pay <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-[#A1A1AA]">
                    Send ${activePrice} via Admin UPI / Razorpay link and submit your UTR/Transaction ID below for Admin approval.
                  </p>
                )}
                <input
                  type="text"
                  placeholder="Enter UTR / Transaction ID (e.g. UPI40928172)"
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  className="nb-input w-full px-3 py-2 text-xs font-mono"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || isPro}
              className="nb-btn-yellow w-full py-3 text-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              {isPro
                ? 'Pro Plan Already Active'
                : loading
                ? 'Processing...'
                : payMethod === 'card_checkout'
                ? `Pay $${activePrice} & Activate Pro`
                : `Submit $${activePrice} Payment Proof`}
            </button>
          </form>
        </div>
      </div>

      {/* Payment Receipts */}
      {payments.length > 0 && (
        <div className="nb-card-static p-5 space-y-3">
          <h3 className="font-display text-sm font-extrabold text-[#FAFAFA] flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#22D3EE]" /> Your Billing History
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#2B2B36] font-mono text-[11px] text-[#A1A1AA]">
                  <th className="py-2">Plan</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Reference</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-[#2B2B36]/50">
                    <td className="py-2 font-bold text-[#FAFAFA]">{p.planName}</td>
                    <td className="py-2 font-mono text-[#FFD21F]">${p.amount}</td>
                    <td className="py-2 font-mono text-[#A1A1AA]">{p.transactionRef}</td>
                    <td className="py-2">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          p.status === 'paid'
                            ? 'bg-[#4ADE80]/20 text-[#4ADE80]'
                            : p.status === 'pending'
                            ? 'bg-[#FFD21F]/20 text-[#FFD21F]'
                            : 'bg-[#FF5E3A]/20 text-[#FF5E3A]'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
