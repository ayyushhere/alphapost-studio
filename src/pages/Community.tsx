import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Heart, Eye, Search, PlusCircle, TrendingUp, X } from 'lucide-react';
import { COMMUNITY_CATEGORIES, INITIAL_COMMUNITY_POSTS, COMMUNITY_STATS } from '../data/communityData';
import { CommunityPost } from '../types';
import { AdBanner } from '../components/AdBanner';

export const Community: React.FC = () => {
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'trending' | 'top' | 'liked'>('recent');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeThread, setActiveThread] = useState<CommunityPost | null>(null);
  const [replyText, setReplyText] = useState('');
  const [repliesMap, setRepliesMap] = useState<Record<string, { author: string; text: string; time: string }[]>>({});

  // New post form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('blogging');
  const [newExcerpt, setNewExcerpt] = useState('');

  const handleLike = (id: string) => {
    setLikedPosts((prev) => {
      const isLiked = !prev[id];
      setPosts((currentPosts) =>
        currentPosts.map((p) => (p.id === id ? { ...p, likesCount: p.likesCount + (isLiked ? 1 : -1) } : p))
      );
      return { ...prev, [id]: isLiked };
    });
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newExcerpt.trim()) return;

    const newPostItem: CommunityPost = {
      id: `post-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      excerpt: newExcerpt,
      author: {
        name: 'You (AlphaStudio Member)',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
        badge: 'Member',
        tier: 'α Alpha',
      },
      timestamp: 'Just now',
      repliesCount: 0,
      likesCount: 1,
      viewsCount: 12,
    };

    setPosts([newPostItem, ...posts]);
    setNewTitle('');
    setNewExcerpt('');
    setIsModalOpen(false);
  };

  const handleAddReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;

    const entry = { author: 'You (Member)', text: replyText.trim(), time: 'Just now' };
    setRepliesMap((prev) => ({
      ...prev,
      [activeThread.id]: [...(prev[activeThread.id] || []), entry],
    }));
    setPosts((prev) =>
      prev.map((p) => (p.id === activeThread.id ? { ...p, repliesCount: p.repliesCount + 1 } : p))
    );
    setReplyText('');
  };

  const filteredPosts = posts
    .filter((post) => {
      const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'liked') return b.likesCount - a.likesCount;
      if (sortBy === 'top') return b.viewsCount - a.viewsCount;
      if (sortBy === 'trending') return b.repliesCount - a.repliesCount;
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="nb-card-accent p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="font-mono text-xs font-extrabold uppercase px-2.5 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
            The Alpha Lounge
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FAFAFA]">
            Community Discussions &amp; Case Studies
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA]">
          {COMMUNITY_STATS.totalMembers > 0
            ? COMMUNITY_STATS.totalMembers.toLocaleString() + '+ creators'
            : 'Creators'}{' '}
            discussing Blogging, SEO, AdSense, Adsterra, Gemini API, and YouTube Shorts.
          </p>
        </div>

        <button onClick={() => setIsModalOpen(true)} className="nb-btn-yellow text-xs px-5 py-3 flex items-center gap-2 shrink-0">
          <PlusCircle className="w-4 h-4" />
          <span>New Thread</span>
        </button>
      </div>

      {/* Categories & Sort & Search */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {COMMUNITY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg border-2 text-xs font-mono font-bold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                  : 'bg-[#121218] border-[#2B2B36] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#FAFAFA]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 font-mono text-xs">
            {(['recent', 'trending', 'top', 'liked'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-3 py-1.5 rounded border-2 capitalize font-bold ${
                  sortBy === s
                    ? 'bg-[#181822] text-[#22D3EE] border-[#22D3EE]'
                    : 'bg-[#121218] text-[#A1A1AA] border-[#2B2B36]'
                }`}
              >
                {s === 'liked' ? 'Most liked' : s}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search forum..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="nb-input w-full pl-10 pr-4 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      {/* 3-Column Forum Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Rail */}
        <div className="lg:col-span-3 space-y-6">
          <div className="nb-card-static p-5">
            <h4 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#FFD21F] mb-4">
              Lounge Numbers
            </h4>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-2.5 rounded-lg bg-[#0D0D12] border border-[#2B2B36]">
                <span className="font-display text-lg font-extrabold text-[#FAFAFA] block">
                  Early Access
                </span>
                <span className="font-mono text-[10px] text-[#A1A1AA]">Members</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0D0D12] border border-[#2B2B36]">
                <span className="font-display text-lg font-extrabold text-[#FAFAFA] block">
                  {posts.length}
                </span>
                <span className="font-mono text-[10px] text-[#A1A1AA]">Posts</span>
              </div>
            </div>
          </div>

          <div className="nb-card-static p-5 space-y-3">
            <h4 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#22D3EE]">
              Setup Guides
            </h4>
            <ul className="space-y-2 text-xs font-bold text-[#D4D4D8]">
              <li><Link to="/gemini-setup" className="hover:text-[#FFD21F] flex justify-between"><span>Gemini API ($1 Limit)</span><span className="text-[#4ADE80]">Guide</span></Link></li>
              <li><Link to="/github-setup" className="hover:text-[#FFD21F] flex justify-between"><span>GitHub Actions Cron</span><span className="text-[#4ADE80]">Guide</span></Link></li>
              <li><Link to="/blogger-setup" className="hover:text-[#FFD21F] flex justify-between"><span>Blogger OAuth &amp; ID</span><span className="text-[#4ADE80]">Guide</span></Link></li>
              <li><Link to="/pinterest-setup" className="hover:text-[#FFD21F] flex justify-between"><span>Pinterest Business</span><span className="text-[#4ADE80]">Guide</span></Link></li>
            </ul>
          </div>

          <AdBanner format="rectangle" slotName="Community Left Ad" />
        </div>

        {/* Center Feed */}
        <div className="lg:col-span-6 space-y-4">
          {filteredPosts.map((post) => (
            <div key={post.id} className={`nb-card p-5 sm:p-6 ${post.isPinned ? 'border-[#FFD21F]' : ''}`}>
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-md border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-sm text-[#09090B] shrink-0"
                    style={{ backgroundColor: post.author.accentColor || '#FFD21F' }}
                  >
                    {post.author.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#FAFAFA]">{post.author.name}</span>
                      {post.author.badge && (
                        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                          {post.author.badge}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-[#71717A]">{post.timestamp}</span>
                  </div>
                </div>

                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#181822] text-[#A1A1AA] border border-[#2B2B36]">
                  {post.category}
                </span>
              </div>

              <h3 className="font-display text-base font-extrabold text-[#FAFAFA] mb-2 leading-snug">
                {post.title}
              </h3>
              <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">{post.excerpt}</p>

              <div className="pt-3 border-t-2 border-[#2B2B36] flex items-center justify-between font-mono text-xs text-[#A1A1AA]">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1.5 hover:text-[#FF5E3A] ${
                      likedPosts[post.id] ? 'text-[#FF5E3A] font-bold' : ''
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${likedPosts[post.id] ? 'fill-[#FF5E3A]' : ''}`} />
                    <span>{post.likesCount}</span>
                  </button>

                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.repliesCount} replies</span>
                  </span>

                  <span className="hidden sm:flex items-center gap-1.5">
                    <Eye className="w-4 h-4" />
                    <span>{post.viewsCount}</span>
                  </span>
                </div>

                <button
                  onClick={() => setActiveThread(post)}
                  className="px-3 py-1 rounded bg-[#181822] border border-[#FAFAFA] text-[#FAFAFA] font-bold text-[11px] hover:bg-[#FFD21F] hover:text-[#09090B] transition-colors"
                >
                  Open Thread →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right Rail */}
        <div className="lg:col-span-3 space-y-6">
          <div className="nb-card-static p-5 space-y-3">
            <h4 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#FF5E3A] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" /> Trending Playbooks
            </h4>
            <ul className="space-y-2 text-xs font-bold text-[#D4D4D8]">
              <li className="p-2.5 rounded bg-[#0D0D12] border border-[#2B2B36]">
                #1 Gemini 1,500 RPD + $1 cap setup
              </li>
              <li className="p-2.5 rounded bg-[#0D0D12] border border-[#2B2B36]">
                #2 Alpha Blogging 10-photo batching
              </li>
              <li className="p-2.5 rounded bg-[#0D0D12] border border-[#2B2B36]">
                #3 18-Check AEO score over 90/100
              </li>
              <li className="p-2.5 rounded bg-[#0D0D12] border border-[#2B2B36]">
                #4 Bluesky AT Protocol link cards
              </li>
            </ul>
          </div>

          <AdBanner format="native" slotName="Community Native Ad" />
        </div>
      </div>

      {/* Create Post Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="nb-card-accent max-w-lg w-full p-6 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-[#A1A1AA] hover:text-[#FAFAFA]">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-xl font-extrabold text-[#FAFAFA] mb-1">Start a Discussion</h3>
            <p className="text-xs text-[#A1A1AA] mb-4">Ask questions or share automation wins with creators.</p>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#FAFAFA] block mb-1">Category</label>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="nb-input w-full p-2.5 text-xs font-bold">
                  <option value="blogging">Blogging</option>
                  <option value="seo">SEO &amp; AEO</option>
                  <option value="adsense">AdSense &amp; Ads</option>
                  <option value="affiliate">Affiliate Marketing</option>
                  <option value="traffic">Traffic &amp; Growth</option>
                  <option value="ai">AI &amp; Tools</option>
                </select>
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#FAFAFA] block mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="How I connected Blogger v3 & GitHub crons..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="nb-input w-full p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#FAFAFA] block mb-1">Post Content</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share steps, metrics, or troubleshooting details..."
                  value={newExcerpt}
                  onChange={(e) => setNewExcerpt(e.target.value)}
                  className="nb-input w-full p-2.5 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="nb-btn-dark text-xs px-4 py-2">
                  Cancel
                </button>
                <button type="submit" className="nb-btn-yellow text-xs px-5 py-2">
                  Publish Thread
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Thread Reader & Reply Modal */}
      {activeThread && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="nb-card-accent max-w-2xl w-full p-6 relative max-h-[85vh] flex flex-col justify-between space-y-4">
            <button onClick={() => setActiveThread(null)} className="absolute top-4 right-4 text-[#A1A1AA] hover:text-[#FAFAFA]">
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-3 overflow-y-auto pr-2">
              <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                {activeThread.category}
              </span>
              <h3 className="font-display text-xl font-extrabold text-[#FAFAFA]">{activeThread.title}</h3>
              <p className="text-xs font-mono text-[#A1A1AA]">
                Posted by {activeThread.author.name} · {activeThread.timestamp}
              </p>
              <div className="p-4 rounded-lg bg-[#0D0D12] border border-[#2B2B36] text-xs sm:text-sm text-[#D4D4D8] leading-relaxed">
                {activeThread.excerpt}
              </div>

              <div className="space-y-2 pt-2">
                <h4 className="font-mono text-xs font-bold text-[#FAFAFA] uppercase">
                  Replies ({(repliesMap[activeThread.id] || []).length})
                </h4>
                {(repliesMap[activeThread.id] || []).map((rep, i) => (
                  <div key={i} className="p-3 rounded-lg bg-[#181822] border border-[#2B2B36] text-xs space-y-1">
                    <div className="font-bold text-[#FFD21F]">{rep.author} · <span className="text-[#71717A] font-mono">{rep.time}</span></div>
                    <p className="text-[#FAFAFA]">{rep.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddReply} className="pt-3 border-t-2 border-[#2B2B36] flex gap-2">
              <input
                type="text"
                placeholder="Write a helpful reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="nb-input flex-1 px-3 py-2 text-xs"
              />
              <button type="submit" className="nb-btn-yellow text-xs px-4 py-2 shrink-0">
                Reply
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
