/**
 * Google Gemini API Client (Multi-Key Vault + Per-Model Readiness + Auto-Failover)
 * Uses user's free BYOK keys from Google AI Studio (aistudio.google.com/apikey) at $0.00 cost.
 */

export interface GeminiGenerateOptions {
  apiKey?: string;
  topic: string;
  keywords?: string[];
  type: 'blog-post' | 'social-post' | 'shorts-script' | 'news-article';
  tone?: string;
  wordCount?: number;
  language?: string;
  internalLinks?: string[];
  imageBase64?: { mimeType: string; data: string };
}

export interface GeminiModelInfo {
  id: string;
  displayName: string;
  description?: string;
  inputTokenLimit?: number;
  outputTokenLimit?: number;
}

export interface GeminiKeyModelStatus extends GeminiModelInfo {
  status: 'ready' | 'exhausted';
}

export interface SavedGeminiKeyEntry {
  id: string;
  apiKey: string;
  maskedKey: string;
  addedAt: string;
  lastUsedAt: string | null;
  postsToday: number;
  lastResetDate: string;
  models: GeminiKeyModelStatus[];
}

const GEMINI_MODEL_KEY = 'alphapost_gemini_model';
const GEMINI_MODELS_CACHE_KEY = 'alphapost_gemini_models_cache';
const GEMINI_KEYS_VAULT_KEY = 'alphapost_gemini_keys_vault';

export const DEFAULT_GEMINI_MODELS: GeminiModelInfo[] = [
  { id: 'gemini-3.8-flash', displayName: 'Gemini 3.8 Flash' },
  { id: 'gemini-3.8-pro', displayName: 'Gemini 3.8 Pro' },
  { id: 'gemini-3.7-flash', displayName: 'Gemini 3.7 Flash' },
  { id: 'gemini-3.6-flash', displayName: 'Gemini 3.6 Flash' },
  { id: 'gemini-3.5-flash', displayName: 'Gemini 3.5 Flash' },
  { id: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro' },
];

const todayIsoDate = (): string => new Date().toISOString().slice(0, 10);

export const maskGeminiKey = (rawKey: string): string => {
  const k = rawKey.trim();
  if (k.length <= 10) return `${k.slice(0, 3)}....${k.slice(-2)}`;
  return `${k.slice(0, 6)}....${k.slice(-4)}`;
};

export const getGeminiModel = (): string => {
  const saved = (localStorage.getItem(GEMINI_MODEL_KEY) || '').trim();
  if (!saved || saved === 'gemini-2.5-flash' || saved === 'gemini-1.5-flash') {
    return 'gemini-3.8-flash';
  }
  return saved;
};

export const setGeminiModel = (modelId: string): void => {
  if (modelId.trim()) {
    localStorage.setItem(GEMINI_MODEL_KEY, modelId.trim());
  }
};

export const loadSavedGeminiKeys = (): SavedGeminiKeyEntry[] => {
  const today = todayIsoDate();
  try {
    const raw = localStorage.getItem(GEMINI_KEYS_VAULT_KEY);
    if (raw) {
      const parsed: SavedGeminiKeyEntry[] = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((entry) => {
          if (entry.lastResetDate !== today) {
            return {
              ...entry,
              postsToday: 0,
              lastResetDate: today,
              models: (entry.models || []).map((m) => ({ ...m, status: 'ready' })),
            };
          }
          return entry;
        });
      }
    }
  } catch {
    // fall through
  }

  // Migrate legacy single key if present
  const legacyKey = (localStorage.getItem('alphapost_gemini_key') || '').trim();
  if (legacyKey) {
    const migrated: SavedGeminiKeyEntry = {
      id: `gkey-${Date.now()}`,
      apiKey: legacyKey,
      maskedKey: maskGeminiKey(legacyKey),
      addedAt: new Date().toISOString(),
      lastUsedAt: null,
      postsToday: 0,
      lastResetDate: today,
      models: DEFAULT_GEMINI_MODELS.map((m) => ({ ...m, status: 'ready' })),
    };
    saveGeminiKeys([migrated]);
    return [migrated];
  }
  return [];
};

