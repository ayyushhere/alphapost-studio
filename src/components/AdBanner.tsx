import React from 'react';
import { ExternalLink } from 'lucide-react';

interface AdBannerProps {
  format?: 'leaderboard' | 'rectangle' | 'native' | 'direct-link-card';
  slotName?: string;
  className?: string;
}

const SMARTLINK_URL = 'https://asiafilm.org/4/622902898d0cea9f35897d747b292f8e';

export const AdBanner: React.FC<AdBannerProps> = ({
  format = 'leaderboard',
  slotName = 'Sponsored Partner',
  className = '',
}) => {
  if (format === 'leaderboard') {
    return (
      <div className={`my-6 flex flex-col items-center justify-center ${className}`}>
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] font-bold mb-1.5">
          {slotName} · Sponsored
        </div>
        <a
          href={SMARTLINK_URL}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="w-full max-w-[728px] min-h-[84px] bg-[#121218] border-2 border-[#2B2B36] hover:border-[#FFD21F] rounded-lg flex items-center justify-between gap-4 px-5 py-3 transition-colors"
        >
          <div>
            <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#FFD21F] text-[#09090B] rounded inline-block mb-1">
              FEATURED PARTNER
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#FAFAFA]">
              Discover Trending Offers &amp; Creator Deals Today
            </p>
          </div>
          <span className="nb-btn-yellow text-xs px-4 py-2 shrink-0 flex items-center gap-1.5">
            <span>Visit</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </span>
        </a>
      </div>
    );
  }

  if (format === 'rectangle') {
    return (
      <div className={`my-6 flex flex-col items-center justify-center ${className}`}>
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] font-bold mb-1.5">
          {slotName} · Sponsored
        </div>
        <a
          href={SMARTLINK_URL}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="w-full max-w-[300px] min-h-[220px] bg-[#121218] border-2 border-[#2B2B36] hover:border-[#FFD21F] rounded-lg flex flex-col items-center justify-center p-5 text-center transition-colors gap-3"
        >
          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/40 rounded">
            FEATURED OFFER
          </span>
          <p className="text-sm text-[#FAFAFA] font-bold">
            Explore Recommended Partner Deals
          </p>
          <span className="nb-btn-yellow text-xs px-4 py-2 inline-flex items-center gap-1.5">
            <span>Open Offer</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </span>
        </a>
      </div>
    );
  }

  return (
    <div
      className={`my-6 p-5 bg-[#121218] border-2 border-[#2B2B36] rounded-xl shadow-[4px_4px_0px_#000000] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${className}`}
    >
      <div>
        <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/40 rounded">
          Sponsored Partner
        </span>
        <h5 className="font-display text-sm font-bold text-[#FAFAFA] mt-1.5">
          Support Free Creator Tools — Check Out Our Featured Partner
        </h5>
        <p className="text-xs text-[#A1A1AA] mt-0.5">
          AlphaStudio stays 100% free with partner links instead of locking tools behind paywalls.
        </p>
      </div>
      <a
        href={SMARTLINK_URL}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="nb-btn-yellow text-xs px-4 py-2 shrink-0 flex items-center gap-1.5"
      >
        <span>Visit Partner</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
};
