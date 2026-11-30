import { ToolItem } from '../types';

export const TOOL_CATEGORIES = [
  { id: 'community', name: 'Community', count: 1 },
  { id: 'blogging', name: 'Blogging', count: 5 },
  { id: 'social', name: 'Social posting', count: 8 },
  { id: 'video', name: 'Videos and voice', count: 8 },
  { id: 'pinterest', name: 'Pinterest', count: 3 },
  { id: 'seo', name: 'Research and SEO', count: 2 },
  { id: 'utility', name: 'More tools', count: 1 },
] as const;

export const TOOLS_DATA: ToolItem[] = [
  // Category 1: Community (1)
  {
    id: 'community',
    slug: 'community',
    name: 'Community',
    tagline: 'Ask, answer and learn with other creators.',
    description: 'Join 19,700+ publishers in The Alpha Lounge sharing traffic tricks, Gemini prompts, and real monetization case studies.',
    category: 'community',
    categoryName: 'Community',
    badge: '19,700+ Members',
    color: '#FFD21F',
    icon: 'Users',
    features: [
      '1 login for all tools and forum',
      '13 dedicated monetization & tech categories',
      'Open to read, free to join',
      'Real people troubleshooting setups'
    ],
    stats: [
      { label: 'Login', value: '1 for all' },
      { label: 'Access', value: 'Free to join' },
      { label: 'Posts', value: '1,110+' }
    ],
    path: '/tools/community',
    appRoute: '/community'
  },

  // Category 2: Blogging (5)
  {
    id: 'blogger-auto-post',
    slug: 'blogger-auto-post',
    name: 'Blogger automation',
    tagline: 'Connect up to 4 Blogger blogs & publish up to 50 articles/day',
    description: 'Schedule and auto-publish custom SEO articles to Google Blogger with 2 internal backlinks per post and auto-sharing via your free Gemini key.',
    category: 'blogging',
    categoryName: 'Blogging',
    badge: '99K+ Written',
    color: '#FF5E3A',
    icon: 'Rss',
    features: [
      'Connect up to 4 Blogger blogs with Blog ID & OAuth',
      'Custom prompt, length & 2 internal backlinks per post',
      'Up to 50 scheduled articles per day via GitHub crons',
      'Auto-share directly to Facebook, IG, X & Pinterest'
    ],
    stats: [
      { label: 'Written', value: '99,000+ articles' },
      { label: 'Daily Limit', value: '50 a day' },
      { label: 'Cost', value: 'Free BYOK' }
    ],
    path: '/tools/blogger-auto-post',
    appRoute: '/dashboard/blogger'
  },
  {
    id: 'alpha-blogging',
    slug: 'alpha-blogging',
    name: 'Alpha Blogging',
    tagline: 'Turn up to 10 photos into full SEO articles + Pinterest Pins',
    description: 'AI inspects up to 10 uploaded pictures via Gemini Vision -> writes one structured SEO article per photo on Blogger/WordPress + creates a Pinterest pin and Facebook post.',
    category: 'blogging',
    categoryName: 'Blogging',
    badge: 'Photo to Blog',
    color: '#4ADE80',
    icon: 'ImagePlus',
    features: [
      'Upload 1–10 photos & inspect via Gemini Vision AI',
      'Generates hook, headings, lists & internal backlinks',
      'Outputs matching 2:3 tall Pinterest Pin with hook text',
      'Generates Facebook Page post with link in first comment'
    ],
    stats: [
      { label: 'Batch', value: '10 pictures' },
      { label: 'Daily Cap', value: '5 articles/day' },
      { label: 'Targets', value: 'WP & Blogger' }
    ],
    path: '/tools/alpha-blogging',
    appRoute: '/dashboard/alpha-blogging'
  },
  {
    id: 'news-maker',
    slug: 'news-maker',
    name: 'News Maker',
    tagline: 'Weekly headlines across 44 categories in 16 languages',
    description: 'Pulls real headlines across 44 categories, rewrites in 16 languages (incl. English, Urdu, Hindi, Bangla), and publishes blog + bold FB hook card.',
    category: 'blogging',
    categoryName: 'Blogging',
    color: '#22D3EE',
    icon: 'Newspaper',
    features: [
      '44 news categories & 16 supported languages',
      'Inverted-pyramid journalistic rewrite with sources',
      'Generates bold hook card image for Facebook Page',
      'Drops article link cleanly in Facebook first comment'
    ],
    stats: [
      { label: 'Categories', value: '44' },
      { label: 'Languages', value: '16' },
      { label: 'Daily Limit', value: '10 posts/day' }
    ],
    path: '/tools/news-maker',
    appRoute: '/dashboard/news-maker'
  },
  {
    id: 'wordpress-automation',
    slug: 'wordpress-automation',
    name: 'WordPress automation',
    tagline: 'Zero plugins needed. Connect via Application Password.',
    description: 'Publish live or draft articles via native WordPress REST API. Pick up to 3 categories per post, attach featured images, or embed animal video stories.',
    category: 'blogging',
    categoryName: 'Blogging',
    color: '#60A5FA',
    icon: 'Globe',
    features: [
      'Connect natively with WP Application Password (0 plugins)',
      'Select up to 3 categories per post from your site',
      'Featured image attachment + YouTube embed stories',
      'Up to 10 automated posts per day on autopilot'
    ],
    stats: [
      { label: 'Categories', value: '3 per post' },
      { label: 'Plugins Needed', value: '0 plugins' },
      { label: 'Daily Cap', value: '10 posts/day' }
    ],
    path: '/tools/wordpress-automation',
    appRoute: '/dashboard/wordpress'
  },
  {
    id: 'traffic-gainer',
    slug: 'traffic-gainer',
    name: 'Traffic Gainer',
    tagline: 'Turn blog posts into high-curiosity teaser Reels with link comment',
    description: 'Converts articles into 4 viral Reel formats (Unfinished Story, Countdown, Quiz, Facts) stopping right before the answer, with link auto-commented.',
    category: 'blogging',
    categoryName: 'Blogging',
    badge: '4 Reel Modes',
    color: '#A78BFA',
    icon: 'TrendingUp',
    features: [
      '4 Reel styles: Unfinished Story, Countdown, Quiz, Facts',
      'Stops right before the answer to force link clicks',
      'Gemini voice or free on-device Voice synthesis',
      'Auto-generates Facebook first-comment backlink'
    ],
    stats: [
      { label: 'Reels Batch', value: '1 or 2 at once' },
      { label: 'Formats', value: '4 kinds' },
      { label: 'Stolen Clips', value: '0 used' }
    ],
    path: '/tools/traffic-gainer',
    appRoute: '/dashboard/traffic-gainer'
  },

  // Category 3: Social posting (8)
  {
    id: 'facebook-auto-post',
    slug: 'facebook-auto-post',
    name: 'Facebook Page auto post',
    tagline: '4 post types + native scheduling up to 6 months ahead',
    description: 'Manage up to 3 Facebook Pages via Graph API. Post text, photos, links with automatic first-comment backlinks, or carousels on autopilot.',
    category: 'social',
    categoryName: 'Social posting',
    badge: '8.5K+ Sent',
    color: '#3B82F6',
    icon: 'Facebook',
    features: [
      'Connect up to 3 Facebook Pages via Page Access Token',
      '4 post types: Text, Photo, Link + First Comment, Carousel',
      'Auto-generates posts from any topic or live news',
      'Native Graph API scheduling up to 6 months ahead'
    ],
    stats: [
      { label: 'Sent', value: '8,500+ posts' },
      { label: 'Schedule', value: '6 months ahead' },
      { label: 'Post Types', value: '4 types' }
    ],
    path: '/tools/facebook-auto-post',
    appRoute: '/dashboard/facebook'
  },
  {
    id: 'instagram-auto-post',
    slug: 'instagram-auto-post',
    name: 'Instagram auto post and reels',
    tagline: 'Up to 3 Business/Creator accounts, Reels & Carousels',
    description: 'Generate square feed graphics, AI captions/hashtags, true-story carousels, and scheduled vertical Reels straight to your IG accounts.',
    category: 'social',
    categoryName: 'Social posting',
    color: '#EC4899',
    icon: 'Instagram',
    features: [
      'Connect up to 3 IG Business or Creator accounts',
      'Square 1:1 & 4:5 canvas designer + hashtag packs',
      'AI captions with first-comment pinning support',
      'Reels & carousel auto-publish via Meta API'
    ],
    stats: [
      { label: 'Accounts', value: '3 accounts' },
      { label: 'Formats', value: 'Reels & Feed' },
      { label: 'Cost', value: 'Free no card' }
    ],
    path: '/tools/instagram-auto-post',
    appRoute: '/dashboard/instagram'
  },
  {
    id: 'instagram-carousel',
    slug: 'instagram-carousel',
    name: 'Carousel maker',
    tagline: 'True-story 4:5 swipe carousels in 12 languages',
    description: 'Create 5–10 slide swipeable carousels for Instagram & Facebook with real photos, saved design templates, and full storytelling captions.',
    category: 'social',
    categoryName: 'Social posting',
    color: '#FB923C',
    icon: 'Layers',
    features: [
      '1080x1350 (4:5) high-contrast brutalist/modern slides',
      'Supports real uploaded photos in 12 languages',
      'Generates full long-form story caption automatically',
      'Export individual crisp PNG slides or schedule'
    ],
    stats: [
      { label: 'Languages', value: '12 languages' },
      { label: 'Visuals', value: 'Real photos' },
      { label: 'Targets', value: 'IG & FB' }
    ],
    path: '/tools/instagram-carousel',
    appRoute: '/dashboard/carousel'
  },
  {
    id: 'website-to-social',
    slug: 'website-to-social',
    name: 'Website to social',
    tagline: 'Monitors RSS, WordPress, Blogger, or XML Sitemaps hourly',
    description: 'Paste any site, RSS/Atom feed, or sitemap. Fetches new articles and transforms each link into ready-to-publish social posts with AI rewrites.',
    category: 'social',
    categoryName: 'Social posting',
    badge: 'Any Feed',
    color: '#22D3EE',
    icon: 'Share2',
    features: [
      'Parses WordPress, Blogger, RSS/Atom & XML sitemaps',
      'Checks new entries with 0 plugins required',
      'Optional AI caption rewrite per target network',
      'Distributes photo + clickable link card across feeds'
    ],
    stats: [
      { label: 'Interval', value: '1 hour checks' },
      { label: 'Plugins', value: '0 needed' },
      { label: 'Sources', value: 'RSS / Sitemap' }
    ],
    path: '/tools/website-to-social',
    appRoute: '/dashboard/website-to-social'
  },
  {
    id: 'x-twitter-auto-post',
    slug: 'x-twitter-auto-post',
    name: 'X (Twitter) auto post',
    tagline: '0 paid API needed — thread splitter & PNG quote cards',
    description: 'Bypass paid X enterprise APIs with your browser auth_token guide, split long posts cleanly within 280 chars, and generate viral PNG quote cards.',
    category: 'social',
    categoryName: 'Social posting',
    color: '#F4F4F5',
    icon: 'Twitter',
    features: [
      'Zero paid X API subscription ($0 bypass guide)',
      'Auto-splits long thoughts into 1/N threads (280 chars)',
      'Built-in PNG Tweet Quote Card canvas exporter',
      'Manage up to 3 X accounts effortlessly'
    ],
    stats: [
      { label: 'API Fee', value: '$0 paid API' },
      { label: 'Accounts', value: '3 accounts' },
      { label: 'Length', value: '280 handled' }
    ],
    path: '/tools/x-twitter-auto-post',
    appRoute: '/dashboard/twitter'
  },
  {
    id: 'telegram-auto-post',
    slug: 'telegram-auto-post',
    name: 'Telegram channel auto post',
    tagline: 'Broadcast HTML posts & inline CTA buttons via your own bot',
    description: 'Connect your @BotFather token to broadcast formatted alerts, deals, images, and clickable inline URL buttons directly to any channel.',
    category: 'social',
    categoryName: 'Social posting',
    color: '#38BDF8',
    icon: 'Send',
    features: [
      'Uses your own Telegram Bot token (100% free)',
      'Supports HTML bold/links, photos & inline URL buttons',
      'Silent notification toggle & instant channel ping test',
      'Auto-format affiliate deals or blog announcements'
    ],
    stats: [
      { label: 'Sent', value: '700+ posts' },
      { label: 'Engine', value: 'Your own bot' },
      { label: 'Languages', value: 'Any language' }
    ],
    path: '/tools/telegram-auto-post',
    appRoute: '/dashboard/telegram'
  },
  {
    id: 'tiktok-auto-post',
    slug: 'tiktok-auto-post',
    name: 'TikTok auto post',
    tagline: 'Send local 9:16 videos to up to 3 TikTok accounts in 1 tap',
    description: 'Prepare 9:16 videos from AlphaStudio video studios with trending hashtag sets and commercial audio checks ready for 1-tap TikTok notification publish.',
    category: 'social',
    categoryName: 'Social posting',
    color: '#F43F5E',
    icon: 'Video',
    features: [
      '1-tap mobile push notification handoff package',
      'Connect up to 3 TikTok creator accounts',
      'Commercial sound safety & 9:16 preflight check',
      'Compatible with every AlphaStudio video studio'
    ],
    stats: [
      { label: 'Workflow', value: '1 tap to post' },
      { label: 'Accounts', value: '3 accounts' },
      { label: 'Ratio', value: '9:16 Vertical' }
    ],
    path: '/tools/tiktok-auto-post',
    appRoute: '/dashboard/tiktok'
  },
  {
    id: 'bluesky-auto-post',
    slug: 'bluesky-auto-post',
    name: 'Bluesky auto post',
    tagline: 'Direct AT Protocol publishing via App Password + Link Cards',
    description: 'Authenticate via Bluesky App Password directly against bsky.social XRPC endpoints and publish updates with proper clickable URL facets.',
    category: 'social',
    categoryName: 'Social posting',
    color: '#3B82F6',
    icon: 'Cloud',
    features: [
      '1 App Password login — zero app reviews required',
      'Direct com.atproto.repo.createRecord API calls',
      'Proper UTF-8 byte-indexed clickable link facets',
      '300-char live counter & preview card'
    ],
    stats: [
      { label: 'Auth', value: '1 App Password' },
      { label: 'Review', value: '0 reviews' },
      { label: 'Embeds', value: 'Link cards' }
    ],
    path: '/tools/bluesky-auto-post',
    appRoute: '/dashboard/bluesky'
  },

  // Category 4: Videos and voice (8)
  {
    id: 'ai-video-maker',
    slug: 'ai-video-maker',
    name: 'AI video maker',
    tagline: '114 topics, 14 languages, 42 transitions & NO watermark',
    description: 'Render 9:16 videos locally on your device with 7 voices, 14 languages (Urdu, Hindi, Bangla, etc.), 42 transitions, and your own page footer.',
    category: 'video',
    categoryName: 'Videos and voice',
    badge: 'Zero Watermark',
    color: '#A78BFA',
    icon: 'Clapperboard',
    features: [
      '114 curated viral topic templates across niches',
      '14 languages + 42 visual slide/motion transitions',
      'Custom Page Name & Website footer (no watermark)',
      'Runs locally in browser — zero cloud render queues'
    ],
    stats: [
      { label: 'Topics', value: '114 topics' },
      { label: 'Languages', value: '14' },
      { label: 'Watermark', value: 'No watermark' }
    ],
    path: '/tools/ai-video-maker',
    appRoute: '/dashboard/ai-video-maker'
  },
  {
    id: 'shorts-maker',
    slug: 'shorts-maker',
    name: 'Shorts Maker',
    tagline: 'Cut up to 5 viral sentence-complete shorts locally on device',
    description: 'Zero heavy video server uploads! Cut up to 5 vertical 9:16 clips from long videos on-device with smart-crop, zoom, and word-by-word captions.',
    category: 'video',
    categoryName: 'Videos and voice',
    badge: '5 Clips Batch',
    color: '#EF4444',
    icon: 'Scissors',
    features: [
      'Up to 5 sentence-complete vertical shorts at once',
      '0 MB video uploaded to server — 100% local crop',
      'Kinetic word-by-word highlighted captions + zoom',
      'AI script fallback when generating from scratch'
    ],
    stats: [
      { label: 'Batch', value: '5 shorts at once' },
      { label: 'Upload Cost', value: '0 server upload' },
      { label: 'Captions', value: 'Word-by-word' }
    ],
    path: '/tools/shorts-maker',
    appRoute: '/dashboard/shorts-maker'
  },
  {
    id: 'video-translator',
    slug: 'video-translator',
    name: 'Video Translator',
    tagline: 'Translate & dub or burn subtitles in 40 languages locally',
    description: 'Translate scripts or audio into 40 global languages. Choose dubbed TTS voiceover or burned-in native subtitles and export video + .SRT file.',
    category: 'video',
    categoryName: 'Videos and voice',
    color: '#4ADE80',
    icon: 'Languages',
    features: [
      '40 target languages with native script rendering',
      '2 modes: AI Voice Dubbing or Burned-in Subtitles',
      'Instant .SRT / .VTT subtitle file export',
      'Renders translated video locally on your machine'
    ],
    stats: [
      { label: 'Languages', value: '40 languages' },
      { label: 'Modes', value: 'Voice / Subs' },
      { label: 'Processing', value: 'On your device' }
    ],
    path: '/tools/video-translator',
    appRoute: '/dashboard/video-translator'
  },
  {
    id: 'youtube-dailymotion',
    slug: 'youtube-dailymotion',
    name: 'YouTube and Dailymotion',
    tagline: 'Direct device-to-platform upload + 1,000-view earn guide',
    description: 'Upload Shorts and landscape videos directly to YouTube Data API v3 or Dailymotion Partner API without storing videos on third-party servers.',
    category: 'video',
    categoryName: 'Videos and voice',
    color: '#EF4444',
    icon: 'Tv',
    features: [
      'Direct YouTube Data API v3 Shorts/Video upload',
      'Dailymotion uploader (1,000-view earn readiness)',
      'Auto SEO title, description & #Shorts tag generator',
      'Zero videos stored on intermediary servers'
    ],
    stats: [
      { label: 'Monetize', value: '1,000 views' },
      { label: 'Platforms', value: '2 in 1' },
      { label: 'Server Storage', value: '0 files' }
    ],
    path: '/tools/youtube-dailymotion',
    appRoute: '/dashboard/youtube-dailymotion'
  },
  {
    id: 'scripts-maker',
    slug: 'scripts-maker',
    name: 'Scripts Maker',
    tagline: '5 hooks + 30s to 30m scripts + POV image prompts & PDF',
    description: 'Synthesize 5 scroll-stopping hooks, timed scenes from 30s to 30 mins, and consistent POV image prompts. Export PDF or send to Voice Maker.',
    category: 'video',
    categoryName: 'Videos and voice',
    color: '#FFD21F',
    icon: 'FileText',
    features: [
      'Generates 5 hooks + full timed script (30s to 30m)',
      'Consistent POV character + numbered scene prompts',
      '1-click printable PDF download',
      'Direct handoff to Voice Maker & Video Editor'
    ],
    stats: [
      { label: 'Hooks', value: '5 hooks' },
      { label: 'Max Length', value: '30 minutes' },
      { label: 'Export', value: 'PDF / Pipeline' }
    ],
    path: '/tools/scripts-maker',
    appRoute: '/dashboard/scripts-maker'
  },
  {
    id: 'voice-maker',
    slug: 'voice-maker',
    name: 'Voice Maker',
    tagline: '2 voice engines, unlimited local voices, WAV download',
    description: 'Paste text or import scripts from Scripts Maker. Use Gemini voice direction or unlimited on-device voices (Urdu, Hindi, Bangla, etc.) + export WAV.',
    category: 'video',
    categoryName: 'Videos and voice',
    color: '#22D3EE',
    icon: 'Mic',
    features: [
      '2 voice modes: Gemini Voices + Unlimited Local Voices',
      'Supports English, Urdu, Hindi, Bangla, Arabic & more',
      'Download .WAV audio directly from your browser',
      '1-click Send to Video Editor timeline'
    ],
    stats: [
      { label: 'Voice Modes', value: '2 kinds' },
      { label: 'Local Limit', value: '0 limits' },
      { label: 'Output', value: 'WAV Download' }
    ],
    path: '/tools/voice-maker',
    appRoute: '/dashboard/voice-maker'
  },
  {
    id: 'video-editor',
    slug: 'video-editor',
    name: 'Video Editor',
    tagline: '3 shapes (9:16, 16:9, 1:1) — auto-match script, images & audio',
    description: 'On-device timeline editor combining Scripts Maker numbered images and Voice Maker audio. Generates subtitles cleanly without spending an API call.',
    category: 'video',
    categoryName: 'Videos and voice',
    color: '#818CF8',
    icon: 'Film',
    features: [
      '3 aspect ratios: 9:16 Vertical, 16:9 Wide, 1:1 Square',
      'Auto-syncs numbered images, audio & subtitles (0 AI cost)',
      'Custom footer text bar + zero files sent to servers',
      'Real WebM/MP4 timeline render inside browser'
    ],
    stats: [
      { label: 'Shapes', value: '3 aspect ratios' },
      { label: 'Privacy', value: '0 server files' },
      { label: 'Runs On', value: 'Phone & PC' }
    ],
    path: '/tools/video-editor',
    appRoute: '/dashboard/video-editor'
  },
  {
    id: 'bee-tiktok',
    slug: 'bee-tiktok',
    name: 'Bee TikTok',
    tagline: 'Audio energy extractor: Grow (<60s) or Earn (1 min+)',
    description: 'Measures real audio waveform energy on-device to extract up to 5 non-repeating clips: Grow mode (fast hooks) or Earn mode (1 min+ TikTok Rewards).',
    category: 'video',
    categoryName: 'Videos and voice',
    color: '#F43F5E',
    icon: 'Zap',
    features: [
      'On-device Web Audio API RMS waveform peak detection',
      '2 Paths: Grow Mode (short hooks) & Earn Mode (60s+)',
      'Extracts up to 5 non-repeating high-energy segments',
      'Zero video files leave your device'
    ],
    stats: [
      { label: 'Modes', value: '2 paths' },
      { label: 'Max Clips', value: '5 non-repeating' },
      { label: 'Earn Rule', value: '1 min+ clips' }
    ],
    path: '/tools/bee-tiktok',
    appRoute: '/dashboard/bee-tiktok'
  },

  // Category 5: Pinterest (3)
  {
    id: 'pinterest-auto-pin',
    slug: 'pinterest-auto-pin',
    name: 'Pinterest tools',
    tagline: 'Pin Maker + Bulk 20-product Affiliate Pins (6,600+ sent)',
    description: 'Combines Pin Maker (photo -> tall 2:3 pin + AI SEO tags), Pin Affiliate (up to 20 AliExpress/affiliate products in bulk), and direct Pinterest API v5.',
    category: 'pinterest',
    categoryName: 'Pinterest',
    badge: '6.6K+ Pins',
    color: '#E11D48',
    icon: 'Pin',
    features: [
      'Pin Maker: 1000x1500 tall PNG designer + AI description',
      'Pin Affiliate: Batch up to 20 product links at once',
      'Auto-attaches your personal affiliate tracking URL',
      'Direct Pinterest API v5 board publishing setup'
    ],
    stats: [
      { label: 'Pins Sent', value: '6,600+' },
      { label: 'Affiliate Bulk', value: '20 products' },
      { label: 'Target', value: 'Pinterest v5' }
    ],
    path: '/tools/pinterest-auto-pin',
    appRoute: '/dashboard/pinterest'
  },
  {
    id: 'pin-blogger',
    slug: 'pin-blogger',
    name: 'Pin Blogger',
    tagline: 'Writes how-to article + 1000x1500 tall pin linking back',
    description: 'Creates helpful how-to articles on Blogger/WordPress (4 tested niches or custom topic) with matching 1000x1500 vertical hook pins (up to 5/day).',
    category: 'pinterest',
    categoryName: 'Pinterest',
    color: '#FB7185',
    icon: 'Image',
    features: [
      '4 proven Pinterest niches + custom topic writer',
      'Auto-renders 1000x1500 PNG pin with high-CTR hook',
      'Binds destination blog URL straight to every pin',
      'Up to 5 complete article + pin bundles daily'
    ],
    stats: [
      { label: 'Pin Size', value: '1000x1500 px' },
      { label: 'Daily Cap', value: '5 bundles/day' },
      { label: 'Sync', value: 'WP & Blogger' }
    ],
    path: '/tools/pin-blogger',
    appRoute: '/dashboard/pin-blogger'
  },
  {
    id: 'pinterest-prompts',
    slug: 'pinterest-prompts',
    name: 'Pinterest Prompts',
    tagline: '18 presets, any language -> 1–5 clean English 2:3 prompts',
    description: 'Select from 18 visual presets or write in any language to synthesize 1–5 English 2:3 vertical prompts (hands-only, clean framing) for AI image tools.',
    category: 'pinterest',
    categoryName: 'Pinterest',
    color: '#22D3EE',
    icon: 'Sparkles',
    features: [
      '18 tested visual / nail-art / aesthetic presets',
      'Translates prompts from any language to crisp English',
      'Generates 1 to 5 distinct 2:3 vertical variations',
      'Strict hands-only / negative-prompt guardrails included'
    ],
    stats: [
      { label: 'Presets', value: '18 ideas' },
      { label: 'Shape', value: '2:3 Pinterest' },
      { label: 'Batch', value: '5 prompts/run' }
    ],
    path: '/tools/pinterest-prompts',
    appRoute: '/dashboard/pinterest-prompts'
  },

  // Category 6: Research and SEO (2)
  {
    id: 'keyword-research',
    slug: 'keyword-research',
    name: 'Keyword Research',
    tagline: 'Google Autosuggest + Gemini metrics (10 keywords/search)',
    description: 'Public no-signup AI keyword tool combining real Google Autosuggest queries with difficulty, search volume filters, intent, CPC & trend metrics.',
    category: 'seo',
    categoryName: 'Research and SEO',
    badge: 'No Login Needed',
    color: '#4ADE80',
    icon: 'Search',
    features: [
      '10 targeted keywords per search using real Google data',
      'Difficulty & Search Volume filters (Any / <1K / <10K / <100K)',
      '4 metrics: Volume, Difficulty, Intent & Estimated CPC',
      'Export CSV or 1-click Send to Blogger Writer'
    ],
    stats: [
      { label: 'Output', value: '10 keywords/run' },
      { label: 'Source', value: 'Google Suggest' },
      { label: 'Metrics', value: '4 measured' }
    ],
    path: '/tools/keyword-research',
    appRoute: '/free-keyword-research-tool'
  },
  {
    id: 'aeo-checker',
    slug: 'aeo-checker',
    name: 'AEO Checker',
    tagline: '18 live checks, 0 API keys needed, 100-point AI readiness score',
    description: 'Audits raw HTML, robots.txt, and llms.txt to score readiness for Perplexity, ChatGPT Search, and Google AI Overviews out of 100.',
    category: 'seo',
    categoryName: 'Research and SEO',
    badge: '0 API Keys',
    color: '#22D3EE',
    icon: 'CheckCircle2',
    features: [
      '18 explicit Answer Engine checks out of 100 points',
      'Checks robots.txt (GPTBot/PerplexityBot) & llms.txt',
      'Validates FAQPage JSON-LD & 50-word direct answers',
      'Optional BYOK Gemini auto-fix generator for llms.txt & FAQ'
    ],
    stats: [
      { label: 'Checks', value: '18 checks' },
      { label: 'API Keys', value: '0 required' },
      { label: 'Score', value: '100 points' }
    ],
    path: '/tools/aeo-checker',
    appRoute: '/aeo-checker'
  },

  // Category 7: More tools (1)
  {
    id: 'emulator-free',
    slug: 'emulator-free',
    name: 'Emulator Free',
    tagline: 'Windows multi-emulator manager using official Android SDK tools',
    description: 'Configure isolated Android instances on Windows using official Google Android CLI tools with per-emulator proxies, IP check & launcher script generator.',
    category: 'utility',
    categoryName: 'More tools',
    color: '#A1A1AA',
    icon: 'Smartphone',
    features: [
      'Official Google Android SDK / AVD command builder',
      'Unique -http-proxy & DNS routing per emulator instance',
      'VT-x / Hyper-V & IP verification script generator',
      'Downloads turnkey .bat / .ps1 multi-instance launchers'
    ],
    stats: [
      { label: 'Platform', value: 'Windows App' },
      { label: 'Network', value: 'Own proxy each' },
      { label: 'Activation', value: 'Free Forever' }
    ],
    path: '/tools/emulator-free',
    appRoute: '/dashboard/emulator'
  }
];
