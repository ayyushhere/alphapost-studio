export interface ResearchedImage {
  url: string;
  caption: string;
  credit: string;
}

export interface TopicResearchResult {
  subject: string;
  facts: string;
  sourceUrl?: string;
  images: ResearchedImage[];
}

const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://alphapost-backend.onrender.com';

const NICHE_QUERY_MAP: Record<string, string[]> = {
  'Trending social media': ['viral social media', 'internet culture', 'TikTok trend', 'online creator'],
  'Trending news': ['world news', 'technology breakthrough', 'science discovery', 'global headlines'],
  'Facts': ['unusual historical fact', 'science phenomenon', 'amazing nature fact', 'space discovery'],
  'Something unusual': ['unusual true event', 'bizarre history', 'mysterious discovery', 'rare coincidence'],
  'True stories': ['lost letter delivered years later', 'miracle rescue true story', 'reunited after decades', 'historic true story'],
};

/**
 * Searches Wikimedia Commons for real, free-to-use JPEG/PNG/WebP photos matching a query.
 */
export const searchWikimediaImages = async (query: string, limit = 3): Promise<ResearchedImage[]> => {
  try {
    const cleanQ = query.replace(/[^\w\s-]/g, ' ').trim().split(/\s+/).slice(0, 5).join(' ');
    if (!cleanQ) return [];

    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(cleanQ)}&gsrnamespace=6&gsrlimit=${Math.max(limit * 3, 8)}` +
      `&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200&format=json&origin=*`;

    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {}) as any[];

    const valid: ResearchedImage[] = [];
    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      if (!info) continue;
      const mime = String(info.mime || '');
      const imgUrl = info.thumburl || info.url;
      if (!imgUrl) continue;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) continue;
      if ((info.width || 0) < 400) continue;

      const rawTitle = String(p.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
      valid.push({
        url: imgUrl,
        caption: rawTitle.slice(0, 90),
        credit: 'Photo: Wikimedia Commons',
      });
      if (valid.length >= limit) break;
    }
    return valid;
  } catch {
    return [];
  }
};

/**
 * Searches Wikipedia for real, verifiable background facts & summary on a topic or user prompt.
 */
const searchWikipediaFacts = async (query: string): Promise<{ title: string; extract: string; url: string } | null> => {
  try {
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=3&format=json&origin=*`
    );
    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    const hits = searchData?.query?.search || [];
    if (hits.length === 0) return null;

    const pick = hits[Math.floor(Math.random() * Math.min(hits.length, 3))];
    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pick.title)}`
    );
    if (!summaryRes.ok) return null;
    const summary = await summaryRes.json();
    return {
      title: summary.title || pick.title,
      extract: summary.extract || pick.snippet?.replace(/<[^>]+>/g, '') || '',
      url: summary.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(pick.title)}`,
    };
  } catch {
    return null;
  }
};

/**
 * Fetches live Bluesky Trending topics from the public AT Protocol endpoint.
 */
export const fetchBlueskyTrendingTopics = async (
  limit = 10
): Promise<{ displayName: string; description: string; category?: string }[]> => {
  try {
    const res = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.unspecced.getTrends?limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.trends || [])
      .filter((t: any) => t?.displayName)
      .map((t: any) => ({
        displayName: String(t.displayName),
        description: String(t.description || ''),
        category: t.category ? String(t.category) : undefined,
      }));
  } catch {
    return [];
  }
};

/**
 * Fetches top public Bluesky posts matching a query for real social context.
 */
const fetchBlueskyPostsContext = async (query: string): Promise<string> => {
  try {
    const res = await fetch(
      `https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=${encodeURIComponent(query)}&limit=4`
    );
    if (!res.ok) return '';
    const data = await res.json();
    const snippets = (data?.posts || [])
      .map((p: any) => String(p?.record?.text || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 3);
    return snippets.length > 0 ? `Live Bluesky discussion:\n- ${snippets.join('\n- ')}` : '';
  } catch {
    return '';
  }
};

/**
 * Full research pipeline:
 * 1. For Trending social media / Trending news, pulls live Bluesky Trending topics + posts.
 * 2. Queries Google News RSS + Wikipedia + Wikimedia Commons for real facts & photos.
 */
export const researchTopicWithContext = async (
  nicheOrPrompt: string,
  isCustomPrompt = false
): Promise<TopicResearchResult> => {
  let bskyTrend: { displayName: string; description: string; category?: string } | null = null;

  if (!isCustomPrompt && (nicheOrPrompt === 'Trending social media' || nicheOrPrompt === 'Trending news')) {
    const trends = await fetchBlueskyTrendingTopics(10);
    if (trends.length > 0) {
      bskyTrend = trends[Math.floor(Math.random() * Math.min(trends.length, 8))];
    }
  }

  const queries = isCustomPrompt
    ? [nicheOrPrompt]
    : bskyTrend
    ? [bskyTrend.displayName]
    : NICHE_QUERY_MAP[nicheOrPrompt] || [nicheOrPrompt];

  const chosenQuery = queries[Math.floor(Math.random() * queries.length)];

  // Try backend news research endpoint + Bluesky posts in parallel
  let newsContext: { title: string; snippet: string; url?: string } | null = null;
  const [newsRes, bskyPostsText, wiki] = await Promise.all([
    fetch(`${API_URL}/api/research-topic?q=${encodeURIComponent(chosenQuery)}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetchBlueskyPostsContext(chosenQuery),
    searchWikipediaFacts(chosenQuery),
  ]);
  if (newsRes?.title) newsContext = newsRes;

  const subject = bskyTrend?.displayName || newsContext?.title || wiki?.title || chosenQuery;
  const facts = [
    bskyTrend ? `Bluesky Trending Topic: ${bskyTrend.displayName} — ${bskyTrend.description}` : '',
    bskyPostsText,
    newsContext?.snippet ? `Recent news context: ${newsContext.snippet}` : '',
    wiki?.extract ? `Verified background (${wiki.title}): ${wiki.extract}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  // Fetch up to 3 real photos matching the researched subject
  let images = await searchWikimediaImages(subject, 3);
  if (images.length === 0) {
    images = await searchWikimediaImages(chosenQuery, 3);
  }

  return {
    subject,
    facts: facts || `Write a concrete, specific, fact-checked piece about: ${chosenQuery}`,
    sourceUrl: newsContext?.url || wiki?.url,
    images,
  };
};
