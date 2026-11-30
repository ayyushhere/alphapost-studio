import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Key, Clock, ShieldCheck, Server, Bell, Lightbulb } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_DATA } from '../../data/toolsData';
import { loadCredentials } from '../../services/storageService';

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
  const [adminNotice, setAdminNotice] = useState<AdminNotice | null>(null);
  const [backendStatus, setBackendStatus] = useState<'loading' | 'live' | 'offline'>('loading');

  useEffect(() => {
    setCreds(loadCredentials());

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
  }, []);

  return (
    <div className="space-y-8">
      {/* Studio Command Header */}
      <div className="nb-card-accent p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#4ADE80] text-[#09090B]">
            ALPHA POST STUDIO // ZERO-COST BYOK
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#FAFAFA]">
            All 28 Creator &amp; Automation Tools
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Every tool runs directly on your own free Gemini key, direct REST APIs, and local device rendering.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link to="/dashboard/accounts" className="nb-btn-dark text-xs px-4 py-2.5 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-[#FFD21F]" /> Configure Keys
          </Link>
          <Link to="/dashboard/cron" className="nb-btn-yellow text-xs px-4 py-2.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> 24/7 GitHub Crons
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
            {adminNotice?.message || 'Welcome to AlphaPost Studio! Configure your free Gemini API key in Accounts Hub to start publishing.'}
          </p>
          {adminNotice?.tip && (
            <p className="text-[11px] text-[#A1A1AA] flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-[#FFD21F] shrink-0" />
              <span>{adminNotice.tip}</span>
            </p>
          )}
        </div>
      </div>

      {/* Live Connected Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Gemini API', ok: Boolean(creds.geminiApiKey), status: creds.geminiApiKey ? '1,500 RPD Ready' : 'Key Missing', to: '/dashboard/accounts' },
          { label: 'Blogger v3', ok: Boolean(creds.blogger.blogId), status: creds.blogger.blogId ? 'Connected' : 'Configure', to: '/dashboard/blogger' },
          { label: 'WordPress REST', ok: Boolean(creds.wordpress.siteUrl), status: creds.wordpress.siteUrl ? 'Connected' : 'Configure', to: '/dashboard/wordpress' },
          { label: 'Video & Audio', ok: true, status: 'On-Device Ready', to: '/dashboard/shorts-maker' },
        ].map((box, i) => (
          <Link key={i} to={box.to} className="nb-card p-3.5 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] text-[#71717A] uppercase block">{box.label}</span>
              <span className="font-display text-sm font-bold text-[#FAFAFA]">{box.status}</span>
            </div>
            <span className={`w-3 h-3 rounded-full border border-[#FAFAFA] ${box.ok ? 'bg-[#4ADE80]' : 'bg-[#FFD21F]'}`} />
          </Link>
        ))}
      </div>

      {/* Complete Categorized 28-Tool Matrix */}
      <div className="space-y-8">
        {TOOL_CATEGORIES.map((cat) => {
          const items = TOOLS_DATA.filter((t) => t.category === cat.id);
          return (
            <div key={cat.id} className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-[#2B2B36] pb-2">
                <h2 className="font-display text-lg font-extrabold text-[#FAFAFA]">{cat.name}</h2>
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#181822] text-[#FFD21F] border border-[#2B2B36]">
                  {items.length} {items.length === 1 ? 'TOOL' : 'TOOLS'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {items.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.appRoute || tool.path}
                    className="nb-card p-4 flex flex-col justify-between gap-3 group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-md border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-xs text-[#09090B] shrink-0"
                          style={{ backgroundColor: tool.color }}
                        >
                          {tool.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-display text-sm font-extrabold text-[#FAFAFA] group-hover:text-[#FFD21F] leading-tight">
                          {tool.name}
                        </span>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#71717A] group-hover:text-[#FFD21F] shrink-0" />
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] line-clamp-2 leading-snug">{tool.tagline}</p>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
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
