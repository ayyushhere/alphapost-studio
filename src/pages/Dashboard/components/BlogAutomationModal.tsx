import React, { useState } from 'react';
import { X, Zap, Link2, Info, Sparkles, Clock } from 'lucide-react';
import { SavedBloggerSite, BloggerAutomationRule, loadCredentials, saveCredentials } from '../../../services/storageService';

const FIFTY_TOPICS = [
  'True stories', 'Artificial intelligence tools', 'Personal finance & saving', 'Blogging & SEO growth',
  'Home workouts & gym', 'Quick weeknight recipes', 'Parenting & family life', 'Remote work & productivity',
  'Budget travel guides', 'Tech gadget reviews', 'Online side hustles', 'Cybersecurity & privacy',
  'Small business marketing', 'Mental focus & habits', 'Healthy nutrition snacks', 'Photography composition',
  'Minimalist home design', 'DIY home repairs', 'Beginner coding tutorials', 'Renewable energy tech',
  'History deep dives', 'Space exploration news', 'Wildlife & nature facts', 'Sustainable living tips',
  'Pet care & training', 'Gardening in small spaces', 'Electric vehicles & EV charging', 'Car maintenance 101',
  'Study hacks & memory', 'Book summaries & takeaways', 'Coffee brewing techniques', 'Skincare routines',
  'Men & women capsule style', 'Real estate basics', 'Retirement planning', 'E-commerce dropshipping',
  'Podcasting & audio gear', 'Video editing workflows', 'YouTube growth strategies', 'Pinterest traffic tips',
  'Career & interview prep', 'Freelancing client tips', 'Sleep optimization', 'Stress relief methods',
  'Time management systems', 'Weekend crafts & art', 'Interior lighting design', 'Smartphone camera tricks',
  'Cloud tools & automation', 'Micro-SaaS building',
];

interface BlogAutomationModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedSites: SavedBloggerSite[];
  initialBlogId: string;
  onSaveRule: (rule: BloggerAutomationRule, runImmediately: boolean) => void;
}

