import React from 'react';
import { Smartphone } from 'lucide-react';
import { AdBanner } from '../components/AdBanner';

export const AppDownload: React.FC = () => {
  const screenshots = [
    { title: 'One Sign-In', desc: 'Syncs all 28 web tools & forum threads' },
    { title: 'Gallery to Post', desc: 'Pick phone photos & post straight to FB/IG/Blogger' },
    { title: 'Custom Footer', desc: 'Brand shorts with your page & Urdu/Hindi/Bangla support' },
    { title: 'Local Render', desc: 'Videos render on Android 6+ with 0 watermarks' },
    { title: 'Alpha Lounge', desc: 'Reply to community discussions from anywhere' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#4ADE80] text-[#09090B] border-2 border-[#FAFAFA] inline-block">
            Android 6+ · Free on Google Play
          </span>

          <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-[#FAFAFA] leading-tight">
            Publish, render &amp; schedule from your phone.
          </h1>

          <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
            The companion Android app pairs with your AlphaStudio account so you can publish gallery photos, AI reels, and blog posts right on your mobile device.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="https://play.google.com/store/apps/details?id=io.alphapost.app"
              target="_blank"
              rel="noreferrer"
              className="nb-btn-yellow text-sm px-7 py-3.5 flex items-center gap-2.5"
            >
              <Smartphone className="w-5 h-5" />
              <span>Get it on Google Play</span>
            </a>

            <div className="font-mono text-xs font-bold text-[#D4D4D8]">
              <span className="text-[#FFD21F] text-base mr-2">★★★★★</span>
              4.9 / 5 Rating · Free
            </div>
          </div>
        </div>

        {/* Neo-Brutalist Phone Frame */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-72 h-[500px] bg-[#121218] rounded-[32px] p-4 border-4 border-[#FAFAFA] shadow-[8px_8px_0px_#FFD21F] flex flex-col justify-between">
            <div className="w-24 h-4 bg-[#09090B] border border-[#2B2B36] rounded-full mx-auto"></div>

            <div className="flex-1 my-3 p-4 rounded-2xl bg-[#0D0D12] border-2 border-[#2B2B36] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-[#FAFAFA]">AlphaStudio</span>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                    FREE
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#181822] border border-[#2B2B36]">
                  <span className="font-mono text-[10px] text-[#4ADE80] block">LOCAL ENGINE</span>
                  <p className="text-xs font-bold text-[#FAFAFA] mt-0.5">9:16 Video Maker Ready</p>
                </div>
                <div className="p-3 rounded-lg bg-[#181822] border border-[#2B2B36]">
                  <span className="font-mono text-[10px] text-[#22D3EE] block">GITHUB CRON</span>
                  <p className="text-xs font-bold text-[#FAFAFA] mt-0.5">Blogger Queue Synced</p>
                </div>
              </div>

              <div className="nb-btn-yellow py-2.5 text-center text-xs">Publish Everywhere</div>
            </div>

            <div className="w-20 h-1 bg-[#2B2B36] rounded-full mx-auto"></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {screenshots.map((item, idx) => (
          <div key={idx} className="nb-card-static p-5 space-y-2">
            <div className="w-8 h-8 rounded bg-[#FFD21F] text-[#09090B] font-mono font-extrabold text-xs flex items-center justify-center border border-[#FAFAFA]">
              0{idx + 1}
            </div>
            <h4 className="font-display text-sm font-extrabold text-[#FAFAFA]">{item.title}</h4>
            <p className="text-xs text-[#A1A1AA]">{item.desc}</p>
          </div>
        ))}
      </div>

      <AdBanner format="leaderboard" slotName="App Page Ad Slot" />
    </div>
  );
};
