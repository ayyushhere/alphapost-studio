import React from 'react';
import { ExternalLink } from 'lucide-react';

interface AdBannerProps {
  format?: 'leaderboard' | 'rectangle' | 'native' | 'direct-link-card';
  slotName?: string;
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  format = 'leaderboard',
  slotName = 'Publisher Ad Slot',
  className = '',
}) => {
  if (format === 'leaderboard') {
    return (
      <div className={`my-6 flex flex-col items-center justify-center ${className}`}>
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] font-bold mb-1.5">
          {slotName} (728x90)
        </div>
        <div className="w-full max-w-[728px] h-[90px] bg-[#121218] border-2 border-dashed border-[#2B2B36] hover:border-[#FFD21F] rounded-lg flex items-center justify-center p-3 transition-colors">
          <div className="text-center">
            <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#FFD21F]/15 text-[#FFD21F] border border-[#FFD21F]/40 rounded inline-block mb-1">
              ADSTERRA / ADSENSE SLOT
            </span>
            <p className="text-[11px] text-[#A1A1AA]">
              Paste your 728x90 Adsterra or AdSense display tag here to monetize free traffic
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (format === 'rectangle') {
    return (
      <div className={`my-6 flex flex-col items-center justify-center ${className}`}>
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] font-bold mb-1.5">
          {slotName} (300x250)
        </div>
        <div className="w-full max-w-[300px] h-[250px] bg-[#121218] border-2 border-dashed border-[#2B2B36] hover:border-[#FFD21F] rounded-lg flex flex-col items-center justify-center p-4 text-center transition-colors">
          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/40 rounded mb-2">
            300x250 AD UNIT
          </span>
          <p className="text-xs text-[#FAFAFA] font-bold mb-1">High-RPM Sidebar Slot</p>
          <p className="text-[11px] text-[#A1A1AA]">
            Drop your Adsterra banner or direct link widget code here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`my-6 p-5 bg-[#121218] border-2 border-[#2B2B36] rounded-xl shadow-[4px_4px_0px_#000000] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${className}`}
    >
      <div>
        <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/40 rounded">
          Native Monetization Slot
        </span>
        <h5 className="font-display text-sm font-bold text-[#FAFAFA] mt-1.5">
          Monetize traffic cleanly without blocking users behind paywalls
        </h5>
        <p className="text-xs text-[#A1A1AA] mt-0.5">
          AlphaStudio covers platform expenses with clean native slots so all 28 creator tools stay 100% free.
        </p>
      </div>
      <a
        href="https://adsterra.com"
        target="_blank"
        rel="noreferrer"
        className="nb-btn-dark text-xs px-4 py-2 shrink-0 flex items-center gap-1.5"
      >
        <span>Ad Partner</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
};
