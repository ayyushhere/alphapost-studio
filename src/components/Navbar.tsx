import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Zap } from 'lucide-react';
import { ToolsDropdown } from './ToolsDropdown';

export const Navbar: React.FC = () => {
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <header
      className="sticky top-0 z-50 bg-[#09090B]/95 backdrop-blur-sm border-b-2 border-[#2B2B36]"
      onMouseLeave={() => setIsToolsOpen(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#FFD21F] border-2 border-[#FAFAFA] rounded-lg shadow-[3px_3px_0px_#FAFAFA] group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] group-hover:shadow-[4px_4px_0px_#FAFAFA] transition-all flex items-center justify-center">
              <span className="font-display font-extrabold text-xl text-[#09090B] tracking-tighter">
                α
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#FAFAFA] leading-none whitespace-nowrap">
                  AlphaStudio
                </span>
                <span className="hidden sm:inline-block font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/50 rounded">
                  FREE
                </span>
              </div>
              <span className="hidden xl:block font-mono text-[10px] text-[#71717A] tracking-wider uppercase mt-0.5 whitespace-nowrap">
                BYOK // ZERO COST SUITE
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — strictly single line with whitespace-nowrap */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs xl:text-sm font-semibold text-[#A1A1AA]">
            <Link
              to="/community"
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg border-2 transition-all whitespace-nowrap ${
                location.pathname === '/community'
                  ? 'border-[#FFD21F] bg-[#181822] text-[#FFD21F]'
                  : 'border-transparent hover:border-[#2B2B36] hover:text-[#FAFAFA]'
              }`}
            >
              Community
            </Link>

            {/* Tools Trigger (Dropdown anchors cleanly to relative max-w-7xl container below!) */}
            <div
              onMouseEnter={() => setIsToolsOpen(true)}
            >
              <button
                type="button"
                className={`px-2.5 xl:px-3.5 py-2 rounded-lg border-2 flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  isToolsOpen || location.pathname.startsWith('/tools')
                    ? 'border-[#FAFAFA] bg-[#181822] text-[#FAFAFA]'
                    : 'border-transparent hover:border-[#2B2B36] hover:text-[#FAFAFA]'
                }`}
                onClick={() => setIsToolsOpen((prev) => !prev)}
              >
                <span>Tools</span>
                <span className="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                  28
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${isToolsOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            <Link
              to="/tools/shorts-maker"
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg border-2 transition-all whitespace-nowrap ${
                location.pathname === '/tools/shorts-maker'
                  ? 'border-[#FFD21F] bg-[#181822] text-[#FFD21F]'
                  : 'border-transparent hover:border-[#2B2B36] hover:text-[#FAFAFA]'
              }`}
            >
              Shorts Maker
            </Link>

            <Link
              to="/tools/facebook-auto-post"
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg border-2 transition-all whitespace-nowrap ${
                location.pathname === '/tools/facebook-auto-post'
                  ? 'border-[#FFD21F] bg-[#181822] text-[#FFD21F]'
                  : 'border-transparent hover:border-[#2B2B36] hover:text-[#FAFAFA]'
              }`}
            >
              Auto Poster
            </Link>

            <Link
              to="/aeo-checker"
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg border-2 transition-all whitespace-nowrap ${
                location.pathname === '/aeo-checker'
                  ? 'border-[#22D3EE] bg-[#181822] text-[#22D3EE]'
                  : 'border-transparent hover:border-[#2B2B36] hover:text-[#FAFAFA]'
              }`}
            >
              AEO Checker
            </Link>

            <Link
              to="/blog"
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg border-2 transition-all whitespace-nowrap ${
                location.pathname.startsWith('/blog')
                  ? 'border-[#FFD21F] bg-[#181822] text-[#FFD21F]'
                  : 'border-transparent hover:border-[#2B2B36] hover:text-[#FAFAFA]'
              }`}
            >
              Blog
            </Link>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <Link
              to="/login"
              className="px-3 py-2 text-xs font-bold text-[#D4D4D8] hover:text-[#FAFAFA] transition-colors whitespace-nowrap"
            >
              Log in
            </Link>

            <Link
              to="/dashboard"
              className="nb-btn-yellow text-xs px-4 py-2 flex items-center gap-1.5 whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Open Studio</span>
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex sm:hidden items-center gap-2">
            <Link to="/dashboard" className="nb-btn-yellow text-xs px-3 py-1.5 whitespace-nowrap">
              Studio
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg border-2 border-[#2B2B36] bg-[#121218] text-[#FAFAFA]"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mega-Menu centered inside max-w-7xl container so it never clips left/right! */}
        <ToolsDropdown isOpen={isToolsOpen} onClose={() => setIsToolsOpen(false)} />
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#121218] border-b-2 border-[#2B2B36] px-4 pt-3 pb-6 space-y-2">
          <Link
            to="/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-lg font-bold text-[#09090B] bg-[#FFD21F] border-2 border-[#FAFAFA]"
          >
            Open Creator Studio (28 Tools)
          </Link>
          <Link
            to="/community"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-lg font-bold text-[#FAFAFA] hover:bg-[#181822]"
          >
            Community Lounge
          </Link>
          <Link
            to="/tools"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-lg font-bold text-[#FAFAFA] hover:bg-[#181822]"
          >
            All 28 Tools
          </Link>
          <Link
            to="/aeo-checker"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-lg font-bold text-[#22D3EE] hover:bg-[#181822]"
          >
            Free 18-Check AEO Checker
          </Link>
          <Link
            to="/free-keyword-research-tool"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-lg font-bold text-[#4ADE80] hover:bg-[#181822]"
          >
            Free AI Keyword Research
          </Link>
          <Link
            to="/blog"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-lg font-bold text-[#FAFAFA] hover:bg-[#181822]"
          >
            Blog &amp; Guides
          </Link>
          <div className="pt-3 border-t-2 border-[#2B2B36] flex gap-2">
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="nb-btn-dark text-center w-full py-2.5 text-xs"
            >
              Log in
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className="nb-btn-yellow text-center w-full py-2.5 text-xs"
            >
              Open Studio
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
