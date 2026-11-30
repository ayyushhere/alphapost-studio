import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, KeyRound } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_DATA } from '../data/toolsData';

interface ToolsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ToolsDropdown: React.FC<ToolsDropdownProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="absolute top-full left-1/2 -translate-x-1/2 pt-1.5 w-[min(940px,calc(100vw-2rem))] z-50"
      onMouseLeave={onClose}
    >
      <div className="bg-[#121218] border-2 border-[#FAFAFA] rounded-xl shadow-[8px_8px_0px_#FFD21F] p-6">
      <div className="flex items-center justify-between pb-4 mb-5 border-b-2 border-[#2B2B36]">
        <div>
          <div className="flex items-center gap-2.5">
            <h4 className="font-display text-lg font-extrabold text-[#FAFAFA]">
              28 Free Creator & Publishing Tools
            </h4>
            <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
              100% BYOK FREE
            </span>
          </div>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            One free account unlocks all 7 suites — runs on your own free Gemini key & GitHub Actions.
          </p>
        </div>

        <Link
          to="/tools"
          onClick={onClose}
          className="nb-btn-dark text-xs px-3.5 py-2 flex items-center gap-1.5"
        >
          <span>See all tools</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-3 gap-6 max-h-[62vh] overflow-y-auto pr-2">
        {TOOL_CATEGORIES.map((cat) => {
          const categoryTools = TOOLS_DATA.filter((t) => t.category === cat.id);

          return (
            <div key={cat.id} className="space-y-2.5">
              <div className="flex items-center justify-between border-b-2 border-[#2B2B36] pb-1.5">
                <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FFD21F]">
                  {cat.name}
                </span>
                <span className="font-mono text-[10px] font-bold text-[#A1A1AA] bg-[#181822] px-1.5 py-0.5 rounded border border-[#2B2B36]">
                  {cat.count}
                </span>
              </div>

              <div className="space-y-1">
                {categoryTools.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    onClick={onClose}
                    className="group block p-2 rounded-lg border border-transparent hover:border-[#2B2B36] hover:bg-[#181822] transition-all"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-md border border-[#FAFAFA]/40 flex items-center justify-center text-xs font-display font-extrabold text-[#09090B] shrink-0"
                        style={{ backgroundColor: tool.color }}
                      >
                        {tool.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-[#FAFAFA] truncate group-hover:text-[#FFD21F] transition-colors">
                            {tool.name}
                          </p>
                        </div>
                        <p className="text-[10px] text-[#A1A1AA] truncate">
                          {tool.tagline}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 pt-4 border-t-2 border-[#2B2B36] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono text-[#A1A1AA]">
          <KeyRound className="w-4 h-4 text-[#4ADE80]" />
          <span>Encrypted AES-256 keys · Videos render locally · Zero watermark</span>
        </div>
        <Link to="/dashboard" onClick={onClose} className="nb-btn-yellow text-xs px-4 py-2">
          Open Studio →
        </Link>
      </div>
      </div>
    </div>
  );
};
