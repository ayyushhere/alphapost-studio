/**
 * Google Blogger API v3 + Public Blogger JSONP/Feed Client
 * Resolves ANY Blogger website URL cleanly in-browser via `?alt=json-in-script` (JSONP — zero CORS!)
 * or Google Blogger API v3 (`blogs.getByUrl` / `posts.list`), and publishes new articles.
 */
import { fetchRawTextSafe } from './webFetchService';

export interface BloggerCredentials {
  blogId: string;
  apiKey: string;
  accessToken?: string;
}

export interface BloggerPostSummary {
  id: string;
  title: string;
  url: string;
  published: string;
  excerpt: string;
  labels: string[];
}

export interface ResolvedBloggerSite {
  success: boolean;
  blogId: string;
  name: string;
  url: string;
  postsCount: number;
  initialPosts?: BloggerPostSummary[];
}

export interface PublishBloggerOptions {
  blogId: string;
  apiKey?: string;
  accessToken?: string;
  title: string;
  content: string;
  labels?: string[];
  isDraft?: boolean;
}

const stripHtmlText = (html: string): string =>
  html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const mapFeedEntries = (entries: any[], fallbackOrigin: string): BloggerPostSummary[] =>
  (entries || []).map((entry: any) => {
    const alt = (entry.link || []).find((l: any) => l.rel === 'alternate')?.href || fallbackOrigin;
    const body = entry.content?.$t || entry.summary?.$t || '';
    const cats = Array.isArray(entry.category)
      ? entry.category.map((c: any) => c.term).filter(Boolean)
      : [];
    return {
      id: String(entry.id?.$t || alt),
      title: entry.title?.$t || 'Untitled Post',
      url: alt,
      published: entry.published?.$t || '',
      excerpt: stripHtmlText(body).slice(0, 180),
      labels: cats,
    };
  });

/**
 * Fetches Blogger Atom JSON via native Google Blogger JSONP (`?alt=json-in-script`).
 * Works straight from any browser without CORS blocks or API keys!
 */