export const saveGeminiKeys = (keys: SavedGeminiKeyEntry[]): void => {
  localStorage.setItem(GEMINI_KEYS_VAULT_KEY, JSON.stringify(keys));
  if (keys.length > 0) {
    localStorage.setItem('alphapost_gemini_key', keys[0].apiKey);
  } else {
    localStorage.removeItem('alphapost_gemini_key');
  }
};

export const getGeminiKey = (overrideKey?: string): string => {
  if (overrideKey?.trim()) return overrideKey.trim();
  const keys = loadSavedGeminiKeys();
  if (keys.length > 0) return keys[0].apiKey;
  return (localStorage.getItem('alphapost_gemini_key') || '').trim();
};

export const getCachedGeminiModels = (): GeminiModelInfo[] => {
  const keys = loadSavedGeminiKeys();
  if (keys.length > 0 && keys[0].models?.length > 0) {
    return keys[0].models;
  }
  try {
    const raw = localStorage.getItem(GEMINI_MODELS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_GEMINI_MODELS;
};

export const fetchAvailableGeminiModels = async (overrideKey?: string): Promise<GeminiModelInfo[]> => {
  const apiKey = getGeminiKey(overrideKey);
  if (!apiKey) {
    throw new Error('Please enter your Google Gemini API Key first.');
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to verify Gemini key (${res.status})`);
  }

  const data = await res.json();
  const rawModels: any[] = Array.isArray(data.models) ? data.models : [];

  const usable: GeminiModelInfo[] = rawModels
    .filter(
      (m) =>
        typeof m.name === 'string' &&
        (m.name.includes('gemini') || m.name.includes('gemma')) &&
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        !m.name.includes('embedding') &&
        !m.name.includes('imagen') &&
        !m.name.includes('tts') &&
        !m.name.includes('robotics')
    )
    .map((m) => ({
      id: m.name.replace(/^models\//, ''),
      displayName: m.displayName || m.name.replace(/^models\//, ''),
      description: m.description,
      inputTokenLimit: m.inputTokenLimit,
      outputTokenLimit: m.outputTokenLimit,
    }))
    .sort((a, b) => {
      const score = (id: string) => {
        let s = 0;
        if (id.includes('3.8')) s += 600;
        else if (id.includes('3.7')) s += 550;
        else if (id.includes('3.6')) s += 500;
        else if (id.includes('3.5')) s += 450;
        else if (id.includes('3')) s += 400;
        else if (id.includes('2.5')) s += 300;
        else if (id.includes('2.0')) s += 200;
        else if (id.includes('1.5')) s += 100;
        if (id.includes('pro')) s += 50;
        if (id.includes('flash') && !id.includes('lite')) s += 30;
        if (id.includes('lite')) s += 15;
        if (id.includes('latest')) s += 10;
        if (id.includes('exp') || id.includes('preview')) s -= 5;
        return s;
      };
      return score(b.id) - score(a.id);
    });

  if (usable.length === 0) {
    throw new Error('No generateContent-compatible Gemini models were returned for this key.');
  }

  localStorage.setItem(GEMINI_MODELS_CACHE_KEY, JSON.stringify(usable));
  return usable;
};

export const addAndVerifyGeminiKeys = async (
  rawInput: string
): Promise<{ added: SavedGeminiKeyEntry[]; errors: string[] }> => {
  const candidates = Array.from(
    new Set(
      rawInput
        .split(/[\n,\s]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 16)
    )
  );

  if (candidates.length === 0) {
    throw new Error('Paste at least one valid Google AI Studio key.');
  }

  const existing = loadSavedGeminiKeys();
  const added: SavedGeminiKeyEntry[] = [];
  const errors: string[] = [];
  const today = todayIsoDate();

  for (const apiKey of candidates) {
    if (existing.some((k) => k.apiKey === apiKey) || added.some((k) => k.apiKey === apiKey)) {
      errors.push(`${maskGeminiKey(apiKey)}: already saved`);
      continue;
    }
    try {
      const models = await fetchAvailableGeminiModels(apiKey);
      added.push({
        id: `gkey-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        apiKey,
        maskedKey: maskGeminiKey(apiKey),
        addedAt: new Date().toISOString(),
        lastUsedAt: null,
        postsToday: 0,
        lastResetDate: today,
        models: models.map((m) => ({ ...m, status: 'ready' })),
      });
    } catch (err: any) {
      errors.push(`${maskGeminiKey(apiKey)}: ${err.message || 'Verification failed'}`);
    }
  }

  if (added.length > 0) {
    const merged = [...existing, ...added];
    saveGeminiKeys(merged);
  }
  return { added, errors };
};

