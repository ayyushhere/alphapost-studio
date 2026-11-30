import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Zap, ArrowLeft } from 'lucide-react';
import { TOOLS_DATA } from '../data/toolsData';
import { ToolCard } from '../components/ToolCard';
import { AdBanner } from '../components/AdBanner';

export const ToolDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const tool = TOOLS_DATA.find((t) => t.slug === slug);

  if (!tool) {
    return <Navigate to="/tools" replace />;
  }

  const relatedTools = TOOLS_DATA.filter((t) => t.category === tool.category && t.id !== tool.id).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#A1A1AA]">
          <Link to="/" className="hover:text-[#FAFAFA]">Home</Link>
          <span>/</span>
          <Link to="/tools" className="hover:text-[#FAFAFA]">Tools</Link>
          <span>/</span>
          <span className="text-[#FFD21F]">{tool.name}</span>
        </div>

        <Link to="/tools" className="font-mono text-xs font-bold text-[#A1A1AA] hover:text-[#FAFAFA] flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to 28 tools
        </Link>
      </div>

      {/* Hero Card matching AlphaStudio /tools/:slug structure */}
      <div className="nb-card-accent p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="w-10 h-10 rounded-lg border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-base text-[#09090B]"
                style={{ backgroundColor: tool.color }}
              >
                {tool.name.charAt(0).toUpperCase()}
              </div>
              <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded bg-[#181822] text-[#FAFAFA] border border-[#2B2B36]">
                {tool.categoryName}
              </span>
              {tool.badge && (
                <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded bg-[#FFD21F] text-[#09090B]">
                  {tool.badge}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA] leading-tight">
              {tool.name}
            </h1>

            <p className="inline-block font-mono text-xs sm:text-sm font-bold text-[#FFD21F] bg-[#0D0D12] px-3 py-1.5 rounded-md border border-[#2B2B36]">
              {tool.tagline}
            </p>

            <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed max-w-2xl">
              {tool.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={tool.appRoute || '/dashboard'}
                className="nb-btn-yellow text-sm px-7 py-3.5 flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>Open {tool.name}</span>
              </Link>

              <Link to="/register" className="nb-btn-dark text-sm px-6 py-3.5">
                Make a free account
              </Link>
            </div>
          </div>

          {/* 4 Metric Pills / Live Numbers Card */}
          <div className="lg:col-span-4 bg-[#0D0D12] p-6 rounded-xl border-2 border-[#2B2B36] space-y-4">
            <h4 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#A1A1AA] pb-2 border-b-2 border-[#2B2B36]">
              Live Numbers &amp; Specs
            </h4>
            {tool.stats.map((st, idx) => (
              <div key={idx} className="flex items-center justify-between py-1">
                <span className="font-mono text-xs text-[#A1A1AA]">{st.label}</span>
                <span className="font-display text-base font-extrabold text-[#FAFAFA]">{st.value}</span>
              </div>
            ))}
            <div className="flex items-center justify-between py-1">
              <span className="font-mono text-xs text-[#A1A1AA]">Price</span>
              <span className="font-display text-base font-extrabold text-[#4ADE80]">Free no card</span>
            </div>
            <div className="pt-3 border-t-2 border-[#2B2B36] flex items-center gap-2 font-mono text-[11px] font-bold text-[#4ADE80]">
              <ShieldCheck className="w-4 h-4" />
              <span>BYOK Encrypted · Zero Lock-In</span>
            </div>
          </div>
        </div>
      </div>

      {/* What you can do + Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="nb-card-static p-7 space-y-4">
          <h3 className="font-display text-xl font-extrabold text-[#FAFAFA]">
            What you can do with {tool.name}
          </h3>
          <ul className="space-y-3">
            {tool.features.map((feat, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm font-medium text-[#D4D4D8]">
                <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="nb-card-static p-7 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              How it runs for $0
            </h3>
            <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
              AlphaStudio eliminates paid SaaS markups by routing requests straight from your browser or private GitHub Actions cron to your connected channels.
            </p>
            <div className="p-4 rounded-lg bg-[#0D0D12] border-2 border-[#2B2B36] font-mono text-xs text-[#4ADE80] space-y-1.5">
              <p>✓ 1,500 daily requests on free Gemini API</p>
              <p>✓ 2,000 free Linux minutes on GitHub Actions</p>
              <p>✓ Local device processing (0 files on external servers)</p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-4 font-mono text-xs font-bold text-[#FFD21F]">
            <Link to="/gemini-setup" className="hover:underline">Gemini $1 limit guide →</Link>
            <Link to="/github-setup" className="hover:underline">GitHub cron guide →</Link>
          </div>
        </div>
      </div>

      <AdBanner format="leaderboard" slotName="In-Tool Placement" />

      {relatedTools.length > 0 && (
        <div className="space-y-6 pt-2">
          <h3 className="font-display text-2xl font-extrabold text-[#FAFAFA]">
            Other tools in {tool.categoryName}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.id} tool={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
