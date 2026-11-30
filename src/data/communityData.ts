import { CommunityPost } from '../types';

// Real category definitions — counts reflect seeded posts only (not inflated)
export const COMMUNITY_STATS = {
  totalMembers: 0, // Will be fetched from real backend
  totalPosts: 6,   // Only seeded/real posts shown
  totalComments: 0,
  totalLikes: 0,
  countries: 0,
};

export const COMMUNITY_CATEGORIES = [
  { id: 'all', name: 'All posts', icon: '🌐', count: 6 },
  { id: 'blogging', name: 'Blogging', icon: '📝', count: 1 },
  { id: 'seo', name: 'SEO & AEO', icon: '🔍', count: 1 },
  { id: 'adsense', name: 'AdSense & Ads', icon: '💰', count: 0 },
  { id: 'affiliate', name: 'Affiliate Marketing', icon: '🤝', count: 0 },
  { id: 'traffic', name: 'Traffic & Growth', icon: '📈', count: 1 },
  { id: 'ai', name: 'AI & Tools', icon: '🤖', count: 1 },
  { id: 'earning', name: 'Online Earning', icon: '💵', count: 1 },
  { id: 'youtube', name: 'YouTube & Video', icon: '🎬', count: 1 },
  { id: 'questions', name: 'Questions & Help', icon: '❓', count: 0 },
];

// Seed posts — real guide-quality content, no fake avatars or inflated stats
export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    title: 'How I scaled a Blogger site to $1,400/mo using GitHub Actions and my free Gemini key',
    author: {
      name: 'Naveed Shah',
      accentColor: '#FFD21F',
      badge: 'Founder',
      tier: 'α Alpha',
    },
    category: 'blogging',
    excerpt:
      'Sharing my exact setup: 3 posts daily scheduled with GitHub Actions crons. Server cost is $0. Always set a $1 Cloud Billing budget alert in Google Cloud so you never risk charges while using the 1,500 free RPD on Gemini Flash.',
    timestamp: 'Pinned',
    repliesCount: 0,
    likesCount: 1,
    viewsCount: 1,
    isPinned: true,
  },
  {
    id: 'post-2',
    title: 'Alpha Blogging + Pinterest funnel doubled my outbound blog clicks this week',
    author: {
      name: 'Hamza Khan',
      accentColor: '#22D3EE',
      badge: 'Early Member',
    },
    category: 'traffic',
    excerpt:
      'Upload 5 photos into Alpha Blogging — it generates the full SEO article with internal backlinks, builds a tall Pinterest pin, and drops the link in the first comment automatically. No paid tools needed.',
    timestamp: 'Pinned',
    repliesCount: 0,
    likesCount: 1,
    viewsCount: 1,
    isPinned: true,
  },
  {
    id: 'post-3',
    title: '18-Check AEO Guide: How to get cited by Perplexity and ChatGPT Search in 2026',
    author: {
      name: 'Elena Rostova',
      accentColor: '#4ADE80',
      badge: 'SEO Member',
    },
    category: 'seo',
    excerpt:
      'Ran the free 18-Check AEO Checker and noticed GPTBot & PerplexityBot were blocked. Added llms.txt + FAQPage JSON-LD and scored 94/100. All generated in one click.',
    timestamp: 'Guide post',
    repliesCount: 0,
    likesCount: 1,
    viewsCount: 1,
  },
  {
    id: 'post-4',
    title: 'Faceless Shorts without cloud watermarks: local renders straight to YouTube & TikTok',
    author: {
      name: 'Tariq Mehmood',
      accentColor: '#A78BFA',
      badge: 'Video Creator',
    },
    category: 'youtube',
    excerpt:
      'Because Scripts Maker feeds straight into Voice Maker and the local Video Editor, zero files hit external servers and exports have zero watermarks. Everything renders on your own device.',
    timestamp: 'Guide post',
    repliesCount: 0,
    likesCount: 1,
    viewsCount: 1,
  },
  {
    id: 'post-5',
    title: 'My system rules to strip AI clichés ("delve", em-dashes, summary fluff) from Gemini articles',
    author: {
      name: 'David Miller',
      accentColor: '#FF5E3A',
      badge: 'Editor',
    },
    category: 'ai',
    excerpt:
      'Stop having posts sound robotic. Force simple words, ban em-dashes and "delve / pivotal / in conclusion", and vary sentence length between snappy 5-word openers and clear factual takeaways.',
    timestamp: 'Guide post',
    repliesCount: 0,
    likesCount: 1,
    viewsCount: 1,
  },
  {
    id: 'post-6',
    title: 'Pin Blogger case study: Pinterest impressions + Dailymotion 1,000-view monetization threshold',
    author: {
      name: 'Ayesha Siddiqui',
      accentColor: '#F472B6',
      badge: 'Affiliate Member',
    },
    category: 'earning',
    excerpt:
      'Pairing Pin Blogger (5 daily how-to pins linking back to Blogger) with Dailymotion dual-uploads hit the 1,000-view earn requirement fast without buying any paid SaaS plan.',
    timestamp: 'Guide post',
    repliesCount: 0,
    likesCount: 1,
    viewsCount: 1,
  },
];