export const BlogAutomationModal: React.FC<BlogAutomationModalProps> = ({
  isOpen,
  onClose,
  savedSites,
  initialBlogId,
  onSaveRule,
}) => {
  const creds = loadCredentials();
  const [name, setName] = useState('');
  const [selectedBlogId, setSelectedBlogId] = useState(initialBlogId || savedSites[0]?.blogId || '');
  const [writeMode, setWriteMode] = useState<'category' | 'prompt'>('category');
  const [category, setCategory] = useState('True stories');
  const [customPrompt, setCustomPrompt] = useState('');
  const [lengthRange, setLengthRange] = useState('1200 to 1500 words');
  const [writingStyle, setWritingStyle] = useState('Helpful article');
  const [internalLinksCount, setInternalLinksCount] = useState(2);
  const [externalLinksCount, setExternalLinksCount] = useState(2);
  const [postsPerDay, setPostsPerDay] = useState(2);
  const [makeTitlePicture, setMakeTitlePicture] = useState(true);
  const [shareBluesky, setShareBluesky] = useState(true);
  const [bskyHandleInput, setBskyHandleInput] = useState(creds.bluesky.handle || '');
  const [bskyPassInput, setBskyPassInput] = useState(creds.bluesky.appPassword || '');
  const [shareTelegram, setShareTelegram] = useState(false);

  if (!isOpen) return null;

  const targetSite = savedSites.find((s) => s.blogId === selectedBlogId) || savedSites[0];
  const everyHours = Math.max(1, Math.round(24 / postsPerDay));

  const handleSubmit = (runImmediately: boolean) => {
    const c = loadCredentials();
    if (bskyHandleInput.trim()) {
      c.bluesky = { handle: bskyHandleInput.trim(), appPassword: bskyPassInput.trim() };
      saveCredentials(c);
    }

    const rule: BloggerAutomationRule = {
      id: `auto-${Date.now()}`,
      name: name.trim() || `${targetSite?.name || 'Blogger'} (${writeMode === 'category' ? category : 'Custom'})`,
      blogId: targetSite?.blogId || selectedBlogId,
      blogName: targetSite?.name || 'Connected Blog',
      blogUrl: targetSite?.url || '',
      writeMode,
      category,
      customPrompt,
      lengthRange,
      writingStyle,
      internalLinksCount,
      externalLinksCount,
      postsPerDay,
      makeTitlePicture,
      shareBluesky: Boolean(shareBluesky && bskyHandleInput.trim()),
      shareTelegram,
      active: true,
      articlesPublished: 0,
      createdAt: new Date().toISOString(),
    };

    onSaveRule(rule, runImmediately);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-[#121218] border-2 border-[#FAFAFA] rounded-xl shadow-[8px_8px_0px_#FFD21F] max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-6 py-4 bg-[#181822] border-b-2 border-[#2B2B36] flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#FAFAFA]">
              Set up your blog automation
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Pick a category or write your own prompt. AlphaPost writes the whole article, puts it on your blog and shares it.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md bg-[#0D0D12] border-2 border-[#2B2B36] hover:border-[#FFD21F] flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable 7 Steps */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* 1. Name it */}
          <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#2B2B36] space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#FFD21F] border border-[#FAFAFA] text-[#09090B] font-mono font-extrabold text-xs flex items-center justify-center">
                1
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">1. Name it</h3>
                <p className="text-[11px] text-[#71717A]">Only you see this name</p>
              </div>
            </div>
            <input
              type="text"
              placeholder="e.g. Daily Tech Stories or Monir Uddin"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="nb-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold"
            />
          </div>

          {/* 2. Which blog */}
          <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#2B2B36] space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#FF5E3A] border border-[#FAFAFA] text-[#09090B] font-mono font-extrabold text-xs flex items-center justify-center">
                B
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">2. Which blog</h3>
                <p className="text-[11px] text-[#71717A]">Articles go on this blog</p>
              </div>
            </div>
            <select
              value={selectedBlogId}
              onChange={(e) => setSelectedBlogId(e.target.value)}
              className="nb-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold"
            >
              {savedSites.map((s) => (
                <option key={s.blogId} value={s.blogId}>
                  {s.name} ({s.url.replace(/^https?:\/\//, '')})
                </option>
              ))}
            </select>
          </div>

          {/* 3. What to write */}
          <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#2B2B36] space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#4ADE80] border border-[#FAFAFA] text-[#09090B] font-mono font-extrabold text-xs flex items-center justify-center">
                3
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">3. What to write</h3>
                <p className="text-[11px] text-[#71717A]">A ready category, or your own prompt</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setWriteMode('category')}
                className={`p-3.5 rounded-lg border-2 text-left transition-all ${
                  writeMode === 'category'
                    ? 'bg-[#181822] border-[#FFD21F] shadow-[3px_3px_0px_#FFD21F]'
                    : 'bg-[#121218] border-[#2B2B36] text-[#A1A1AA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-display text-xs font-extrabold text-[#FAFAFA]">Pick a category</span>
                  <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                    50+ TOPICS
                  </span>
                </div>
                <p className="text-[11px] text-[#A1A1AA] leading-snug">
                  Stories, gym, recipes, money, tech, parenting and many more. A new subject every time.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setWriteMode('prompt')}
                className={`p-3.5 rounded-lg border-2 text-left transition-all ${
                  writeMode === 'prompt'
                    ? 'bg-[#181822] border-[#FFD21F] shadow-[3px_3px_0px_#FFD21F]'
                    : 'bg-[#121218] border-[#2B2B36] text-[#A1A1AA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-display text-xs font-extrabold text-[#FAFAFA]">My own prompt</span>
                  <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#22D3EE] text-[#09090B]">
                    YOU DECIDE
                  </span>
                </div>
                <p className="text-[11px] text-[#A1A1AA] leading-snug">
                  Tell the AI exactly what to write. It follows your prompt and nothing else.
                </p>
              </button>
            </div>

            {writeMode === 'category' ? (
              <div className="space-y-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="nb-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold"
                >
                  {FIFTY_TOPICS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <div className="p-2.5 rounded-md bg-[#4ADE80]/10 border border-[#4ADE80]/40 font-mono text-[11px] text-[#4ADE80] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>Each run picks a different subject in this category, so no two articles repeat.</span>
                </div>
              </div>
            ) : (
              <textarea
                rows={3}
                placeholder="Write custom prompt instructions for Gemini..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="nb-input w-full p-3 text-xs"
              />
            )}
          </div>

          {/* 4. The article */}
          <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#2B2B36] space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#60A5FA] border border-[#FAFAFA] text-[#09090B] font-mono font-extrabold text-xs flex items-center justify-center">
                4
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">4. The article</h3>
                <p className="text-[11px] text-[#71717A]">Length, style and links</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">How long</label>
                <select value={lengthRange} onChange={(e) => setLengthRange(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-bold">
                  <option value="800 to 1000 words">800 to 1000 words</option>
                  <option value="1200 to 1500 words">1200 to 1500 words</option>
                  <option value="1800 to 2500 words">1800 to 2500 words</option>
                </select>
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">What kind of writing</label>
                <select value={writingStyle} onChange={(e) => setWritingStyle(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-bold">
                  <option value="Helpful article">Helpful article</option>
                  <option value="Step-by-step tutorial">Step-by-step tutorial</option>
                  <option value="Listicle breakdown">Listicle breakdown</option>
                  <option value="Case study story">Case study story</option>
                  <option value="Honest product review">Honest product review</option>
                </select>
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Links to your own posts</label>
                <select value={internalLinksCount} onChange={(e) => setInternalLinksCount(Number(e.target.value))} className="nb-input w-full px-3 py-2 text-xs font-bold">
                  <option value={0}>0 links</option>
                  <option value={1}>1 link</option>
                  <option value={2}>2 links</option>
                  <option value={3}>3 links</option>
                </select>
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Links to real outside pages</label>
                <select value={externalLinksCount} onChange={(e) => setExternalLinksCount(Number(e.target.value))} className="nb-input w-full px-3 py-2 text-xs font-bold">
                  <option value={0}>0 links</option>
                  <option value={1}>1 link</option>
                  <option value={2}>2 links</option>
                </select>
              </div>
            </div>

            <div className="p-2.5 rounded-md bg-[#4ADE80]/10 border border-[#4ADE80]/40 font-mono text-[11px] text-[#4ADE80] flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>Outside links only go to verified authoritative sources, never made-up addresses.</span>
            </div>
          </div>

          {/* 5. How many a day */}
          <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#2B2B36] space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#EC4899] border border-[#FAFAFA] text-[#FAFAFA] font-mono font-extrabold text-xs flex items-center justify-center">
                5
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">5. How many a day</h3>
                <p className="text-[11px] text-[#71717A]">Up to 8</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={postsPerDay}
                onChange={(e) => setPostsPerDay(Number(e.target.value))}
                className="flex-1 accent-[#FFD21F]"
              />
              <div className="w-11 h-11 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] shadow-[2px_2px_0px_#FAFAFA] flex items-center justify-center font-display text-xl font-extrabold text-[#09090B]">
                {postsPerDay}
              </div>
            </div>

            <div className="p-2.5 rounded-md bg-[#181822] border border-[#2B2B36] font-mono text-[11px] text-[#22D3EE] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{postsPerDay} {postsPerDay === 1 ? 'article' : 'articles'} a day, about one every {everyHours} hours, day and night.</span>
            </div>

            <div className="p-2.5 rounded-md bg-[#4ADE80]/10 border border-[#4ADE80]/40 text-[11px] text-[#D4D4D8] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
              <span>
                Google takes about 10 posts a day from one Google account, and every blog on that account shares that limit. More blogs on the same account does not mean more posts.
              </span>
            </div>
          </div>

          {/* 6. Pictures */}
          <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#2B2B36] space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#FB923C] border border-[#FAFAFA] text-[#09090B] font-mono font-extrabold text-xs flex items-center justify-center">
                6
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">6. Pictures</h3>
                <p className="text-[11px] text-[#71717A]">Every article gets its own look</p>
              </div>
            </div>

            <label className="flex items-start gap-3 p-3 rounded-lg bg-[#121218] border border-[#2B2B36] cursor-pointer">
              <input
                type="checkbox"
                checked={makeTitlePicture}
                onChange={(e) => setMakeTitlePicture(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#FFD21F]"
              />
              <div>
                <span className="font-display text-xs font-extrabold text-[#FAFAFA] block">
                  Make a title picture for every article
                </span>
                <span className="text-[11px] text-[#A1A1AA]">
                  A bold title picture on top and a tall one for Pinterest.
                </span>
              </div>
            </label>
          </div>

          {/* 7. Share on social (Bluesky!) */}
          <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#3B82F6] space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#3B82F6] border border-[#FAFAFA] text-[#FAFAFA] font-mono font-extrabold text-xs flex items-center justify-center">
                7
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">7. Share on social</h3>
                <p className="text-[11px] text-[#A1A1AA]">
                  Bluesky gets the picture, a hook written for that article and the blog link
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#181822] border-2 border-[#3B82F6] space-y-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-mono text-xs font-extrabold text-[#FAFAFA] flex items-center gap-2">
                  🦋 {bskyHandleInput ? `@${bskyHandleInput.replace(/^@/, '')}` : 'Connect Bluesky Account'}
                </span>
                <input
                  type="checkbox"
                  checked={shareBluesky}
                  onChange={(e) => setShareBluesky(e.target.checked)}
                  className="w-4 h-4 accent-[#22D3EE]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="handle.bsky.social"
                  value={bskyHandleInput}
                  onChange={(e) => setBskyHandleInput(e.target.value)}
                  className="nb-input px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  type="password"
                  placeholder="Bluesky App Password"
                  value={bskyPassInput}
                  onChange={(e) => setBskyPassInput(e.target.value)}
                  className="nb-input px-2.5 py-1.5 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sticky Action Footer */}
        <div className="px-6 py-4 bg-[#181822] border-t-2 border-[#2B2B36] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            className="nb-btn-dark text-xs px-4 py-2.5"
          >
            Save Schedule Only
          </button>

          <button
            type="button"
            onClick={() => handleSubmit(true)}
            className="nb-btn-yellow text-xs sm:text-sm px-6 py-3 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Automation &amp; Run #1 Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
