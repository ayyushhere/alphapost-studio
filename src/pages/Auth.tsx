import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, AlertCircle, Sparkles, Crown } from 'lucide-react';
import {
  fetchPublicConfig,
  loginWithEmail,
  loginWithGoogle,
  registerWithEmail,
  PublicPlatformConfig,
} from '../services/authService';

declare global {
  interface Window {
    google?: any;
  }
}

export const Auth: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = location.pathname === '/register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [config, setConfig] = useState<PublicPlatformConfig>({
    defaultFreeLimit: 20,
    proMonthlyPrice: 9,
    proYearlyPrice: 79,
    googleClientId: '',
    upiOrPaymentLink: '',
  });
  const [showDemoGoogleModal, setShowDemoGoogleModal] = useState(false);
  const [demoGoogleEmail, setDemoGoogleEmail] = useState('');
  const [demoGoogleName, setDemoGoogleName] = useState('');
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onMsg = async (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'GOOGLE_AUTH_ACCESS_TOKEN' && e.data.token) {
        setLoading(true);
        setError('');
        try {
          const uRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${e.data.token}` },
          });
          const profile = await uRes.json();
          if (!profile?.email) throw new Error('Could not read Google account email.');
          await loginWithGoogle({ demoEmail: profile.email, demoName: profile.name || profile.email.split('@')[0] });
          navigate('/dashboard');
        } catch (err: any) {
          setError(err.message || 'Google sign-in failed');
        } finally {
          setLoading(false);
        }
      }
    };
    window.addEventListener('message', onMsg);

    fetchPublicConfig().then((cfg) => {
      const resolvedClientId =
        cfg.googleClientId ||
        (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
        '1055808231986-88lsetk754pm8km4oupie9t6jv3sjbt3.apps.googleusercontent.com';
      setConfig({ ...cfg, googleClientId: resolvedClientId });
      if (resolvedClientId) {
        const scriptId = 'google-gsi-client';
        const initGsi = () => {
          if (window.google?.accounts?.id && googleBtnRef.current) {
            window.google.accounts.id.initialize({
              client_id: resolvedClientId,
              callback: async (response: any) => {
                if (!response?.credential) return;
                setLoading(true);
                setError('');
                try {
                  await loginWithGoogle({ idToken: response.credential });
                  navigate('/dashboard');
                } catch (err: any) {
                  setError(err.message || 'Google sign-in failed');
                } finally {
                  setLoading(false);
                }
              },
            });
            googleBtnRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'filled_black',
              size: 'large',
              width: 360,
              text: isRegister ? 'signup_with' : 'signin_with',
            });
          }
        };

        if (!document.getElementById(scriptId)) {
          const s = document.createElement('script');
          s.id = scriptId;
          s.src = 'https://accounts.google.com/gsi/client';
          s.async = true;
          s.defer = true;
          s.onload = initGsi;
          document.head.appendChild(s);
        } else {
          initGsi();
        }
      }
    });
    return () => window.removeEventListener('message', onMsg);
  }, [isRegister, navigate]);

  const launchGoogleOAuthPopup = () => {
    const cid =
      config.googleClientId ||
      (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
      '1055808231986-88lsetk754pm8km4oupie9t6jv3sjbt3.apps.googleusercontent.com';
    const redirectUri = `${window.location.origin}/dashboard/accounts`;
    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(cid)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=token` +
      `&scope=${encodeURIComponent('openid email profile')}` +
      `&state=auth_login` +
      `&prompt=select_account`;
    window.open(authUrl, 'alphastudio_google_login', 'width=520,height=640');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        await registerWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Check your backend connection or credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoGoogleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoGoogleEmail.trim()) return;
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle({
        demoEmail: demoGoogleEmail.trim(),
        demoName: demoGoogleName.trim() || demoGoogleEmail.split('@')[0],
      });
      setShowDemoGoogleModal(false);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Info Column */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-11 h-11 bg-[#FFD21F] border-2 border-[#FAFAFA] rounded-lg shadow-[3px_3px_0px_#FAFAFA] flex items-center justify-center font-display font-extrabold text-xl text-[#09090B]">
              α
            </div>
            <span className="font-display text-3xl font-extrabold text-[#FAFAFA]">AlphaStudio</span>
          </Link>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA] leading-tight">
            Start with{' '}
            <span className="text-[#FFD21F]">{config.defaultFreeLimit} free posts</span>{' '}
            — scale to Pro anytime.
          </h1>

          <p className="text-sm text-[#A1A1AA]">
            Sign in with Google or email to access all 28 social posting, AI video, Blogger/WordPress, Pinterest, and SEO studios.
          </p>

          <div className="space-y-3 pt-2 text-xs sm:text-sm font-bold text-[#D4D4D8] max-w-md mx-auto lg:mx-0">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
              <span>{config.defaultFreeLimit} Free Automated Posts (No card required)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Crown className="w-5 h-5 text-[#FFD21F] shrink-0" />
              <span>Pro Plan (${config.proMonthlyPrice}/mo): Unlimited Posts + 24/7 Crons</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#22D3EE] shrink-0" />
              <span>One-click Google Sign-In &amp; BYOK API key privacy</span>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-6">
          <div className="nb-card-accent p-7 sm:p-10">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-2xl font-extrabold text-[#FAFAFA]">
                {isRegister ? 'Create your account' : 'Log in to AlphaStudio'}
              </h2>
              <span className="nb-pill text-[10px]">
                <Sparkles className="w-3 h-3" /> {config.defaultFreeLimit} FREE POSTS
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA] mb-5">
              {isRegister
                ? 'First account registered automatically receives Admin privileges.'
                : 'Sign in with Google or your email and password.'}
            </p>

            {error && (
              <div className="mb-4 flex items-start gap-2 border-2 border-[#FF5E3A] bg-[#FF5E3A]/10 p-3 text-xs font-bold text-[#FCA5A5]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#FF5E3A]" />
                <span>{error}</span>
              </div>
            )}

            {/* Google Login Section — always visible even if GSI script is blocked */}
            <div className="mb-5 space-y-2.5">
              {config.googleClientId && <div ref={googleBtnRef} className="flex justify-center" />}
              <button
                type="button"
                onClick={launchGoogleOAuthPopup}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 border-2 border-[#FAFAFA] bg-[#121218] hover:bg-[#1E1E28] text-[#FAFAFA] font-bold text-sm py-3 px-4 transition-all shadow-[3px_3px_0px_#22D3EE]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            </div>

            <div className="relative my-5 flex items-center">
              <div className="flex-grow border-t border-[#2B2B36]" />
              <span className="mx-3 font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                or with email
              </span>
              <div className="flex-grow border-t border-[#2B2B36]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="font-mono text-[11px] uppercase font-bold text-[#FAFAFA] block mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ayush Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="nb-input w-full px-4 py-3 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="font-mono text-[11px] uppercase font-bold text-[#FAFAFA] block mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nb-input w-full px-4 py-3 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-mono text-[11px] uppercase font-bold text-[#FAFAFA]">
                    Password
                  </label>
                  {!isRegister && (
                    <span className="font-mono text-[10px] text-[#71717A]">Min 6 chars</span>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nb-input w-full px-4 py-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="nb-btn-yellow text-sm w-full py-3.5 mt-2"
              >
                {loading
                  ? 'Authenticating...'
                  : isRegister
                  ? 'Create Free Account (20 Posts)'
                  : 'Log in'}
              </button>
            </form>

            <div className="pt-6 mt-6 border-t-2 border-[#2B2B36] text-center text-xs text-[#A1A1AA]">
              {isRegister ? (
                <p>
                  Already have an account?{' '}
                  <Link to="/login" className="font-bold text-[#FFD21F] hover:underline">
                    Log in here
                  </Link>
                </p>
              ) : (
                <p>
                  New to AlphaStudio?{' '}
                  <Link to="/register" className="font-bold text-[#FFD21F] hover:underline">
                    Create a free account (20 free posts)
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Google Sign-In Modal when Admin has not pasted a Google OAuth Client ID yet */}
      {showDemoGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="nb-card-accent max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#FAFAFA]">
                Google Sign-In
              </h3>
              <button
                type="button"
                onClick={() => setShowDemoGoogleModal(false)}
                className="text-xs font-mono text-[#A1A1AA] hover:text-white"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-xs text-[#A1A1AA]">
              Enter your Google email to sign in immediately.{' '}
              <span className="italic">
                (Admin can paste a live Google OAuth Client ID in{' '}
                <strong className="text-[#FAFAFA]">Studio → Admin Panel → Settings</strong> for 1-tap Google popup.)
              </span>
            </p>
            <form onSubmit={handleDemoGoogleLogin} className="space-y-3">
              <input
                type="text"
                placeholder="Full Name (e.g. Ayush)"
                value={demoGoogleName}
                onChange={(e) => setDemoGoogleName(e.target.value)}
                className="nb-input w-full px-3 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                placeholder="yourname@gmail.com"
                value={demoGoogleEmail}
                onChange={(e) => setDemoGoogleEmail(e.target.value)}
                className="nb-input w-full px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="nb-btn-yellow w-full py-3 text-sm"
              >
                {loading ? 'Signing in...' : 'Continue with Google'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
