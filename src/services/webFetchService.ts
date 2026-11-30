/**
 * Web Fetch & Google Autosuggest Helper
 * Routes requests through optional Render backend proxy first, then falls back cleanly
 * to CORS-safe browser methods so all public tools run even on static Netlify/Vercel.
 */

export const getBackendBaseUrl = (): string => {
  return (
    localStorage.getItem('omnipost_backend_url') ||
    localStorage.getItem('alphapost_backend_url') ||
    (import.meta as any).env?.VITE_API_URL ||
    'https://alphapost-backend.onrender.com'
  ).replace(/\/+$/, '');
};

export const fetchRawTextSafe = async (targetUrl: string): Promise<string> => {
  const normalized = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`;
  const backend = getBackendBaseUrl();

  // 1. Try optional user-hosted backend proxy first
  if (backend) {
    try {
      const res = await fetch(`${backend}/api/fetch-url?url=${encodeURIComponent(normalized)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.content) return json.content;
      }
    } catch {
      // Fall through to CORS proxy fallback
    }
  }

  // 2. Direct browser fetch (works on CORS-enabled endpoints like Blogger JSON feeds / some RSS)
  try {
    const directRes = await fetch(normalized, { signal: AbortSignal.timeout(6000) });
    if (directRes.ok) {
      return await directRes.text();
    }
  } catch {
    // Expected for CORS-restricted external websites
  }

  // 3. Public CORS proxy fallback (static Netlify/Vercel compatible)
  const proxyUrls = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(normalized)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(normalized)}`,
  ];

  for (const proxyUrl of proxyUrls) {
    try {
      const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const txt = await res.text();
        if (txt && txt.length > 0) return txt;
      }
    } catch {
      continue;
    }
  }

  throw new Error('Could not fetch target URL directly due to CORS or host protections.');
};

export const fetchGoogleAutosuggest = async (query: string): Promise<string[]> => {
  const backend = getBackendBaseUrl();

  // 1. Try optional backend proxy first
  if (backend) {
    try {
      const res = await fetch(`${backend}/api/autosuggest?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          return data.suggestions;
        }
      }
    } catch {
      // fallback below
    }
  }

  // 2. JSONP script tag request directly to Google Autosuggest (100% client-side, bypasses CORS!)
  return new Promise((resolve) => {
    const callbackName = `gSuggestCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (script.parentNode) script.parentNode.removeChild(script);
      delete (window as any)[callbackName];
    };

    (window as any)[callbackName] = (data: any) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (Array.isArray(data) && Array.isArray(data[1])) {
        resolve(data[1].map((item: any) => String(item)));
      } else {
        resolve([]);
      }
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve([]);
    };

    script.src = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(
      query
    )}&callback=${callbackName}`;
    document.body.appendChild(script);

    setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve([]);
      }
    }, 3500);
  });
};
