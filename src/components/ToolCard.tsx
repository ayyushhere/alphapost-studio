import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play, Check } from 'lucide-react';
import { ToolItem } from '../types';

interface ToolCardProps {
  tool: ToolItem;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  return (
    <div className="nb-card p-5 sm:p-6 flex flex-col justify-between group">
      <div>
        {/* Top Row: Square Color Badge + Open Arrow */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-base text-[#09090B] shadow-[2px_2px_0px_#FAFAFA] shrink-0"
              style={{ backgroundColor: tool.color }}
            >
              {tool.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h4 className="font-display text-lg font-extrabold text-[#FAFAFA] group-hover:text-[#FFD21F] transition-colors leading-tight">
                <Link to={tool.path}>{tool.name}</Link>
              </h4>
              <span className="font-mono text-[10px] text-[#71717A] uppercase tracking-wider">
                {tool.categoryName}
              </span>
            </div>
          </div>

          <Link
            to={tool.path}
            className="w-8 h-8 rounded-md border-2 border-[#2B2B36] group-hover:border-[#FFD21F] flex items-center justify-center text-[#A1A1AA] group-hover:text-[#FFD21F] transition-colors shrink-0"
            title={`View ${tool.name}`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Crisp Tagline Pill */}
        {tool.badge && (
          <span className="inline-block font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#181822] text-[#FFD21F] border border-[#2B2B36] mb-2.5">
            {tool.badge}
          </span>
        )}

        <p className="text-xs font-bold text-[#FAFAFA] mb-1.5 leading-snug">
          {tool.tagline}
        </p>

        <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
          {tool.description}
        </p>

        {/* Minimalist Checkmarks */}
        <ul className="space-y-1.5 mb-5">
          {tool.features.slice(0, 3).map((feat, idx) => (
            <li key={idx} className="flex items-start gap-2 text-[11px] font-medium text-[#D4D4D8]">
              <Check className="w-3.5 h-3.5 text-[#4ADE80] shrink-0 mt-0.5" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer: Stats + Direct Launch Action */}
      <div className="pt-4 border-t-2 border-[#2B2B36] flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {tool.stats.slice(0, 2).map((s, idx) => (
            <div key={idx}>
              <span className="font-display block text-xs font-extrabold text-[#FAFAFA]">{s.value}</span>
              <span className="font-mono block text-[9px] uppercase text-[#71717A]">{s.label}</span>
            </div>
          ))}
        </div>

        <Link
          to={tool.appRoute || tool.path}
          className="px-3 py-1.5 rounded-md bg-[#181822] border-2 border-[#FAFAFA] text-[#FAFAFA] text-xs font-bold hover:bg-[#FFD21F] hover:text-[#09090B] transition-colors flex items-center gap-1 shrink-0"
        >
          <Play className="w-3 h-3" />
          <span>Open</span>
        </Link>
      </div>
    </div>
  );
};
