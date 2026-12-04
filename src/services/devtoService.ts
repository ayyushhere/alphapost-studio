const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://alphapost-backend.onrender.com';

export interface DevToConfig {
  apiKey: string;
  smartlinkUrl: string;
  ctaHeading: string;
  ctaButtonText: string;
  defaultTags: string;
}

const DEVTO_STORAGE_KEY = 'alphastudio_devto_config';

export const DEFAULT_ADSTERRA_SMARTLINK = 'https://asiafilm.org/4/622902898d0cea9f35897d747b292f8e';

export const loadDevToConfig = (): DevToConfig => {
  try {
    const raw = localStorage.getItem(DEVTO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        smartlinkUrl: parsed.smartlinkUrl || DEFAULT_ADSTERRA_SMARTLINK,
      };
    }
  } catch {}
  return {
    apiKey: '',
    smartlinkUrl: DEFAULT_ADSTERRA_SMARTLINK,
    ctaHeading: 'Want to Automate Your Own Workflow?',
    ctaButtonText: 'Explore the Free Developer Toolkit Here →',
    defaultTags: 'programming, ai, webdev, productivity',
  };
};

export const saveDevToConfig = (cfg: DevToConfig) => {
  localStorage.setItem(DEVTO_STORAGE_KEY, JSON.stringify(cfg));
};

export const testDevToConnection = async (apiKey: string): Promise<{ username: string; name: string }> => {
  const res = await fetch(`${API_URL}/api/devto/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Dev.to connection failed');
  return data;
};

export const publishToDevTo = async (payload: {
  apiKey: string;
  title: string;
  bodyMarkdown: string;
  tags: string[];
  published?: boolean;
  canonicalUrl?: string;
}): Promise<{ id: number; url: string; title: string; published: boolean }> => {
  const res = await fetch(`${API_URL}/api/devto/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Dev.to publish failed');
  return data;
};

export interface DevToTrendingArticle {
  title: string;
  description: string;
  tags: string[];
  reactions: number;
  comments: number;
}

/**
 * Fetches live top developer articles from Dev.to (last 7 days) so topics match what Dev.to readers actually engage with.
 */
export const fetchDevToTrendingTopics = async (limit = 8): Promise<DevToTrendingArticle[]> => {
  try {
    const res = await fetch(`https://dev.to/api/articles?top=7&per_page=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.map((a: any) => ({
      title: String(a.title || ''),
      description: String(a.description || ''),
      tags: Array.isArray(a.tag_list) ? a.tag_list.slice(0, 4) : [],
      reactions: Number(a.positive_reactions_count || 0),
      comments: Number(a.comments_count || 0),
    }));
  } catch {
    return [];
  }
};
