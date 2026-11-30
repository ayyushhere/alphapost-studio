import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowUpRight, CheckCircle2, FileText, Globe, Video, Share2, ShieldCheck, Search
} from 'lucide-react';

/**
 * Minimalist Dark Neo-Brutalist Hero Showcase
 * Shows live interactive tabs mirroring AlphaStudio's real engines:
 * "One account. Every tool. And people who answer."
 */
export const HeroStage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'blog' | 'social' | 'video' | 'seo'>('blog');

  const tabs = [
    { id: 'blog', label: '01 Blogging', icon: Globe, color: '#FF5E3A' },
    { id: 'social', label: '02 Social (9)', icon: Share2, color: '#22D3EE' },
    { id: 'video', label: '03 Shorts & AI', icon: Video, color: '#A78BFA' },
    { id: 'seo', label: '04 AEO & SEO', icon: Search, color: '#4ADE80' },
  ] as const;

  return (
    <div className="relative w-full max-w-xl mx-auto">
      {/* Main Hard-Bordered Neo-Brutalist Window */}
      <div className="bg-[#121218] border-2 border-[#FAFAFA] rounded-xl shadow-[8px_8px_0px_#FFD21F] overflow-hidden">
        
        {/* Top Window Chrome */}
        <div className="px-4 py-3 bg-[#181822] border-b-2 border-[#2B2B36] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[#FF5E3A] border border-[#FAFAFA]"></span>
            <span className="w-3 h-3 rounded-sm bg-[#FFD21F] border border-[#FAFAFA]"></span>
            <span className="w-3 h-3 rounded-sm bg-[#4ADE80] border border-[#FAFAFA]"></span>
            <span className="font-mono text-[11px] font-bold text-[#A1A1AA] ml-2">
              alphapost.io // studio
            </span>
          </div>
          <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/50 rounded">
            BYOK ACTIVE
          </span>
        </div>

        {/* Title Row */}
        <div className="p-5 sm:p-6 space-y-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#FFD21F] font-bold">
              One account. Every tool. And people who answer.
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#FAFAFA] mt-1">
              28 Autonomous Engines. $0 Monthly Plan.
            </h3>
          </div>

          {/* Interactive Tab Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-2 rounded-lg border-2 text-left transition-all ${
                    active
                      ? 'bg-[#FAFAFA] text-[#09090B] border-[#FAFAFA] shadow-[3px_3px_0px_#FFD21F]'
                      : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36] hover:border-[#FAFAFA] hover:text-[#FAFAFA]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 mb-1" style={{ color: active ? '#09090B' : tab.color }} />
                  <span className="font-mono text-[10px] font-extrabold block leading-none">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Preview Body */}
          <div className="p-4 rounded-lg bg-[#0D0D12] border-2 border-[#2B2B36] space-y-3 min-h-[185px] flex flex-col justify-between">
            {activeTab === 'blog' && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#FF5E3A] uppercase">
                      Blogger · WordPress · Alpha Blogging · News Maker
                    </span>
                    <span className="font-mono text-[10px] text-[#4ADE80]">99K+ PUBLISHED</span>
                  </div>
                  <p className="text-sm font-bold text-[#FAFAFA]">
                    Photo-to-SEO Articles &amp; 50 Posts/Day Cron Pipeline
                  </p>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Connect Blogger v3 or WordPress (0 plugins) + upload 1–10 images or 44 news categories. Publishes with 2 internal backlinks &amp; Pinterest pin.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#2B2B36] flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#71717A]">GitHub Actions: 2,000 mins free/mo</span>
                  <Link to="/dashboard/blogger" className="text-xs font-bold text-[#FFD21F] hover:underline flex items-center gap-1">
                    Open Blogger <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            )}

            {activeTab === 'social' && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#22D3EE] uppercase">
                      FB · IG · X · Telegram · TikTok · Bluesky · Pinterest
                    </span>
                    <span className="font-mono text-[10px] text-[#4ADE80]">403K+ SENT</span>
                  </div>
                  <p className="text-sm font-bold text-[#FAFAFA]">
                    Write once. Format &amp; auto-post across 9 social platforms.
                  </p>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Includes Graph API first-comment backlinks, Telegram Bot inline CTA buttons, Bluesky AT Protocol facets, and 4:5 photo carousels.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#2B2B36] flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#71717A]">0 paid X API fees · RSS 1hr sync</span>
                  <Link to="/dashboard/facebook" className="text-xs font-bold text-[#22D3EE] hover:underline flex items-center gap-1">
                    Open Auto Poster <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            )}

            {activeTab === 'video' && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#A78BFA] uppercase">
                      Shorts Maker · AI Video · Voice Maker · Video Editor · Bee TikTok
                    </span>
                    <span className="font-mono text-[10px] text-[#4ADE80]">0 WATERMARK</span>
                  </div>
                  <p className="text-sm font-bold text-[#FAFAFA]">
                    Client-Side 9:16 Video &amp; WAV Audio Studio (Zero Cloud Queues)
                  </p>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Scripts Maker → Voice Maker (WAV download) → local Video Editor or Shorts Clipper. Word-by-word captions, 40-lang translator, WebM export.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#2B2B36] flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#71717A]">Videos never leave your device</span>
                  <Link to="/dashboard/shorts-maker" className="text-xs font-bold text-[#A78BFA] hover:underline flex items-center gap-1">
                    Open Shorts Maker <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            )}

            {activeTab === 'seo' && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#4ADE80] uppercase">
                      No-Login Public Utilities
                    </span>
                    <span className="font-mono text-[10px] text-[#FFD21F]">18 LIVE CHECKS</span>
                  </div>
                  <p className="text-sm font-bold text-[#FAFAFA]">
                    18-Check AEO Checker &amp; Live Google Keyword Research
                  </p>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Score any site out of 100 for ChatGPT Search, Perplexity &amp; Google AI Overviews (`robots.txt`, `llms.txt`, FAQPage schema) with 0 API keys required.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#2B2B36] flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#71717A]">Instant browser audit · Free</span>
                  <Link to="/aeo-checker" className="text-xs font-bold text-[#4ADE80] hover:underline flex items-center gap-1">
                    Run Free AEO Audit <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Bottom Trust Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#A1A1AA] pt-1">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80]" /> 1,500 RPD Free Gemini
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FFD21F]" /> AES-256 Local Vault
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
