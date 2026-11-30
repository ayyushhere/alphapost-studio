import React from 'react';
import { Link } from 'react-router-dom';
import { Youtube, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#09090B] text-[#A1A1AA] pt-16 pb-10 border-t-2 border-[#2B2B36]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Main 5-Column Directory Grid matching alphapost.io footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b-2 border-[#2B2B36]">

          {/* Column 1: Brand & Quick Start */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group w-fit">
              <div className="w-9 h-9 bg-[#FFD21F] border-2 border-[#FAFAFA] rounded-lg flex items-center justify-center font-display font-extrabold text-lg text-[#09090B]">
                α
              </div>
              <span className="font-display text-xl font-extrabold text-[#FAFAFA]">AlphaStudio</span>
            </Link>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Free tools and a community for people who publish online. Built on BYOK Gemini keys, local rendering, and GitHub crons.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <Link to="/register" className="nb-btn-yellow text-xs px-3.5 py-1.5">
                Start free
              </Link>
              <a
                href="https://www.youtube.com/@shahgideas"
                target="_blank"
                rel="noreferrer"
                className="nb-btn-dark text-xs px-3 py-1.5 flex items-center gap-1.5"
              >
                <Youtube className="w-3.5 h-3.5 text-[#FF5E3A]" />
                <span>YouTube</span>
              </a>
            </div>
          </div>

          {/* Column 2: Make things */}
          <div>
            <h4 className="font-mono text-xs font-extrabold text-[#FFD21F] uppercase tracking-wider mb-3">
              Make things
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li><Link to="/tools/ai-video-maker" className="hover:text-[#FAFAFA]">AI video maker</Link></li>
              <li><Link to="/tools/shorts-maker" className="hover:text-[#FAFAFA]">Shorts Maker</Link></li>
              <li><Link to="/tools/video-translator" className="hover:text-[#FAFAFA]">Video Translator</Link></li>
              <li><Link to="/tools/instagram-carousel" className="hover:text-[#FAFAFA]">Carousel maker</Link></li>
              <li><Link to="/tools/scripts-maker" className="hover:text-[#FAFAFA]">Scripts Maker</Link></li>
              <li><Link to="/tools/voice-maker" className="hover:text-[#FAFAFA]">Voice Maker</Link></li>
              <li><Link to="/tools/video-editor" className="hover:text-[#FAFAFA]">Video Editor</Link></li>
            </ul>
          </div>

          {/* Column 3: Post everywhere */}
          <div>
            <h4 className="font-mono text-xs font-extrabold text-[#22D3EE] uppercase tracking-wider mb-3">
              Post everywhere
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li><Link to="/tools/facebook-auto-post" className="hover:text-[#FAFAFA]">Facebook Page auto post</Link></li>
              <li><Link to="/tools/instagram-auto-post" className="hover:text-[#FAFAFA]">Instagram auto post & reels</Link></li>
              <li><Link to="/tools/pinterest-auto-pin" className="hover:text-[#FAFAFA]">Pinterest tools</Link></li>
              <li><Link to="/tools/telegram-auto-post" className="hover:text-[#FAFAFA]">Telegram channel auto post</Link></li>
              <li><Link to="/tools/x-twitter-auto-post" className="hover:text-[#FAFAFA]">X (Twitter) auto post</Link></li>
              <li><Link to="/tools/tiktok-auto-post" className="hover:text-[#FAFAFA]">TikTok auto post</Link></li>
              <li><Link to="/tools/bluesky-auto-post" className="hover:text-[#FAFAFA]">Bluesky auto post</Link></li>
            </ul>
          </div>

          {/* Column 4: Blog and rank */}
          <div>
            <h4 className="font-mono text-xs font-extrabold text-[#4ADE80] uppercase tracking-wider mb-3">
              Blog and rank
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li><Link to="/tools/blogger-auto-post" className="hover:text-[#FAFAFA]">Blogger automation</Link></li>
              <li><Link to="/tools/alpha-blogging" className="hover:text-[#FAFAFA]">Alpha Blogging (Photos)</Link></li>
              <li><Link to="/tools/wordpress-automation" className="hover:text-[#FAFAFA]">WordPress automation</Link></li>
              <li><Link to="/tools/news-maker" className="hover:text-[#FAFAFA]">News Maker</Link></li>
              <li><Link to="/aeo-checker" className="hover:text-[#22D3EE]">AEO Checker (18 checks)</Link></li>
              <li><Link to="/free-keyword-research-tool" className="hover:text-[#4ADE80]">Keyword Research</Link></li>
              <li><Link to="/tools/website-to-social" className="hover:text-[#FAFAFA]">Website to social</Link></li>
            </ul>
          </div>

          {/* Column 5: AlphaStudio & Setup Guides */}
          <div>
            <h4 className="font-mono text-xs font-extrabold text-[#FAFAFA] uppercase tracking-wider mb-3">
              AlphaStudio &amp; Guides
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li><Link to="/community" className="hover:text-[#FAFAFA]">Community</Link></li>
              <li><Link to="/tools" className="hover:text-[#FAFAFA]">All 28 tools</Link></li>
              <li><Link to="/videos" className="hover:text-[#FAFAFA]">AlphaStudio TV Tutorials</Link></li>
              <li><Link to="/gemini-setup" className="hover:text-[#FFD21F]">Gemini Setup ($1 Cap)</Link></li>
              <li><Link to="/github-setup" className="hover:text-[#FAFAFA]">GitHub Actions Cron</Link></li>
              <li><Link to="/blogger-setup" className="hover:text-[#FAFAFA]">Blogger API Setup</Link></li>
              <li><Link to="/pinterest-setup" className="hover:text-[#FAFAFA]">Pinterest Setup</Link></li>
              <li><Link to="/app" className="hover:text-[#FAFAFA]">Android App</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono font-bold text-[#FAFAFA]">© 2026 AlphaStudio · Free BYOK Clone</span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded border border-[#2B2B36] bg-[#121218] text-[#4ADE80]">
              <ShieldCheck className="w-3 h-3" /> AES-256 Protected
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link to="/about" className="hover:text-[#FAFAFA]">About</Link>
            <Link to="/how-it-works" className="hover:text-[#FAFAFA]">How it works</Link>
            <Link to="/security" className="hover:text-[#FAFAFA]">Security</Link>
            <Link to="/privacy" className="hover:text-[#FAFAFA]">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#FAFAFA]">Terms of Use</Link>
            <Link to="/contact" className="hover:text-[#FAFAFA]">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
