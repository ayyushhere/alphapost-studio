import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

export const Auth: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = location.pathname === '/register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('alphapost_user', JSON.stringify({ name: name || 'Creator', email }));
    navigate('/dashboard');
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
            <span className="font-display text-3xl font-extrabold text-[#FAFAFA]">AlphaPost</span>
          </Link>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA] leading-tight">
            One free account for{' '}
            <span className="text-[#FFD21F]">every tool</span> &amp; community.
          </h1>

          <p className="text-sm text-[#A1A1AA]">
            Unlock all 28 social posting, AI video, WordPress/Blogger blogging, Pinterest, and SEO tools locally on your browser and free API keys.
          </p>

          <div className="space-y-3 pt-2 text-xs sm:text-sm font-bold text-[#D4D4D8] max-w-md mx-auto lg:mx-0">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
              <span>100% Free forever (No credit card required)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
              <span>BYOK Google Gemini API &amp; GitHub Actions crons</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#FFD21F] shrink-0" />
              <span>AES-256 local encryption for all API tokens</span>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-6">
          <div className="nb-card-accent p-7 sm:p-10">
            <h2 className="font-display text-2xl font-extrabold text-[#FAFAFA] mb-1">
              {isRegister ? 'Make a free account' : 'Log in to AlphaPost'}
            </h2>
            <p className="text-xs text-[#A1A1AA] mb-6">
              {isRegister
                ? 'Join 19,700+ online publishers and automate for $0.'
                : 'Enter your details to open your 28-tool studio workspace.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="font-mono text-[11px] uppercase font-bold text-[#FAFAFA] block mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Naveed Shah"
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
                  placeholder="you@example.com"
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
                    <button
                      type="button"
                      onClick={() => alert('Your local workspace requires zero server credentials — log in with any email to enter studio!')}
                      className="font-mono text-[11px] font-bold text-[#FFD21F] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nb-input w-full px-4 py-3 text-sm"
                />
              </div>

              <button type="submit" className="nb-btn-yellow text-sm w-full py-3.5 mt-2">
                {isRegister ? 'Make free account' : 'Log in'}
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
                  No account yet?{' '}
                  <Link to="/register" className="font-bold text-[#FFD21F] hover:underline">
                    Make a free account
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
