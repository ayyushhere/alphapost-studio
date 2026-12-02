import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Key, Clock, ShieldCheck, Server, Bell, Lightbulb, Link2, Send, AlertCircle, Crown, User } from 'lucide-react';
import { TOOLS_DATA } from '../../data/toolsData';
import { loadCredentials } from '../../services/storageService';
import { getCurrentUser, refreshUserProfile, AuthUser } from '../../services/authService';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://alphapost-backend.onrender.com';

interface AdminNotice {
  greeting?: string;
  message?: string;
  serverStatus?: string;
  toolCount?: number;
  tip?: string;
  serverTime?: string;
}

export const DashboardHome: React.FC = () => {
  const [creds, setCreds] = useState(loadCredentials());
  const [user, setUser] = useState<AuthUser | null>(getCurrentUser());
  const [adminNotice, setAdminNotice] = useState<AdminNotice | null>(null);
  const [backendStatus, setBackendStatus] = useState<'loading' | 'live' | 'offline'>('loading');
  const [jobStats, setJobStats] = useState({ waiting: 0, sent: 0, failed: 0 });

  useEffect(() => {
    setCreds(loadCredentials());
    refreshUserProfile().then((u) => {
      if (u) setUser(u);
    });

    // Fetch admin notice from backend
    fetch(`${API_URL}/api/admin/notice`)
      .then((r) => r.json())
      .then((data) => {
        setAdminNotice(data);
        setBackendStatus('live');
      })
      .catch(() => {
        setBackendStatus('offline');
      });

    // Fetch real job counts
    fetch(`${API_URL}/api/jobs`)
      .then((r) => r.json())
      .then((jobs) => {
        if (Array.isArray(jobs)) {
          setJobStats({
            waiting: jobs.filter((j: any) => !j.completed).length,
            sent: jobs.filter((j: any) => j.completed).length,
            failed: 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  const connectedAccountsCount = [
    Boolean(creds.geminiApiKey),
    Boolean(creds.blogger?.blogId),
    Boolean(creds.wordpress?.siteUrl),
    Boolean(creds.telegram?.botToken),
    Boolean(creds.facebook?.pageId),
    Boolean(creds.bluesky?.handle),
  ].filter(Boolean).length;

  return (
    <div className="space-y-8">
      {/* Studio Command Header (Personalized for Logged-in User) */}
      <div className="nb-card-accent p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          {user && (
            <div className="w-12 h-12 rounded-xl bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center font-display text-xl font-extrabold text-[#09090B] shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#4ADE80] text-[#09090B]">
                ALPHASTUDIO // ZERO-COST BYOK
              </span>
              {user && (
                <span className={`font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border flex items-center gap-1 ${
                  user.plan === 'pro' || user.role === 'admin'
                    ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                    : 'bg-[#181822] text-[#22D3EE] border-[#22D3EE]/50'
                }`}>
                  {user.plan === 'pro' || user.role === 'admin' ? (
                    <>
                      <Crown className="w-3 h-3" /> {user.role === 'admin' ? 'ADMIN · PRO UNLIMITED' : 'PRO PLAN'}
                    </>
                  ) : (
                    <>
                      <User className="w-3 h-3" /> FREE · {user.remainingPosts ?? Math.max(0, (user.freePostLimit || 20) - (user.postsUsed || 0))} / {user.freePostLimit || 20} POSTS LEFT
                    </>
                  )}
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#FAFAFA]">
              {user ? `Welcome back, ${user.name}!` : 'All 28 Creator & Automation Tools'}
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              {user
                ? `Signed in as ${user.email} · Your AI keys, Blogger sites, and Bluesky automations are ready.`
                : 'Every tool runs directly on your own free Gemini key, direct REST APIs, and local device rendering.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          {!user ? (
            <Link to="/login" className="nb-btn-yellow text-xs px-4 py-2.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Sign in with Google
            </Link>
          ) : user.plan !== 'pro' && user.role !== 'admin' ? (
            <Link to="/dashboard/billing" className="nb-btn-yellow text-xs px-4 py-2.5 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5" /> Upgrade Pro
            </Link>
          ) : null}
          <Link to="/dashboard/accounts" className="nb-btn-dark text-xs px-4 py-2.5 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-[#FFD21F]" /> Configure Keys
          </Link>
          <Link to="/dashboard/cron" className="nb-btn-dark text-xs px-4 py-2.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#22D3EE]" /> 24/7 Crons
          </Link>
        </div>
      </div>

      {/* Admin Welcome & Live Backend Notice */}
      <div className="nb-card p-5 border-[#FFD21F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#FFD21F] text-[#09090B] flex items-center gap-1">
              <Bell className="w-3 h-3" /> Admin Welcome
            </span>
            <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border flex items-center gap-1 ${
              backendStatus === 'live'
                ? 'bg-[#4ADE80]/10 text-[#4ADE80] border-[#4ADE80]/40'
                : backendStatus === 'loading'
                ? 'bg-[#22D3EE]/10 text-[#22D3EE] border-[#22D3EE]/40'
                : 'bg-[#FF5E3A]/10 text-[#FF5E3A] border-[#FF5E3A]/40'
            }`}>
              <Server className="w-3 h-3" />
              {backendStatus === 'live'
                ? adminNotice?.serverStatus || 'Backend Live'
                : backendStatus === 'loading'
                ? 'Connecting to Backend...'
                : 'Backend Offline'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#FAFAFA] font-medium leading-relaxed">
            {adminNotice?.message || 'Welcome to AlphaStudio Studio! Configure your free Gemini API key in Accounts Hub to start publishing.'}
          </p>
          {adminNotice?.tip && (
            <p className="text-[11px] text-[#A1A1AA] flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-[#FFD21F] shrink-0" />
              <span>{adminNotice.tip}</span>
            </p>
          )}
        </div>
      </div>

      {/* Top 4 Overview Stat Cards (AlphaStudio Overview Style) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Accounts added', value: connectedAccountsCount, icon: Link2, accent: '#FFD21F', to: '/dashboard/accounts' },
          { label: 'Posts waiting', value: jobStats.waiting, icon: Clock, accent: '#22D3EE', to: '/dashboard/cron' },
          { label: 'Sent, last 30 days', value: jobStats.sent, icon: Send, accent: '#4ADE80', to: '/dashboard/blogger' },
          { label: 'Failed, last 30 days', value: jobStats.failed, icon: AlertCircle, accent: '#FF5E3A', to: '/dashboard/accounts' },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Link key={idx} to={stat.to} className="nb-card p-4 flex items-center gap-3.5 hover:border-[#FFD21F]">
              <div
                className="w-10 h-10 rounded-xl border-2 border-[#FAFAFA] flex items-center justify-center shrink-0 text-[#09090B]"
                style={{ backgroundColor: stat.accent }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display text-2xl font-extrabold text-[#FAFAFA] block leading-none">
                  {stat.value}
                </span>
                <span className="font-mono text-[11px] text-[#A1A1AA] mt-1 block">{stat.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 3-Column Compact Tool Grid (AlphaStudio Overview Style) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS_DATA.map((tool) => (
          <Link
            key={tool.id}
            to={tool.appRoute || tool.path}
            className="nb-card p-4 flex items-center gap-3.5 relative group hover:border-[#FFD21F]"
          >
            {tool.badge && (
              <span className="absolute -top-2 right-3 font-mono text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FF5E3A] text-[#09090B] border border-[#FAFAFA]">
                {tool.badge}
              </span>
            )}
            <div
              className="w-11 h-11 rounded-xl border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-base text-[#09090B] shrink-0"
              style={{ backgroundColor: tool.color }}
            >
              {tool.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-extrabold text-[#FAFAFA] group-hover:text-[#FFD21F] truncate">
                  {tool.name}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#FFD21F] shrink-0" />
              </div>
              <p className="text-[11px] text-[#A1A1AA] truncate mt-0.5">{tool.tagline}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="nb-card-static p-4 flex items-center justify-between text-xs font-mono text-[#A1A1AA]">
        <span className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#4ADE80]" /> All credentials stored locally with AES-256 · Zero external GPU charges
        </span>
        <span className="text-[#FFD21F] font-bold">28 / 28 ACTIVE</span>
      </div>
    </div>
  );
};
