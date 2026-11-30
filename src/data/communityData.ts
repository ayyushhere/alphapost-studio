import { CommunityPost } from '../types';

export const COMMUNITY_STATS = {
  totalMembers: 19700,
  totalPosts: 1110,
  totalComments: 857,
  totalLikes: 681,
  countries: 156,
};

export const COMMUNITY_CATEGORIES = [
  { id: 'all', name: 'All posts', icon: '🌐', count: 1110 },
  { id: 'blogging', name: 'Blogging', icon: '📝', count: 250 },
  { id: 'seo', name: 'SEO & AEO', icon: '🔍', count: 49 },
  { id: 'adsense', name: 'AdSense & Ads', icon: '💰', count: 38 },
  { id: 'affiliate', name: 'Affiliate Marketing', icon: '🤝', count: 44 },
  { id: 'traffic', name: 'Traffic & Growth', icon: '📈', count: 65 },
  { id: 'ai', name: 'AI & Tools', icon: '🤖', count: 96 },
  { id: 'earning', name: 'Online Earning', icon: '💵', count: 55 },
  { id: 'youtube', name: 'YouTube & Video', icon: '🎬', count: 48 },
  { id: 'questions', name: 'Questions & Help', icon: '❓', count: 275 },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    title: 'How I scaled a Blogger site to $1,400/mo using GitHub Actions and my free Gemini key',
    author: {
      name: 'Naveed Shah',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      badge: 'Founder',
      tier: 'α Alpha'
    },
    category: 'blogging',
    excerpt: 'Sharing my exact setup: 3 posts daily scheduled with GitHub Actions crons (alphapost-cron). Server cost is $0. Always set a $1 Cloud Billing budget alert in Google Cloud so you never risk charges while using 1,500 free RPD...',
    timestamp: '2 hours ago',
    repliesCount: 48,
    likesCount: 132,
    viewsCount: 2450,
    isPinned: true
  },
  {
    id: 'post-2',
    title: 'Alpha Blogging + Pinterest funnel doubled my outbound blog clicks this week',
    author: {
      name: 'Hamza Khan',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
      badge: 'Pro Publisher',
      tier: 'B Bronze'
    },
    category: 'traffic',
    excerpt: 'Instead of writing blindly, upload 5 photos into Alpha Blogging — it generates the full SEO article with 2 internal backlinks, builds a tall 1000x1500 Pinterest pin, and drops the link in Facebook first comment automatically.',
    timestamp: '5 hours ago',
    repliesCount: 29,
    likesCount: 94,
    viewsCount: 1840,
    isPinned: true
  },
  {
    id: 'post-3',
    title: '18-Check AEO Guide: How to get cited by Perplexity and ChatGPT Search in 2026',
    author: {
      name: 'Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
      badge: 'SEO Lead'
    },
    category: 'seo',
    excerpt: 'Ran the free 18-Check AEO Checker on my site and noticed GPTBot & PerplexityBot were missing llms.txt + FAQPage JSON-LD. Added the fixes generated in one click and scored 94/100.',
    timestamp: '1 day ago',
    repliesCount: 36,
    likesCount: 112,
    viewsCount: 3120
  },
  {
    id: 'post-4',
    title: 'Faceless Shorts without cloud watermarks: 100+ local renders straight to YouTube & TikTok',
    author: {
      name: 'Tariq Mehmood',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
      badge: 'Video Creator'
    },
    category: 'youtube',
    excerpt: 'Because Scripts Maker hands straight into Voice Maker and the local Video Editor, zero files ever hit external servers and exports have zero watermarks. Channel crossed 14k subs in 3 weeks.',
    timestamp: '2 days ago',
    repliesCount: 22,
    likesCount: 78,
    viewsCount: 1560
  },
  {
    id: 'post-5',
    title: 'My system rules to strip AI clichés ("delve", em-dashes, summary fluff) from Gemini articles',
    author: {
      name: 'David Miller',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces',
      badge: 'Editor'
    },
    category: 'ai',
    excerpt: 'Stop having posts sound robotic. Force simple words, ban em-dashes and "delve / pivotal / in conclusion", and vary sentence length between snappy 5-word openers and clear factual takeaways.',
    timestamp: '3 days ago',
    repliesCount: 51,
    likesCount: 164,
    viewsCount: 4210
  },
  {
    id: 'post-6',
    title: 'Pin Blogger case study: 380K impressions + Dailymotion 1,000-view monetization threshold',
    author: {
      name: 'Ayesha Siddiqui',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces',
      badge: 'Affiliate Pro'
    },
    category: 'earning',
    excerpt: 'Pairing Pin Blogger (5 daily how-to pins linking back to Blogger) with Dailymotion dual-uploads hit the 1,000-view earn requirement fast without buying any paid SaaS plan.',
    timestamp: '4 days ago',
    repliesCount: 19,
    likesCount: 88,
    viewsCount: 2190
  }
];
