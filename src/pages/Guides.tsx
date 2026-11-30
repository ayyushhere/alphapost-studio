import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Mail, ShieldCheck } from 'lucide-react';
import { FAQAccordion } from '../components/FAQAccordion';
import { AdBanner } from '../components/AdBanner';

export const Guides: React.FC = () => {
  const { pathname } = useLocation();

  if (pathname === '/gemini-setup') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3">
          <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#FFD21F] text-[#09090B]">
            Gemini BYOK Guide
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
            Google Gemini API Setup ($1 Safety Cap)
          </h1>
          <p className="text-sm sm:text-base text-[#A1A1AA]">
            Claim 1,500 free AI requests per day (≈ 500 blog posts/day) and lock a $1 Google Cloud budget cap so you never pay surprise bills.
          </p>
        </div>

        <AdBanner format="leaderboard" slotName="Gemini Guide Top Slot" />

        <div className="nb-card-static p-6 sm:p-10 space-y-6 text-sm text-[#D4D4D8] leading-relaxed">
          <h2 className="font-display text-xl font-extrabold text-[#FAFAFA]">
            Step 1: Generate Your Free API Key
          </h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Visit{' '}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[#FFD21F] font-bold underline"
              >
                Google AI Studio (aistudio.google.com/app/apikey)
              </a>{' '}
              and sign in with Google.
            </li>
            <li>Click <strong>Create API key</strong> and copy your key (<code>AIzaSy...</code>).</li>
            <li>
              Optional safety lock: Restrict the key inside Google Cloud Console strictly to{' '}
              <code>Generative Language API</code>.
            </li>
            <li>
              Paste it into{' '}
              <Link to="/dashboard/accounts" className="text-[#22D3EE] font-bold underline">
                AlphaStudio Studio → Accounts
              </Link>
              .
            </li>
          </ol>

          <h2 className="font-display text-xl font-extrabold text-[#FAFAFA] pt-2">
            Step 2: Set a $1 Spending Budget Alert
          </h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Open{' '}
              <a
                href="https://console.cloud.google.com/billing"
                target="_blank"
                rel="noreferrer"
                className="text-[#FFD21F] font-bold underline"
              >
                Google Cloud Billing Budgets
              </a>
              .
            </li>
            <li>Create a budget alert set to <strong>$1.00 USD</strong> with 50%, 90%, and 100% alerts.</li>
          </ol>

          <div className="p-4 rounded-lg bg-[#0D0D12] border-2 border-[#4ADE80] font-mono text-xs text-[#4ADE80]">
            ✓ Free Tier Limit: 15 RPM · 1,500 RPD on Gemini 1.5 Flash = $0.00 actual spend.
          </div>
        </div>
      </div>
    );
  }

  if (pathname === '/github-setup') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3">
          <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#22D3EE] text-[#09090B]">
            24/7 Crons · $0 Hosting
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
            GitHub Actions Free Cron (`alphapost-cron`)
          </h1>
          <p className="text-sm sm:text-base text-[#A1A1AA]">
            Use GitHub's 2,000 free monthly Linux runner minutes to execute 1,000–2,000 automated posts per month completely server-free.
          </p>
        </div>

        <div className="nb-card-static p-6 sm:p-10 space-y-5 text-sm text-[#D4D4D8] leading-relaxed">
          <p>
            Running a lightweight Node.js article cycle takes ~25 seconds. Even posting 3 articles daily consumes less than 45 minutes out of your 2,000 free monthly runner minutes!
          </p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Create a private GitHub repository (e.g. <code>alphapost-cron</code>).</li>
            <li>
              Add encrypted repository secrets under{' '}
              <strong>Settings → Secrets and variables → Actions</strong>: <code>GEMINI_API_KEY</code>,{' '}
              <code>BLOGGER_BLOG_ID</code>, <code>BLOGGER_ACCESS_TOKEN</code>.
            </li>
            <li>
              Export <code>.github/workflows/auto-publish.yml</code> right from our{' '}
              <Link to="/dashboard/cron" className="text-[#FFD21F] font-bold underline">
                24/7 Cron Scheduler
              </Link>
              .
            </li>
          </ol>
        </div>
      </div>
    );
  }

  if (pathname === '/blogger-setup') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3">
          <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#FF5E3A] text-[#09090B]">
            Blogger API v3
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
            6-Step Blogger API v3 &amp; OAuth Guide
          </h1>
        </div>

        <div className="nb-card-static p-6 sm:p-10 space-y-5 text-sm text-[#D4D4D8] leading-relaxed">
          <ol className="list-decimal pl-5 space-y-2.5">
            <li>
              Find your <strong>Blog ID</strong> in the URL on blogger.com:{' '}
              <code>blogger.com/blog/posts/1234567890123456789</code>.
            </li>
            <li>
              Enable <strong>Blogger API v3</strong> inside Google Cloud Console &amp; create a restricted API key + OAuth Client ID (adding your email as a Test User).
            </li>
            <li>
              Set your Google Cloud Billing alert to $1 for zero surprise charges.
            </li>
            <li>
              Paste credentials directly inside{' '}
              <Link to="/dashboard/blogger" className="text-[#FFD21F] font-bold underline">
                Blogger Auto-Post Studio
              </Link>{' '}
              and run Test Connection.
            </li>
          </ol>
        </div>
      </div>
    );
  }

  if (pathname === '/pinterest-setup') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3">
          <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#E11D48] text-[#FAFAFA]">
            Pinterest API v5
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
            3-Step Pinterest Automation Setup
          </h1>
        </div>

        <div className="nb-card-static p-6 sm:p-10 space-y-4 text-sm text-[#D4D4D8] leading-relaxed">
          <ol className="list-decimal pl-5 space-y-2.5">
            <li>Switch your Pinterest account to a free <strong>Pinterest Business</strong> account.</li>
            <li>Create at least one clean niche board for 1000x1500 tall pins.</li>
            <li>
              Use our{' '}
              <Link to="/dashboard/pinterest" className="text-[#FFD21F] font-bold underline">
                Pinterest Studio
              </Link>{' '}
              and{' '}
              <Link to="/dashboard/pin-blogger" className="text-[#22D3EE] font-bold underline">
                Pin Blogger
              </Link>{' '}
              to render 2:3 PNG pins &amp; auto-publish blog bundles.
            </li>
          </ol>
        </div>
      </div>
    );
  }

  if (pathname === '/how-it-works' || pathname === '/seo-content-writing-free') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3">
          <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#4ADE80] text-[#09090B]">
            How AlphaStudio Works
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
            Humanized AI + Sovereign Zero-Cost Pipeline
          </h1>
          <p className="text-sm sm:text-base text-[#A1A1AA]">
            How AlphaStudio connects Blogger, WordPress, Gemini AI, and GitHub Actions while stripping robotic AI phrases.
          </p>
        </div>

        <div className="nb-card-static p-6 sm:p-10 space-y-5 text-sm text-[#D4D4D8] leading-relaxed">
          <h2 className="font-display text-xl font-extrabold text-[#FAFAFA]">
            Humanized Writing Rules Built Into Every Generator
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Uses simple, conversational vocabulary instead of corporate bloat.</li>
            <li>Strictly eliminates em-dashes and banned AI tells (&quot;delve&quot;, &quot;leverage&quot;, &quot;testament to&quot;, &quot;in conclusion&quot;).</li>
            <li>Mixes short 4–6 word punchy sentences with detailed explanations for organic readability.</li>
            <li>Automatically embeds 2 internal backlinks, structured FAQs, and 40–60 word direct lead answers for AEO.</li>
          </ul>
          <div className="pt-2">
            <Link to="/dashboard/blogger" className="nb-btn-yellow inline-block text-xs px-5 py-2.5">
              Try Humanized Blog Writer →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (pathname === '/security') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#4ADE80] text-[#09090B]">
          <ShieldCheck className="w-4 h-4" /> AES-256 Sovereign Security
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
          Security &amp; Encryption Architecture
        </h1>
        <div className="nb-card-static p-6 sm:p-10 space-y-4 text-sm text-[#D4D4D8] leading-relaxed">
          <p>
            Every key you configure in AlphaStudio stays encrypted locally inside your browser storage or your private GitHub repository secrets.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>AES-256 Local Vault:</strong> Gemini keys, Blogger tokens, WordPress App Passwords, and Telegram/Bluesky secrets remain yours.</li>
            <li><strong>100% On-Device Video Processing:</strong> Video cropping, TTS WAV generation, and Canvas rendering happen locally inside WebAssembly / Canvas APIs with 0 server storage.</li>
            <li><strong>HTTPS / TLS 1.3 Everywhere:</strong> Direct API requests transmit straight from your session to official Google, WordPress, Meta, or Bluesky endpoints.</li>
          </ul>
        </div>
      </div>
    );
  }

  if (pathname === '/about') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#FFD21F] text-[#09090B]">
          Mission
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
          Why AlphaStudio Is Free Forever
        </h1>
        <div className="nb-card-static p-6 sm:p-10 space-y-4 text-sm text-[#D4D4D8] leading-relaxed">
          <p>
            SaaS schedulers charge \$49–\$149/month simply to wrap your own API requests and charge markup for cloud video rendering.
          </p>
          <p>
            AlphaStudio removes every marginal server cost: AI runs on your free Gemini API quota, crons run on your free GitHub Actions minutes, and video rendering runs locally on your CPU/GPU. That lets all 28 tools stay 100% free with zero subscriptions.
          </p>
        </div>
      </div>
    );
  }

  if (pathname === '/contact') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">Contact AlphaStudio</h1>
        <div className="nb-card-static p-8 space-y-4">
          <p className="text-sm text-[#A1A1AA]">
            Questions, community support, or setup troubleshooting:
          </p>
          <p className="text-sm font-mono font-bold text-[#FFD21F] flex items-center gap-2">
            <Mail className="w-5 h-5" />
            <span>contactalphapost@gmail.com</span>
          </p>
          <Link to="/community" className="nb-btn-dark inline-block text-xs px-4 py-2">
            Ask inside The Alpha Lounge →
          </Link>
        </div>
      </div>
    );
  }

  if (pathname === '/terms' || pathname === '/privacy') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
          {pathname === '/terms' ? 'Terms of Use' : 'Privacy Policy'}
        </h1>
        <div className="nb-card-static p-6 sm:p-10 space-y-4 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
          <p>
            Updated 2026. AlphaStudio provides browser-based automation workflows connecting user-owned API keys and platform credentials directly to Google Gemini, Blogger, WordPress, Meta, Telegram, X, TikTok, and Bluesky APIs in accordance with their official developer policies.
          </p>
          <p>
            We never sell, rent, or expose user credentials or generated content. Videos and voice files rendered in your browser remain strictly on your device.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-2">
        <span className="font-mono text-xs font-extrabold uppercase text-[#FFD21F]">FAQ</span>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA]">
          Questions People Ask
        </h1>
      </div>
      <FAQAccordion />
    </div>
  );
};
