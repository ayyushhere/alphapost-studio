import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, MessageSquare, PlusCircle, Search, ShieldCheck, Zap } from 'lucide-react';
import { HeroStage } from '../components/HeroStage';
import { StatsBar } from '../components/StatsBar';
import { ToolCard } from '../components/ToolCard';
import { FAQAccordion } from '../components/FAQAccordion';
import { AdBanner } from '../components/AdBanner';
import { TOOLS_DATA, TOOL_CATEGORIES } from '../data/toolsData';
import { INITIAL_COMMUNITY_POSTS } from '../data/communityData';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://alphapost-backend.onrender.com';

export const Home: React.FC = () => {
  const [adminNotice, setAdminNotice] = useState<{ message?: string; tip?: string } | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/admin/notice`)
      .then((r) => r.json())
      .then(setAdminNotice)
      .catch(() => setAdminNotice(null));
  }, []);

  return (
    <div className="pb-20">
      {/* ================= HERO SECTION (MINIMALIST DARK NEO-BRUTALIST) ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy Column matching alphapost.io */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 bg-[#121218] border-2 border-[#2B2B36] px-3.5 py-1.5 rounded-lg font-mono text-xs font-bold text-[#FAFAFA]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] border border-[#FAFAFA]"></span>
              <span>Free to use, no card needed</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#FAFAFA] leading-[1.06]">
              Free tools and a community for people who{' '}
              <span className="inline-block bg-[#FFD21F] text-[#09090B] px-2.5 py-0.5 rounded-md border-2 border-[#FAFAFA] shadow-[4px_4px_0px_#FAFAFA] mt-1">
                publish online
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-xl">
              Auto post to nine social sites, turn pictures and news into articles on your own blog, make AI videos and shorts, and join other creators in a growing community. One free account for all of it.
            </p>

            {/* Primary Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                to="/community"
                className="nb-btn-yellow text-sm px-7 py-3.5 flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Open the community</span>
              </Link>

              <Link
                to="/dashboard"
                className="nb-btn-dark text-sm px-7 py-3.5 flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 text-[#FFD21F]" />
                <span>Open Studio</span>
              </Link>
            </div>

            {/* Minimalist Verification Pills */}
            <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs font-bold text-[#D4D4D8]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> 28 free tools
              </span>
              <span className="text-[#2B2B36]">|</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> No monthly plan
              </span>
              <span className="text-[#2B2B36]">|</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> One account for everything
              </span>
            </div>
          </div>

          {/* Right Minimalist Showcase */}
          <div className="lg:col-span-6">
            <HeroStage />
          </div>
        </div>
      </section>

      {/* ================= LIVE NUMBERS BAR ================= */}
      <StatsBar />

      {/* ================= ADMIN NOTICE (from backend) ================= */}
      {adminNotice?.message && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="bg-[#121218] border-2 border-[#FFD21F] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                📢 Admin Notice
              </span>
              <p className="text-sm text-[#FAFAFA] font-medium leading-snug">{adminNotice.message}</p>
              {adminNotice.tip && (
                <p className="text-xs text-[#71717A]">💡 {adminNotice.tip}</p>
              )}
            </div>
            <Link to="/dashboard/accounts" className="nb-btn-yellow text-xs px-4 py-2.5 shrink-0 whitespace-nowrap">
              Set Up Keys →
            </Link>
          </div>
        </div>
      )}

      {/* ================= INSTANT PUBLIC TOOLS BAR (NO LOGIN) ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nb-card nb-card-cyan p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/50">
                Public Tool · 0 API Keys Needed
              </span>
              <h3 className="font-display text-xl font-extrabold text-[#FAFAFA]">
                18-Check AEO Checker
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                Audit any live URL or article for ChatGPT, Perplexity &amp; Google AI Overviews out of 100.
              </p>
            </div>
            <Link to="/aeo-checker" className="nb-btn-cyan text-xs px-4 py-2.5 shrink-0">
              Check my site →
            </Link>
          </div>

          <div className="nb-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/50">
                Public Tool · Google Suggest + AI
              </span>
              <h3 className="font-display text-xl font-extrabold text-[#FAFAFA]">
                Free AI Keyword Research
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                Generate 10 low-difficulty, high-CPC keywords with volume filters and CSV export.
              </p>
            </div>
            <Link
              to="/free-keyword-research-tool"
              className="nb-btn-dark text-xs px-4 py-2.5 shrink-0 flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5 text-[#4ADE80]" />
              <span>Find Keywords →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Ad Placement */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <AdBanner format="leaderboard" slotName="Header Sponsored Slot" />
      </div>

      {/* ================= THE COMMUNITY COMES FIRST ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FF5E3A] bg-[#FF5E3A]/15 border border-[#FF5E3A]/40 px-3 py-1 rounded mb-2">
              <Flame className="w-3.5 h-3.5" /> The Alpha Lounge
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FAFAFA]">
              The community comes first
            </h2>
            <p className="text-xs text-[#71717A] mt-1">Starter threads — be the first to reply and grow the conversation.</p>
          </div>

          <Link
            to="/community"
            className="nb-btn-dark text-xs px-5 py-2.5 flex items-center gap-2 shrink-0"
          >
            <span>Open the community</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INITIAL_COMMUNITY_POSTS.slice(0, 6).map((post) => (
            <div key={post.id} className="nb-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-md border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-sm text-[#09090B]"
                      style={{ backgroundColor: post.author.accentColor || '#FFD21F' }}
                    >
                      {post.author.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-[#FAFAFA] block">
                        {post.author.name}
                      </span>
                      <span className="font-mono text-[10px] text-[#71717A]">{post.timestamp}</span>
                    </div>
                  </div>

                  <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#181822] text-[#FFD21F] border border-[#2B2B36]">
                    {post.category}
                  </span>
                </div>

                <h4 className="font-display text-base font-bold text-[#FAFAFA] mb-2 leading-snug line-clamp-2">
                  <Link to="/community" className="hover:text-[#FFD21F] transition-colors">
                    {post.title}
                  </Link>
                </h4>

                <p className="text-xs text-[#A1A1AA] line-clamp-3 mb-4 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t-2 border-[#2B2B36] flex items-center justify-between font-mono text-[11px] text-[#A1A1AA]">
                <div className="flex items-center gap-3">
                  <span>{post.repliesCount} replies</span>
                  <span>{post.likesCount} likes</span>
                </div>
                <Link to="/community" className="text-[#FFD21F] font-bold hover:underline flex items-center gap-1">
                  <PlusCircle className="w-3 h-3" /> Join →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= EVERYTHING ALPHAPOST DOES (28 TOOLS / 7 CATEGORIES) ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="max-w-3xl mb-12 space-y-3">
          <span className="font-mono text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded bg-[#FFD21F] text-[#09090B] border-2 border-[#FAFAFA] inline-block">
            Everything AlphaStudio does
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
            28 free tools on one account, and each one works in your browser.
          </h2>
          <p className="text-sm text-[#A1A1AA]">
            Click any card to read its guide, or hit Open to launch that exact workflow directly inside your studio.
          </p>
        </div>

        <div className="space-y-16">
          {TOOL_CATEGORIES.map((category, catIdx) => {
            const categoryTools = TOOLS_DATA.filter((t) => t.category === category.id);

            return (
              <div key={category.id} className="space-y-6">
                <div className="flex items-center justify-between border-b-2 border-[#2B2B36] pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[#FFD21F]">
                      0{catIdx + 1}
                    </span>
                    <h3 className="font-display text-2xl font-extrabold text-[#FAFAFA]">
                      {category.name}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#181822] text-[#A1A1AA] border border-[#2B2B36]">
                    {categoryTools.length} {categoryTools.length === 1 ? 'tool' : 'tools'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categoryTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= HOW IT WORKS (4 STEPS) ================= */}
      <section className="bg-[#121218] border-y-2 border-[#2B2B36] py-16 my-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-2">
            <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#4ADE80]">
              How It Works · BYOK Architecture
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FAFAFA]">
              Four steps, and then it runs without you.
            </h2>
            <p className="text-sm text-[#A1A1AA]">
              No recurring SaaS bills. Your AI runs on your free Google Gemini key, crons run on GitHub Actions, and videos render on your device.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01',
                title: 'Make a free account',
                desc: 'One account opens every tool and the community. No card.',
                accent: '#FFD21F',
              },
              {
                num: '02',
                title: 'Connect what you have',
                desc: 'Facebook Page, Instagram, Blogger, WordPress, Pinterest, Telegram, X, TikTok, Bluesky, or YouTube.',
                accent: '#22D3EE',
              },
              {
                num: '03',
                title: 'Add your free Gemini key',
                desc: 'From Google AI Studio, in about a minute. Set a $1 budget alert and keep keys encrypted.',
                accent: '#4ADE80',
              },
              {
                num: '04',
                title: 'Set it and leave it',
                desc: 'Pick a topic and schedule. AlphaStudio writes, renders, and posts on autopilot.',
                accent: '#FF5E3A',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="p-6 bg-[#09090B] border-2 border-[#2B2B36] rounded-xl shadow-[4px_4px_0px_#000000] space-y-3"
              >
                <div
                  className="w-10 h-10 rounded-lg border-2 border-[#FAFAFA] flex items-center justify-center font-mono font-extrabold text-sm text-[#09090B]"
                  style={{ backgroundColor: step.accent }}
                >
                  {step.num}
                </div>
                <h4 className="font-display text-lg font-extrabold text-[#FAFAFA]">{step.title}</h4>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4">
        <AdBanner format="native" slotName="In-Feed Native Ad" />
      </div>

      {/* ================= QUESTIONS PEOPLE ASK ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#FFD21F]">
            FAQ
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FAFAFA]">
            Questions people ask
          </h2>
          <p className="text-sm text-[#A1A1AA]">
            Clear answers about zero-cost automation, WordPress, local video rendering, and key security.
          </p>
        </div>

        <FAQAccordion />
      </section>

      {/* ================= FINAL CTA BANNER ================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="nb-card-accent p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-[#4ADE80] text-[#09090B]">
              <ShieldCheck className="w-3.5 h-3.5" /> Forever Free BYOK
            </span>
            <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FAFAFA]">
              Start with one free account
            </h3>
            <p className="text-sm text-[#A1A1AA]">
              All 28 tools, the creator community, setup guides, and local video studio without paying a cent.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
            <Link to="/dashboard" className="nb-btn-yellow text-sm px-8 py-3.5 text-center w-full sm:w-auto">
              Open Studio Now
            </Link>
            <Link to="/community" className="nb-btn-dark text-sm px-6 py-3.5 text-center w-full sm:w-auto">
              Browse Community
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
