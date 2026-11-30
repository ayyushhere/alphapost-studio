/**
 * WordPress REST API v2 Client
 * Connects natively using Application Passwords — 0 plugins required.
 */

export interface WordPressCredentials {
  siteUrl: string;
  username: string;
  applicationPassword: string;
}

export interface WordPressCategory {
  id: number;
  name: string;
  count: number;
}

export interface PublishWordPressOptions extends WordPressCredentials {
  title: string;
  content: string; // HTML
  status?: 'publish' | 'draft';
  categories?: number[];
  tags?: number[];
}

const normalizeWpUrl = (siteUrl: string): string => {
  let baseUrl = siteUrl.trim().replace(/\/+$/, '');
  if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
    baseUrl = `https://${baseUrl}`;
  }
  return baseUrl;
};

const makeBasicAuth = (username: string, appPassword: string): string =>
  'Basic ' + btoa(`${username}:${appPassword.replace(/\s+/g, '')}`);

export const testWordPressConnection = async (creds: WordPressCredentials) => {
  const baseUrl = normalizeWpUrl(creds.siteUrl);
  const res = await fetch(`${baseUrl}/wp-json/wp/v2/users/me`, {
    headers: { Authorization: makeBasicAuth(creds.username, creds.applicationPassword) },
  });

  if (!res.ok) {
    throw new Error(
      `WordPress connection failed (${res.status}): Check Site URL, Username, and Application Password.`
    );
  }

  const user = await res.json();
  return {
    success: true,
    user: user.name || creds.username,
    siteUrl: baseUrl,
  };
};

export const fetchWordPressCategories = async (
  creds: WordPressCredentials
): Promise<WordPressCategory[]> => {
  const baseUrl = normalizeWpUrl(creds.siteUrl);
  const res = await fetch(`${baseUrl}/wp-json/wp/v2/categories?per_page=50`, {
    headers: { Authorization: makeBasicAuth(creds.username, creds.applicationPassword) },
  });

  if (!res.ok) {
    throw new Error('Could not fetch WordPress categories.');
  }

  const cats = await res.json();
  return Array.isArray(cats)
    ? cats.map((c: any) => ({ id: c.id, name: c.name, count: c.count || 0 }))
    : [];
};

export const publishToWordPress = async (options: PublishWordPressOptions) => {
  const baseUrl = normalizeWpUrl(options.siteUrl);

  const postData: Record<string, any> = {
    title: options.title,
    content: options.content,
    status: options.status || 'publish',
  };

  if (options.categories && options.categories.length > 0) {
    postData.categories = options.categories.slice(0, 3); // AlphaStudio spec: up to 3 categories per post
  }

  const res = await fetch(`${baseUrl}/wp-json/wp/v2/posts`, {
    method: 'POST',
    headers: {
      Authorization: makeBasicAuth(options.username, options.applicationPassword),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(postData),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `WordPress post creation error: ${res.statusText}`);
  }

  const created = await res.json();
  return {
    success: true,
    postUrl: created.link,
    title: created.title?.rendered || options.title,
    id: created.id,
  };
};
