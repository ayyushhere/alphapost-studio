import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Search, Youtube, ArrowRight } from 'lucide-react';
import { AdBanner } from '../components/AdBanner';

export const VideosTV: React.FC = () => {
  const [query, setQuery] = useState('');

  const tutorials = [
    {
      id: 'vid-1',
      title: 'How to Automate Blogger & Social Media for $0/Month Using Your Free Gemini API Key',
      channel: 'Naveed Shah (@shahgideas)',
      duration: '14:22',
      category: 'Getting Started',
      description:
        'Complete walkthrough: claim your Google AI Studio key, set the $1 safety budget limit, configure alphapost-cron on GitHub Actions, and connect Blogger v3.',
      url: 'https://www.youtube.com/@shahgideas',
    },
    {
      id: 'vid-2',
      title: 'Alpha Blogging Walkthrough: 10 Photos to 10 Ranked Articles + Tall Pinterest Pins',
      channel: 'AlphaStudio TV',
      duration: '09:45',
      category: 'Blogging',
      description:
        'Upload real photos, inspect them with Gemini Vision, publish SEO posts with 2 internal links, and syndicate directly to Facebook and Pinterest.',
      url: 'https://www.youtube.com/@shahgideas',
    },
    {
      id: 'vid-3',
      title: 'Scripts Maker → Voice Maker → Video Editor: Zero-Watermark Local Short Pipeline',
      channel: 'AlphaStudio TV',
      duration: '11:18',
      category: 'Video & Voice',
      description:
        'Build 9:16 faceless reels completely inside your browser without cloud queues or watermarks.',
      url: 'https://www.youtube.com/@shahgideas',
    },
  ].filter(
    (v) =>
      v.title.toLowerCase().includes(query.toLowerCase()) ||
      v.description.toLowerCase().includes(query.toLowerCase()) ||
      v.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#FF5E3A] text-[#09090B] border-2 border-[#FAFAFA] inline-block">
          AlphaStudio TV · Tutorials
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#FAFAFA]">
          Watch Step-by-Step Automation Guides
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Official video walkthroughs for zero-cost Gemini API, GitHub Actions crons, Blogger v3, and local 9:16 video rendering.
        </p>

        <div className="relative max-w-lg mx-auto pt-2">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-4 top-1/2 -translate-y-1/2 mt-1 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tutorials..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="nb-input w-full pl-11 pr-4 py-3 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tutorials.map((vid) => (
          <div key={vid.id} className="nb-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="aspect-video rounded-lg bg-[#0D0D12] border-2 border-[#2B2B36] flex items-center justify-center relative group overflow-hidden">
                <a
                  href={vid.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-14 h-14 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] shadow-[3px_3px_0px_#FAFAFA] flex items-center justify-center text-[#09090B] group-hover:scale-105 transition-transform"
                >
                  <Play className="w-6 h-6 fill-[#09090B]" />
                </a>
                <span className="absolute bottom-2 right-2 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#09090B]/90 text-[#FAFAFA] border border-[#2B2B36]">
                  {vid.duration}
                </span>
              </div>

              <span className="inline-block font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#181822] text-[#22D3EE] border border-[#2B2B36]">
                {vid.category}
              </span>

              <h3 className="font-display text-base font-extrabold text-[#FAFAFA] leading-snug">
                {vid.title}
              </h3>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">{vid.description}</p>
            </div>

            <div className="pt-3 border-t-2 border-[#2B2B36] flex items-center justify-between text-xs">
              <span className="font-mono text-[#71717A]">{vid.channel}</span>
              <a
                href={vid.url}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#FFD21F] hover:underline flex items-center gap-1"
              >
                Watch <Youtube className="w-3.5 h-3.5 text-[#FF5E3A]" />
              </a>
            </div>
          </div>
        ))}
      </div>

      <AdBanner format="leaderboard" slotName="AlphaStudio TV Slot" />

      <div className="text-center">
        <Link to="/dashboard" className="nb-btn-yellow inline-flex items-center gap-2 text-sm px-6 py-3">
          <span>Try Everything Live in Studio</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
