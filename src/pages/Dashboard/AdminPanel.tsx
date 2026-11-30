import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Users,
  DollarSign,
  Settings,
  Crown,
  Check,
  X,
  RefreshCw,
  Search,
  AlertCircle,
  Zap,
  Play,
} from 'lucide-react';
import {
  getCurrentUser,
  getAuthToken,
  fetchAdminOverview,
  adminUpdateUser,
  adminUpdatePayment,
  adminSaveSettings,
  AdminOverviewResponse,
} from '../../services/authService';
import { loadCredentials } from '../../services/storageService';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://alphapost-backend.onrender.com';

export const AdminPanel: React.FC = () => {
  const user = getCurrentUser();
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [tab, setTab] = useState<'users' | 'payments' | 'settings' | 'autopilot'>('users');
  const [apEnabled, setApEnabled] = useState(false);
  const [apIntervalHours, setApIntervalHours] = useState(6);
  const [apTopic, setApTopic] = useState('Trending news');
  const [apGeminiKey, setApGeminiKey] = useState('');
  const [apBlogId, setApBlogId] = useState('');
  const [apClientId, setApClientId] = useState('');
  const [apClientSecret, setApClientSecret] = useState('');
  const [apRefreshToken, setApRefreshToken] = useState('');
  const [apAccessToken, setApAccessToken] = useState('');
  const [apBskyHandle, setApBskyHandle] = useState('');
  const [apBskyPass, setApBskyPass] = useState('');
  const [apStatus, setApStatus] = useState('');
  const [apRunning, setApRunning] = useState(false);
  const [apMeta, setApMeta] = useState<{ lastRunAt?: string; lastStatus?: string; lastPostUrl?: string; lastBlueskyUrl?: string; totalAutoPosts?: number }>({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  // Editable Settings state
  const [freeLimit, setFreeLimit] = useState(20);
  const [monthlyPrice, setMonthlyPrice] = useState(9);
  const [yearlyPrice, setYearlyPrice] = useState(79);
  const [googleClientId, setGoogleClientId] = useState('');
  const [upiOrPaymentLink, setUpiOrPaymentLink] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminOverview();
      setData(res);
      setFreeLimit(res.settings.defaultFreeLimit);
      setMonthlyPrice(res.settings.proMonthlyPrice);
      setYearlyPrice(res.settings.proYearlyPrice);
      setGoogleClientId(res.settings.googleClientId || '');
      setUpiOrPaymentLink(res.settings.upiOrPaymentLink || '');
    } catch (err: any) {
      setError(err.message || 'Failed to load Admin Panel');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadOverview();
      const tok = getAuthToken();
      const localCreds = loadCredentials();
      fetch(`${API_URL}/api/admin/autopilot`, {
        headers: { Authorization: `Bearer ${tok}` },
      })
        .then((r) => r.json())
        .then((res) => {
          const c = res?.config || {};
          setApEnabled(Boolean(c.enabled));
          setApIntervalHours(c.intervalHours || 6);
          setApTopic(c.topic || 'Trending news');
          setApGeminiKey(c.geminiApiKey || localCreds.geminiApiKey || '');
          setApBlogId(c.bloggerBlogId || localCreds.blogger?.blogId || '');
          setApClientId(c.bloggerClientId || '1055808231986-88lsetk754pm8km4oupie9t6jv3sjbt3.apps.googleusercontent.com');
          setApClientSecret(c.bloggerClientSecret || '');
          setApRefreshToken(c.bloggerRefreshToken || '');
          setApAccessToken(c.bloggerAccessToken || localCreds.blogger?.accessToken || '');
          setApBskyHandle(c.blueskyHandle || localCreds.bluesky?.handle || '');
          setApBskyPass(c.blueskyAppPassword || localCreds.bluesky?.appPassword || '');
          setApMeta({
            lastRunAt: c.lastRunAt,
            lastStatus: c.lastStatus,
            lastPostUrl: c.lastPostUrl,
            lastBlueskyUrl: c.lastBlueskyUrl,
            totalAutoPosts: c.totalAutoPosts || 0,
          });
        })
        .catch(() => {});
    }
  }, []);

  if (!user || user.role !== 'admin') {
    return (
      <div className="nb-card-accent p-8 text-center space-y-4">
        <Shield className="w-12 h-12 text-[#FF5E3A] mx-auto" />
        <h1 className="font-display text-2xl font-extrabold text-[#FAFAFA]">
          Admin Privileges Required
        </h1>
        <p className="text-sm text-[#A1A1AA] max-w-md mx-auto">
          Sign in with an Admin account (the very first account created on your backend or your configured admin email) to manage users, 20-post quotas, Pro approvals, and Google OAuth settings.
        </p>
        <Link to="/login" className="nb-btn-yellow inline-flex px-6 py-2.5 text-xs">
          Go to Login
        </Link>
      </div>
    );
  }

  const filteredUsers = (data?.users || []).filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice('');
    try {
      await adminSaveSettings({
        defaultFreeLimit: freeLimit,
        proMonthlyPrice: monthlyPrice,
        proYearlyPrice: yearlyPrice,
        googleClientId,
        upiOrPaymentLink,
      });
      setSavedNotice('✓ Platform settings saved to backend!');
      loadOverview();
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-[#22D3EE] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#FAFAFA]">
              Admin Control Panel
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Manage registered users, 20-post free limits, Pro subscriptions, payments, and Google OAuth.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="nb-btn-dark px-4 py-2 text-xs flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 border-2 border-[#FF5E3A] bg-[#FF5E3A]/10 p-3 text-xs font-bold text-[#FCA5A5]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="nb-card-static p-4">
          <p className="font-mono text-[10px] uppercase text-[#A1A1AA]">Total Users</p>
          <p className="font-display text-2xl font-extrabold text-[#FAFAFA] mt-1">
            {data?.stats.totalUsers ?? 0}
          </p>
        </div>
        <div className="nb-card-static p-4">
          <p className="font-mono text-[10px] uppercase text-[#FFD21F]">Pro Subscribers</p>
          <p className="font-display text-2xl font-extrabold text-[#FFD21F] mt-1">
            {data?.stats.proUsers ?? 0}
          </p>
        </div>
        <div className="nb-card-static p-4">
          <p className="font-mono text-[10px] uppercase text-[#4ADE80]">Total Revenue</p>
          <p className="font-display text-2xl font-extrabold text-[#4ADE80] mt-1">
            ${data?.stats.totalRevenue ?? 0}
          </p>
        </div>
        <div className="nb-card-static p-4">
          <p className="font-mono text-[10px] uppercase text-[#22D3EE]">Posts Generated</p>
          <p className="font-display text-2xl font-extrabold text-[#22D3EE] mt-1">
            {data?.stats.totalPostsUsed ?? 0}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`flex items-center gap-2 border-2 px-4 py-2 text-xs font-extrabold ${
            tab === 'users'
              ? 'border-[#FAFAFA] bg-[#FFD21F] text-[#09090B]'
              : 'border-[#2B2B36] bg-[#121218] text-[#A1A1AA]'
          }`}
        >
          <Users className="w-4 h-4" /> Users ({data?.users.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setTab('autopilot')}
          className={`flex items-center gap-2 border-2 px-4 py-2 text-xs font-extrabold ${
            tab === 'autopilot'
              ? 'border-[#FAFAFA] bg-[#4ADE80] text-[#09090B]'
              : 'border-[#2B2B36] bg-[#121218] text-[#A1A1AA]'
          }`}
        >
          <Zap className="w-4 h-4" /> 24/7 Server Auto-Pilot
        </button>
        <button
          type="button"
          onClick={() => setTab('payments')}
          className={`flex items-center gap-2 border-2 px-4 py-2 text-xs font-extrabold ${
            tab === 'payments'
              ? 'border-[#FAFAFA] bg-[#22D3EE] text-[#09090B]'
              : 'border-[#2B2B36] bg-[#121218] text-[#A1A1AA]'
          }`}
        >
          <DollarSign className="w-4 h-4" /> Payments ({data?.payments.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`flex items-center gap-2 border-2 px-4 py-2 text-xs font-extrabold ${
            tab === 'settings'
              ? 'border-[#FAFAFA] bg-[#FFD21F] text-[#09090B]'
              : 'border-[#2B2B36] bg-[#121218] text-[#A1A1AA]'
          }`}
        >
          <Settings className="w-4 h-4" /> Pricing &amp; Google OAuth
        </button>
      </div>

      {/* TAB 1: Users */}
      {tab === 'users' && (
        <div className="nb-card-static p-5 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="nb-input w-full pl-9 pr-3 py-2 text-xs"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-[#2B2B36] font-mono text-[11px] text-[#A1A1AA]">
                  <th className="py-2.5">User</th>
                  <th className="py-2.5">Plan</th>
                  <th className="py-2.5">Usage</th>
                  <th className="py-2.5">Role</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b border-[#2B2B36]/60">
                    <td className="py-3">
                      <p className="font-bold text-[#FAFAFA]">{u.name}</p>
                      <p className="font-mono text-[11px] text-[#A1A1AA]">{u.email}</p>
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                          u.plan === 'pro'
                            ? 'bg-[#FFD21F] text-[#09090B]'
                            : 'bg-[#2B2B36] text-[#D4D4D8]'
                        }`}
                      >
                        {u.plan}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-[#22D3EE]">
                      {u.plan === 'pro' ? `${u.postsUsed} (Unlimited)` : `${u.postsUsed} / ${u.freePostLimit}`}
                    </td>
                    <td className="py-3 font-mono text-[11px] text-[#A1A1AA] uppercase">
                      {u.role} {u.isSuspended ? '(SUSPENDED)' : ''}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdateUser(u.id, { plan: u.plan === 'pro' ? 'free' : 'pro' });
                            loadOverview();
                          }}
                          className="border border-[#FFD21F] px-2 py-1 text-[10px] font-bold text-[#FFD21F] hover:bg-[#FFD21F] hover:text-[#09090B]"
                        >
                          <Crown className="w-3 h-3 inline mr-1" />
                          {u.plan === 'pro' ? 'Set Free' : 'Make Pro'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdateUser(u.id, { freePostLimit: u.freePostLimit + 10 });
                            loadOverview();
                          }}
                          className="border border-[#22D3EE] px-2 py-1 text-[10px] font-bold text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#09090B]"
                        >
                          +10 Quota
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdateUser(u.id, { isSuspended: !u.isSuspended });
                            loadOverview();
                          }}
                          className="border border-[#FF5E3A] px-2 py-1 text-[10px] font-bold text-[#FF5E3A] hover:bg-[#FF5E3A] hover:text-white"
                        >
                          {u.isSuspended ? 'Activate' : 'Suspend'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Payments */}
      {tab === 'payments' && (
        <div className="nb-card-static p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#2B2B36] font-mono text-[11px] text-[#A1A1AA]">
                <th className="py-2.5">Customer</th>
                <th className="py-2.5">Plan</th>
                <th className="py-2.5">Amount</th>
                <th className="py-2.5">Reference</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5">Action</th>
              </tr>
            </thead>
            <tbody>
              {(data?.payments || []).map((p) => (
                <tr key={p.id} className="border-b border-[#2B2B36]/60">
                  <td className="py-3 font-mono text-[#FAFAFA]">{p.userEmail}</td>
                  <td className="py-3 font-bold text-[#FAFAFA]">{p.planName}</td>
                  <td className="py-3 font-mono text-[#4ADE80]">${p.amount}</td>
                  <td className="py-3 font-mono text-[#A1A1AA]">{p.transactionRef}</td>
                  <td className="py-3 font-mono uppercase">{p.status}</td>
                  <td className="py-3">
                    {p.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdatePayment(p.id, 'paid');
                            loadOverview();
                          }}
                          className="bg-[#4ADE80] text-[#09090B] px-2 py-1 text-[10px] font-extrabold flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdatePayment(p.id, 'rejected');
                            loadOverview();
                          }}
                          className="bg-[#FF5E3A] text-white px-2 py-1 text-[10px] font-extrabold flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {(!data?.payments || data.payments.length === 0) && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#71717A]">
                    No Pro payments recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: Settings */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="nb-card-static p-6 space-y-4 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#A1A1AA] mb-1">
                Free Posts Limit
              </label>
              <input
                type="number"
                min={1}
                value={freeLimit}
                onChange={(e) => setFreeLimit(Number(e.target.value))}
                className="nb-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#A1A1AA] mb-1">
                Pro Monthly ($)
              </label>
              <input
                type="number"
                min={1}
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                className="nb-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#A1A1AA] mb-1">
                Pro Yearly ($)
              </label>
              <input
                type="number"
                min={1}
                value={yearlyPrice}
                onChange={(e) => setYearlyPrice(Number(e.target.value))}
                className="nb-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-[#A1A1AA] mb-1">
              Google OAuth Client ID (for real 1-tap Google Sign-In)
            </label>
            <input
              type="text"
              placeholder="1234567890-abcdefg.apps.googleusercontent.com"
              value={googleClientId}
              onChange={(e) => setGoogleClientId(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-[#A1A1AA] mb-1">
              UPI ID or Razorpay / Stripe Payment Link
            </label>
            <input
              type="text"
              placeholder="yourname@okaxis or https://rzp.io/l/alphapost-pro"
              value={upiOrPaymentLink}
              onChange={(e) => setUpiOrPaymentLink(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="flex items-center gap-4">
            <button type="submit" className="nb-btn-yellow px-6 py-2.5 text-xs">
              Save Platform Settings
            </button>
            {savedNotice && <span className="font-mono text-xs text-[#4ADE80]">{savedNotice}</span>}
          </div>
        </form>
      )}

      {/* TAB: 24/7 SERVER AUTO-PILOT (ADMIN ONLY) */}
      {tab === 'autopilot' && (
        <div className="nb-card-static p-6 space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#FAFAFA]">
                24/7 Server Auto-Pilot (Blogger + Bluesky)
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Runs automatically on the Render server for your admin blog + Bluesky using a permanent Google OAuth Refresh Token (never expires in 1 hour).
              </p>
            </div>
            <button
              type="button"
              disabled={apRunning}
              onClick={async () => {
                setApRunning(true);
                setApStatus('Running Server Auto-Pilot (Research → Gemini → Blogger → Bluesky)...');
                try {
                  const res = await fetch(`${API_URL}/api/admin/autopost/run`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${getAuthToken()}` },
                  });
                  const d = await res.json();
                  if (!res.ok) throw new Error(d.error || 'Auto-Pilot run failed');
                  setApStatus(`Published "${d.title}" to Blogger${d.blueskyUrl ? ' & Bluesky!' : '!'}`);
                  setApMeta((m) => ({
                    ...m,
                    lastRunAt: d.lastRunAt,
                    lastPostUrl: d.postUrl,
                    lastBlueskyUrl: d.blueskyUrl,
                    totalAutoPosts: (m.totalAutoPosts || 0) + 1,
                  }));
                } catch (e: any) {
                  setApStatus(`Error: ${e.message}`);
                } finally {
                  setApRunning(false);
                }
              }}
              className="nb-btn-yellow px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{apRunning ? 'Running...' : 'Run Auto-Pilot Now'}</span>
            </button>
          </div>

          {apMeta.lastStatus && (
            <div className="p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] text-xs space-y-1">
              <div className="font-mono text-[#A1A1AA]">
                Total Auto-Posts: <strong className="text-[#FFD21F]">{apMeta.totalAutoPosts || 0}</strong> · Last status: <strong className="text-[#FAFAFA]">{apMeta.lastStatus}</strong>
              </div>
              {apMeta.lastPostUrl && (
                <div className="flex flex-wrap gap-3 font-mono">
                  <a href={apMeta.lastPostUrl} target="_blank" rel="noreferrer" className="text-[#4ADE80] underline">
                    View Blogger Post →
                  </a>
                  {apMeta.lastBlueskyUrl && (
                    <a href={apMeta.lastBlueskyUrl} target="_blank" rel="noreferrer" className="text-[#22D3EE] underline">
                      View Bluesky Post →
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setApStatus('');
              const res = await fetch(`${API_URL}/api/admin/autopilot`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${getAuthToken()}`,
                },
                body: JSON.stringify({
                  enabled: apEnabled,
                  intervalHours: Number(apIntervalHours) || 6,
                  topic: apTopic,
                  geminiApiKey: apGeminiKey,
                  bloggerBlogId: apBlogId,
                  bloggerClientId: apClientId,
                  bloggerClientSecret: apClientSecret,
                  bloggerRefreshToken: apRefreshToken,
                  bloggerAccessToken: apAccessToken,
                  blueskyHandle: apBskyHandle,
                  blueskyAppPassword: apBskyPass,
                }),
              });
              if (res.ok) {
                setApStatus('✓ Auto-Pilot settings saved on server!');
              } else {
                const d = await res.json().catch(() => ({}));
                setApStatus(`Error: ${d.error || 'Failed to save'}`);
              }
            }}
            className="space-y-4"
          >
            <label className="flex items-center gap-2.5 text-xs font-bold text-[#FAFAFA] cursor-pointer">
              <input
                type="checkbox"
                checked={apEnabled}
                onChange={(e) => setApEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#4ADE80]"
              />
              <span>Enable 24/7 Server Auto-Pilot (also pingable via {API_URL}/api/admin/autopost/cron)</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Topic / Niche</label>
                <select value={apTopic} onChange={(e) => setApTopic(e.target.value)} className="nb-input w-full px-3 py-2 text-xs">
                  <option value="Trending news">Trending news</option>
                  <option value="Trending social media">Trending social media</option>
                  <option value="Facts">Facts</option>
                  <option value="Something unusual">Something unusual</option>
                  <option value="True stories">True stories</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Post Every (Hours)</label>
                <input
                  type="number"
                  min={1}
                  max={168}
                  value={apIntervalHours}
                  onChange={(e) => setApIntervalHours(Number(e.target.value))}
                  className="nb-input w-full px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Gemini API Key</label>
                <input type="password" value={apGeminiKey} onChange={(e) => setApGeminiKey(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Blogger Blog ID</label>
                <input type="text" value={apBlogId} onChange={(e) => setApBlogId(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Google Client ID</label>
                <input type="text" value={apClientId} onChange={(e) => setApClientId(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Google Client Secret</label>
                <input type="password" value={apClientSecret} onChange={(e) => setApClientSecret(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#FFD21F] mb-1">Google Refresh Token (Permanent)</label>
                <input type="password" placeholder="1//0..." value={apRefreshToken} onChange={(e) => setApRefreshToken(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Bluesky Handle</label>
                <input type="text" placeholder="ayushheree.bsky.social" value={apBskyHandle} onChange={(e) => setApBskyHandle(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#A1A1AA] mb-1">Bluesky App Password</label>
                <input type="password" value={apBskyPass} onChange={(e) => setApBskyPass(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button type="submit" className="nb-btn-yellow px-6 py-2.5 text-xs">
                Save Auto-Pilot Config
              </button>
              {apStatus && <span className="font-mono text-xs text-[#4ADE80]">{apStatus}</span>}
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
