import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: 'Is AlphaStudio really free?',
    answer:
      'Yes. Every one of the 28 tools and the community are free to use with no credit card and no trial timer. AI requests run directly on your own free Google Gemini API key (1,500 requests/day), cron jobs run via your free GitHub Actions account (2,000 mins/month), and videos render directly on your device.'
  },
  {
    question: 'What can AlphaStudio do?',
    answer:
      'Auto post to 9 social networks (Facebook, Instagram, X, Telegram, TikTok, Pinterest, Bluesky, YouTube, Dailymotion), auto-publish SEO & picture-to-article posts to Blogger and WordPress, generate watermark-free AI shorts/voices/translations/carousels locally, run keyword research, and audit 18 AEO checks.'
  },
  {
    question: 'Can AlphaStudio write blog articles from my pictures?',
    answer:
      'Yes. Alpha Blogging lets you upload up to 10 pictures per order. Gemini Vision inspects each photo and writes a structured SEO blog article for WordPress or Blogger plus a matching 1000x1500 tall Pinterest Pin and Facebook post.'
  },
  {
    question: 'Does AlphaStudio work with WordPress?',
    answer:
      'Yes. WordPress Automation connects natively via WordPress Application Passwords with zero third-party plugins needed. You can pick up to 3 categories per post, attach featured images, or embed curated video stories.'
  },
  {
    question: 'Do I need one account for everything?',
    answer:
      'Yes. One free account unlocks all 28 creator studio tools, The Alpha Lounge community, and the mobile ecosystem. Public utilities like the 18-Check AEO Checker and Keyword Research also run without login.'
  },
  {
    question: 'Where do my videos go?',
    answer:
      'Nowhere on external servers. AI Video Maker, Shorts Maker, Video Translator, Voice Maker, Video Editor, and Bee TikTok process video/audio locally right on your device, with zero watermarks.'
  },
  {
    question: 'Is my data and API key safe?',
    answer:
      'All API keys and OAuth tokens are encrypted locally with AES-256 and never sold or leaked. For extra peace of mind, follow our Gemini setup guide to place a $1 Google Cloud Billing alert cap on your project.'
  },
  {
    question: 'Is there a mobile app?',
    answer:
      'Yes. A free Android companion app is available on Google Play, and every web tool is responsive across mobile and desktop browsers.'
  }
];

export const FAQAccordion: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-3">
      {FAQS.map((faq, idx) => {
        const isOpen = openIndex === idx;

        return (
          <div
            key={idx}
            className={`bg-[#121218] border-2 rounded-xl transition-all ${
              isOpen ? 'border-[#FFD21F] shadow-[4px_4px_0px_#FFD21F]' : 'border-[#2B2B36] shadow-[3px_3px_0px_#000000]'
            }`}
          >
            <button
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full text-left px-5 sm:px-6 py-4 flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#FAFAFA] hover:text-[#FFD21F] transition-colors"
            >
              <span>{faq.question}</span>
              <div
                className={`w-7 h-7 rounded-md border-2 flex items-center justify-center shrink-0 transition-transform duration-150 ${
                  isOpen
                    ? 'rotate-180 bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                    : 'bg-[#181822] text-[#A1A1AA] border-[#2B2B36]'
                }`}
              >
                <ChevronDown className="w-4 h-4" />
              </div>
            </button>

            {isOpen && (
              <div className="px-5 sm:px-6 pb-5 pt-2 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed border-t-2 border-[#2B2B36]">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
