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
 * Full research pipeline:
 * 1. If user provided custom text/prompt, researches real facts + photos around that text.
 * 2. If using a niche category, queries backend news/Wikipedia + Wikimedia Commons for a real story & real photos.
 */
export const researchTopicWithContext = async (
  nicheOrPrompt: string,
  isCustomPrompt = false
): Promise<TopicResearchResult> => {
  const queries = isCustomPrompt
    ? [nicheOrPrompt]
    : NICHE_QUERY_MAP[nicheOrPrompt] || [nicheOrPrompt];

  const chosenQuery = queries[Math.floor(Math.random() * queries.length)];

  // Try backend news research endpoint first (for Trending news / Trending social media)
  let newsContext: { title: string; snippet: string; url?: string } | null = null;
  try {
    const r = await fetch(`${API_URL}/api/research-topic?q=${encodeURIComponent(chosenQuery)}`);
    if (r.ok) {
      const d = await r.json();
      if (d?.title) newsContext = d;
    }
  } catch {
    // Backend research optional; Wikipedia + Wikimedia fallback below works directly from browser
  }

  const wiki = await searchWikipediaFacts(newsContext?.title || chosenQuery);
  const subject = newsContext?.title || wiki?.title || chosenQuery;
  const facts = [
    newsContext?.snippet ? `Recent context: ${newsContext.snippet}` : '',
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
