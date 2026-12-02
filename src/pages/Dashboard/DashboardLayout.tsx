import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Key,
  Clock,
  Search,
  LogOut,
  X,
  Menu,
  Globe,
  Crown,
  Shield,
} from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_DATA } from '../../data/toolsData';
import {
  getCurrentUser,
  refreshUserProfile,
  logoutUser,
  AuthUser,
} from '../../services/authService';

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());

  useEffect(() => {
    refreshUserProfile().then((u) => setUser(u));
    const sync = () => setUser(getCurrentUser());
    window.addEventListener('alphapost-auth-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('alphapost-auth-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const searchedTools = TOOLS_DATA.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-5">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-md bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-sm text-[#09090B]">
            α
          </div>
          <div>
            <span className="font-display text-lg font-extrabold text-[#FAFAFA] block leading-none">
              AlphaStudio
            </span>
            <span className="font-mono text-[9px] text-[#4ADE80] uppercase">28 FREE TOOLS</span>
          </div>
        </Link>

        {/* Core Controls */}
        <div className="space-y-1">
          <Link
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
              location.pathname === '/dashboard'
                ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                : 'border-transparent text-[#D4D4D8] hover:bg-[#181822]'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Studio Overview (28)
          </Link>

          <Link
            to="/dashboard/cron"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
              location.pathname === '/dashboard/cron'
                ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                : 'border-transparent text-[#D4D4D8] hover:bg-[#181822]'
            }`}
          >
            <Clock className="w-4 h-4" /> 24/7 GitHub Crons
          </Link>

          <Link
            to="/dashboard/accounts"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
              location.pathname === '/dashboard/accounts'
                ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                : 'border-transparent text-[#D4D4D8] hover:bg-[#181822]'
            }`}
          >
            <Key className="w-4 h-4" /> BYOK API Accounts
          </Link>

          <Link
            to="/dashboard/billing"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
              location.pathname === '/dashboard/billing'
                ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                : 'border-transparent text-[#FFD21F] hover:bg-[#181822]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Crown className="w-4 h-4" /> {user?.plan === 'pro' ? 'Pro Plan' : 'Upgrade Pro'}
            </span>
            <span className="font-mono text-[10px]">
              {user?.plan === 'pro' ? '∞' : `${user?.postsUsed ?? 0}/${user?.freePostLimit ?? 20}`}
            </span>
          </Link>

          {user?.role === 'admin' && (
            <Link
              to="/dashboard/admin"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
                location.pathname === '/dashboard/admin'
                  ? 'bg-[#22D3EE] text-[#09090B] border-[#FAFAFA]'
                  : 'border-transparent text-[#22D3EE] hover:bg-[#181822]'
              }`}
            >
              <Shield className="w-4 h-4" /> Admin Panel
            </Link>
          )}
        </div>

        {/* All 7 Tool Suites Direct Navigation */}
        <div className="space-y-4 overflow-y-auto max-h-[58vh] pr-1">
          {TOOL_CATEGORIES.map((cat) => {
            const catTools = TOOLS_DATA.filter((t) => t.category === cat.id);
            return (
              <div key={cat.id} className="space-y-1">
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#71717A] px-2 block">
                  {cat.name}
                </span>
                {catTools.map((tool) => {
                  const target = tool.appRoute || tool.path;
                  const active = location.pathname === target;
                  return (
                    <Link
                      key={tool.id}
                      to={target}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-[#181822] text-[#FFD21F] border-[#FFD21F]'
                          : 'border-transparent text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#181822]'
                      }`}
                    >
                      <span className="truncate">{tool.name}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-4 border-t-2 border-[#2B2B36] space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA]"
        >
          <Globe className="w-3.5 h-3.5" /> Public Landing Page
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#A1A1AA] hover:text-[#FF5E3A] text-left"
        >
          <LogOut className="w-3.5 h-3.5" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 bg-[#121218] border-r-2 border-[#2B2B36] p-4 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 lg:hidden flex">
          <aside className="w-64 bg-[#121218] border-r-2 border-[#FAFAFA] p-4 h-full">
            <SidebarContent />
          </aside>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="px-4 sm:px-8 h-16 bg-[#121218] border-b-2 border-[#2B2B36] flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md border-2 border-[#2B2B36] bg-[#0D0D12]"
              aria-label="Open Studio Menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 font-mono text-xs text-[#A1A1AA] shrink-0">
              <Link to="/" className="hover:text-[#FAFAFA]">Home</Link>
              <span>/</span>
              <Link to="/dashboard" className="text-[#FFD21F] font-bold">Studio</Link>
            </div>

            {/* Quick Suite Shortcuts — crisp single line without header crowding */}
            <nav className="hidden xl:flex items-center gap-1.5 ml-2 shrink-0">
              {[
                { label: 'Blogger', to: '/dashboard/blogger' },
                { label: 'Dev.to + Smartlink', to: '/dashboard/devto' },
                { label: 'WordPress', to: '/dashboard/wordpress' },
                { label: 'Shorts', to: '/dashboard/shorts-maker' },
                { label: 'Facebook', to: '/dashboard/facebook' },
                { label: 'Pinterest', to: '/dashboard/pinterest' },
              ].map((quick) => {
                const isActive = location.pathname === quick.to;
                return (
                  <Link
                    key={quick.to}
                    to={quick.to}
                    className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-bold border transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                        : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36] hover:text-[#FAFAFA] hover:border-[#FAFAFA]'
                    }`}
                  >
                    {quick.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/dashboard/billing"
              className="nb-btn-dark text-xs px-3 py-1.5 flex items-center gap-1.5 whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 text-[#FFD21F]" />
              <span>
                {user?.plan === 'pro'
                  ? 'PRO'
                  : `${user?.postsUsed ?? Number(localStorage.getItem('alphapost_guest_posts_used') || '0')}/${user?.freePostLimit ?? 20} Free`}
              </span>
            </Link>
            {user ? (
              user.role === 'admin' && (
                <Link to="/dashboard/admin" className="nb-btn-cyan text-xs px-3 py-1.5 whitespace-nowrap">
                  Admin
                </Link>
              )
            ) : (
              <Link to="/login" className="nb-btn-dark text-xs px-3 py-1.5 whitespace-nowrap">
                Login
              </Link>
            )}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="nb-btn-dark text-xs px-3 py-1.5 flex items-center gap-1.5 whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-[#FFD21F]" />
              <span className="hidden sm:inline">Jump (28)</span>
            </button>
            <Link to="/dashboard/accounts" className="nb-btn-yellow text-xs px-3 py-1.5 whitespace-nowrap">
              BYOK Keys
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-8 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Tool Jump Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-start justify-center p-4 pt-20">
          <div className="nb-card-accent max-w-lg w-full p-4 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b-2 border-[#2B2B36]">
              <Search className="w-4 h-4 text-[#FFD21F]" />
              <input
                type="text"
                autoFocus
                placeholder="Search any of 28 AlphaStudio tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-[#FAFAFA] focus:outline-none"
              />
              <button onClick={() => setIsSearchOpen(false)} className="text-[#A1A1AA] hover:text-[#FAFAFA]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-1">
              {searchedTools.map((t) => (
                <Link
                  key={t.id}
                  to={t.appRoute || t.path}
                  onClick={() => setIsSearchOpen(false)}
                  className="flex items-center justify-between p-2 rounded hover:bg-[#181822] text-xs"
                >
                  <span className="font-bold text-[#FAFAFA]">{t.name}</span>
                  <span className="font-mono text-[10px] text-[#FFD21F]">{t.categoryName}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