export const refreshGeminiKeyModels = async (keyId: string): Promise<SavedGeminiKeyEntry[]> => {
  const keys = loadSavedGeminiKeys();
  const target = keys.find((k) => k.id === keyId);
  if (!target) return keys;
  const models = await fetchAvailableGeminiModels(target.apiKey);
  const updated = keys.map((k) =>
    k.id === keyId
      ? { ...k, models: models.map((m) => ({ ...m, status: 'ready' as const })) }
      : k
  );
  saveGeminiKeys(updated);
  return updated;
};

export const removeGeminiKey = (keyId: string): SavedGeminiKeyEntry[] => {
  const next = loadSavedGeminiKeys().filter((k) => k.id !== keyId);
  saveGeminiKeys(next);
  return next;
};

export const getNextResetDisplay = (): string => {
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 8, 0, 0));
  return next.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

export const generateRawWithGemini = async (
  prompt: string,
  options?: { apiKey?: string; model?: string; imageBase64?: { mimeType: string; data: string }; temperature?: number }
): Promise<string> => {
  const vaultKeys = loadSavedGeminiKeys();
  const overrideKey = options?.apiKey?.trim();
  const keysToTry: SavedGeminiKeyEntry[] = overrideKey
    ? [
        {
          id: 'override',
          apiKey: overrideKey,
          maskedKey: maskGeminiKey(overrideKey),
          addedAt: new Date().toISOString(),
          lastUsedAt: null,
          postsToday: 0,
          lastResetDate: todayIsoDate(),
          models: [{ id: (options?.model || getGeminiModel()).replace(/^models\//, ''), displayName: options?.model || getGeminiModel(), status: 'ready' }],
        },
      ]
    : vaultKeys;

  if (keysToTry.length === 0) {
    throw new Error('Google Gemini API Key is missing. Please add your free key in Studio → Accounts.');
  }

  const preferredModel = (options?.model || getGeminiModel()).replace(/^models\//, '');
  const parts: any[] = [{ text: prompt }];
  if (options?.imageBase64) {
    parts.push({
      inline_data: {
        mime_type: options.imageBase64.mimeType,
        data: options.imageBase64.data,
      },
    });
  }

  let lastError = 'Gemini generation failed';

  for (const keyEntry of keysToTry) {
    const readyIds = keyEntry.models.filter((m) => m.status === 'ready').map((m) => m.id);
    const candidateModels = Array.from(
      new Set([preferredModel, 'gemini-3.8-flash', ...readyIds].filter(Boolean))
    );

    for (const modelId of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${keyEntry.apiKey}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: options?.temperature ?? 0.7,
            topP: 0.95,
            maxOutputTokens: 4096,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (keyEntry.id !== 'override') {
          const updatedVault = loadSavedGeminiKeys().map((k) =>
            k.id === keyEntry.id
              ? { ...k, lastUsedAt: new Date().toISOString(), postsToday: k.postsToday + 1 }
              : k
          );
          saveGeminiKeys(updatedVault);
        }
        return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      }

      const errorData = await response.json().catch(() => ({}));
      const msg = errorData.error?.message || `Gemini API error: ${response.statusText}`;
      lastError = msg;

      const lowerMsg = msg.toLowerCase();
      const isTemporaryOverload =
        response.status === 503 ||
        response.status === 500 ||
        response.status === 502 ||
        response.status === 504 ||
        lowerMsg.includes('high demand') ||
        lowerMsg.includes('overloaded') ||
        lowerMsg.includes('unavailable') ||
        lowerMsg.includes('capacity') ||
        lowerMsg.includes('try again');

      const isModelQuotaOrUnavailable =
        response.status === 429 ||
        response.status === 404 ||
        lowerMsg.includes('quota') ||
        lowerMsg.includes('rate') ||
        lowerMsg.includes('no longer available') ||
        lowerMsg.includes('not found');

      if (isTemporaryOverload) {
        // Model is temporarily overloaded — skip to the next model/key without marking it permanently exhausted
        continue;
      }

      if (isModelQuotaOrUnavailable && keyEntry.id !== 'override') {
        const updatedVault = loadSavedGeminiKeys().map((k) =>
          k.id === keyEntry.id
            ? {
                ...k,
                models: k.models.map((m) => (m.id === modelId ? { ...m, status: 'exhausted' as const } : m)),
              }
            : k
        );
        saveGeminiKeys(updatedVault);
        continue;
      }

      if (!isModelQuotaOrUnavailable) {
        throw new Error(msg);
      }
    }
  }

  throw new Error(lastError);
};

export const generateWithGemini = async (options: GeminiGenerateOptions): Promise<string> => {
  let prompt = '';
  const langClause = options.language && options.language !== 'English' ? `Write strictly in ${options.language}.` : '';
  const linksClause =
    options.internalLinks && options.internalLinks.length > 0
      ? `Naturally weave in 2 HTML <a> internal links to: ${options.internalLinks.slice(0, 2).join(' and ')}.`
      : '';

  if (options.type === 'blog-post') {
    prompt = `You are a human SEO writer. Write a structured ${options.wordCount || 1200}+ word blog article about: "${options.topic}".
Keywords to include naturally: ${options.keywords?.join(', ') || 'none'}.
${langClause}
${linksClause}

STRICT HUMANIZED WRITING RULES:
1. NEVER use em-dashes (—) or banned AI clichés: "delve", "leverage", "testament to", "pivotal", "in today's fast-paced digital world", "revolutionize", or "in conclusion".
2. Format strictly as valid clean HTML body markup (<h2>, <h3>, <p>, <ul>, <li>, <blockquote> — no <html>/<body> wrapper).
3. Start with a direct 45-word answer blockquote, vary sentence rhythm (4-word punches followed by factual explanations), and finish with 3 real FAQ <h3> questions.`;
  } else if (options.type === 'shorts-script') {
    prompt = options.topic.startsWith('Evaluate') || options.topic.startsWith('Generate')
      ? options.topic
      : `Create a viral 60-second short video script about: "${options.topic}".
Output ONLY valid raw JSON (no markdown code fences) with keys:
- "hook": scroll-stopping 3-second opening sentence
- "scenes": array of 5 scenes with "timestamp", "visualDescription", "narrationText"
- "callToAction": closing hook
- "hashtags": array of 6 viral hashtags.`;
  } else if (options.type === 'social-post') {
    prompt = `${options.topic}`;
  } else {
    prompt = `Write a fresh journalistic news article in inverted-pyramid format covering: "${options.topic}". ${langClause} Output clean HTML markup with <h2> subheadings, 5 W's lead paragraph, and zero AI clichés.`;
  }

  return generateRawWithGemini(prompt, {
    apiKey: options.apiKey,
    imageBase64: options.imageBase64,
  });
};

/**
 * Generates an editorial AI image using the user's Gemini API key(s).
 * Returns a data URL (image/png or image/jpeg) or null if image generation is unavailable.
 */
export const generateAiImageWithGemini = async (
  prompt: string,
  apiKeyOverride?: string
): Promise<string | null> => {
  const vault = loadSavedGeminiKeys();
  const keys = apiKeyOverride?.trim()
    ? [apiKeyOverride.trim()]
    : vault.map((k) => k.apiKey).filter(Boolean);

  if (keys.length === 0) return null;

  const imageModels = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
  const cleanPrompt = `Create a photorealistic, high-resolution editorial photograph (no text overlays, no watermarks, 16:9 widescreen) illustrating: ${prompt}`;

  for (const key of keys) {
    for (const modelId of imageModels) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: cleanPrompt }] }],
              generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
            }),
          }
        );
        if (!res.ok) continue;
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        for (const p of parts) {
          if (p?.inlineData?.data) {
            const mime = p.inlineData.mimeType || 'image/png';
            return `data:${mime};base64,${p.inlineData.data}`;
          }
        }
      } catch {
        // Try next image model / key
      }
    }
  }
  return null;
};