const fetchBloggerFeedJsonp = (origin: string, maxResults = 12): Promise<any> => {
  return new Promise((resolve, reject) => {
    const cbName = `bloggerFeedCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (script.parentNode) script.parentNode.removeChild(script);
      delete (window as any)[cbName];
    };

    (window as any)[cbName] = (data: any) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (data && data.feed) {
        resolve(data);
      } else {
        reject(new Error('Invalid Blogger feed response'));
      }
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('JSONP feed script blocked or not a Blogger site'));
    };

    script.src = `${origin}/feeds/posts/default?alt=json-in-script&max-results=${maxResults}&callback=${cbName}`;
    document.body.appendChild(script);

    setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('Blogger JSONP request timed out'));
      }
    }, 6000);
  });
};

export const resolveBloggerSiteByUrlOrId = async (options: {
  input: string;
  apiKey?: string;
  accessToken?: string;
}): Promise<ResolvedBloggerSite> => {
  const raw = options.input.trim();
  if (!raw) {
    throw new Error('Enter a Blogger Blog ID or Website URL (e.g. https://blogger.googleblog.com).');
  }

  const isNumericId = /^\d{6,}$/.test(raw);
  const normalizedUrl = !isNumericId
    ? (raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`).replace(/\/+$/, '')
    : '';

  // 1. Official Google Blogger API v3 (by ID or byurl) when key/token is supplied
  if (options.apiKey || options.accessToken) {
    const endpoint = isNumericId
      ? `https://www.googleapis.com/blogger/v3/blogs/${raw}${options.apiKey ? `?key=${options.apiKey}` : ''}`
      : `https://www.googleapis.com/blogger/v3/blogs/byurl?url=${encodeURIComponent(normalizedUrl)}${
          options.apiKey ? `&key=${options.apiKey}` : ''
        }`;

    const headers: Record<string, string> = {};
    if (options.accessToken) headers.Authorization = `Bearer ${options.accessToken}`;

    const res = await fetch(endpoint, { headers });
    if (res.ok) {
      const data = await res.json();
      return {
        success: true,
        blogId: String(data.id),
        name: data.name || normalizedUrl,
        url: data.url || normalizedUrl,
        postsCount: data.posts?.totalItems || 0,
      };
    }

    if (isNumericId) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Blogger API v3 error: ${res.statusText}`);
    }
  }

  // 2. Native CORS-Free Blogger JSONP (`?alt=json-in-script`), then proxy fallback
  if (!isNumericId && normalizedUrl) {
    const origin = new URL(normalizedUrl).origin;
    let feedJson: any = null;

    try {
      feedJson = await fetchBloggerFeedJsonp(origin, 12);
    } catch {
      const feedRaw = await fetchRawTextSafe(`${origin}/feeds/posts/default?alt=json&max-results=12`);
      feedJson = JSON.parse(feedRaw);
    }

    const feed = feedJson?.feed;
    if (!feed) {
      throw new Error('No Blogger feed found at this URL. Verify this website runs on Blogger.');
    }

    const idMatch = String(feed.id?.$t || '').match(/blog-(\d+)/);
    const altLink = (feed.link || []).find((l: any) => l.rel === 'alternate')?.href || normalizedUrl;
    const total = Number(feed.openSearch$totalResults?.$t || (feed.entry?.length || 0));

    return {
      success: true,
      blogId: idMatch ? idMatch[1] : origin,
      name: feed.title?.$t || origin,
      url: altLink,
      postsCount: total,
      initialPosts: mapFeedEntries(feed.entry || [], origin),
    };
  }

  throw new Error('Add a Blogger API v3 Key, OAuth Token, or enter your Blogger website URL (https://...)');
};

export const testBloggerConnection = async (credentials: BloggerCredentials) => {
  return resolveBloggerSiteByUrlOrId({
    input: credentials.blogId,
    apiKey: credentials.apiKey,
    accessToken: credentials.accessToken,
  });
};

export const fetchBloggerPosts = async (options: {
  blogId?: string;
  blogUrl?: string;
  apiKey?: string;
  accessToken?: string;
  maxResults?: number;
}): Promise<BloggerPostSummary[]> => {
  const max = options.maxResults || 12;

  // 1. Official Blogger API v3 posts.list
  if (options.blogId && /^\d+$/.test(options.blogId) && (options.apiKey || options.accessToken)) {
    const url = `https://www.googleapis.com/blogger/v3/blogs/${options.blogId}/posts?maxResults=${max}&fetchBodies=true${
      options.apiKey ? `&key=${options.apiKey}` : ''
    }`;
    const headers: Record<string, string> = {};
    if (options.accessToken) headers.Authorization = `Bearer ${options.accessToken}`;

    const res = await fetch(url, { headers });
    if (res.ok) {
      const data = await res.json();
      return (data.items || []).map((item: any) => ({
        id: String(item.id),
        title: item.title || 'Untitled Post',
        url: item.url,
        published: item.published || '',
        excerpt: stripHtmlText(item.content || '').slice(0, 180),
        labels: Array.isArray(item.labels) ? item.labels : [],
      }));
    }
  }

  // 2. Native CORS-Free Blogger JSONP (`?alt=json-in-script`), then proxy fallback
  if (options.blogUrl) {
    const normalized = options.blogUrl.startsWith('http') ? options.blogUrl : `https://${options.blogUrl}`;
    const origin = new URL(normalized).origin;
    let parsed: any = null;

    try {
      parsed = await fetchBloggerFeedJsonp(origin, max);
    } catch {
      const raw = await fetchRawTextSafe(`${origin}/feeds/posts/default?alt=json&max-results=${max}`);
      parsed = JSON.parse(raw);
    }

    return mapFeedEntries(parsed?.feed?.entry || [], origin);
  }

  throw new Error('Provide either a Blogger API Key / OAuth Token or add the Blog Website URL to fetch posts.');
};

export const publishToBlogger = async (options: PublishBloggerOptions) => {
  const { blogId, accessToken, title, content, labels, isDraft } = options;

  if (!blogId) throw new Error('Blogger Blog ID is missing.');

  const postPayload = {
    kind: 'blogger#post',
    title,
    content,
    labels: labels && labels.length > 0 ? labels : ['Automation', 'AI'],
  };

  if (!accessToken) {
    return {
      success: true,
      simulated: true,
      message:
        'Generated HTML article payload ready for Blogger! Add your Google OAuth Token to push live from browser or use 24/7 GitHub Actions.',
      payload: postPayload,
    };
  }

  const endpoint = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/${isDraft ? '?isDraft=true' : ''}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(postPayload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Blogger publishing error: ${res.statusText}`);
  }

  const data = await res.json();
  return {
    success: true,
    postUrl: data.url,
    title: data.title,
    id: data.id,
  };
};
