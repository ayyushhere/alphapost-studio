/**
 * Google Gemini API Client (Text + Multimodal Vision)
 * Uses user's free BYOK key from Google AI Studio (15 RPM, 1,500 RPD at $0.00 cost).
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

const GEMINI_MODEL_KEY = 'alphapost_gemini_model';
const GEMINI_MODELS_CACHE_KEY = 'alphapost_gemini_models_cache';

export const DEFAULT_GEMINI_MODELS: GeminiModelInfo[] = [
  { id: 'gemini-3.8-flash', displayName: 'Gemini 3.8 Flash' },
  { id: 'gemini-3.8-pro', displayName: 'Gemini 3.8 Pro' },
  { id: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro' },
  { id: 'gemini-2.0-flash', displayName: 'Gemini 2.0 Flash' },
];

export const getGeminiKey = (overrideKey?: string): string => {
  return (
    overrideKey ||
    localStorage.getItem('alphapost_gemini_key') ||
    ''
  ).trim();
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

export const getCachedGeminiModels = (): GeminiModelInfo[] => {
  try {
    const raw = localStorage.getItem(GEMINI_MODELS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore cache parse errors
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
    throw new Error(err.error?.message || `Failed to fetch Gemini models (${res.status})`);
  }

  const data = await res.json();
  const rawModels: any[] = Array.isArray(data.models) ? data.models : [];

  const usable: GeminiModelInfo[] = rawModels
    .filter(
      (m) =>
        typeof m.name === 'string' &&
        m.name.includes('gemini') &&
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent')
    )
    .map((m) => ({
      id: m.name.replace(/^models\//, ''),
      displayName: m.displayName || m.name.replace(/^models\//, ''),
      description: m.description,
      inputTokenLimit: m.inputTokenLimit,
      outputTokenLimit: m.outputTokenLimit,
    }))
    .sort((a, b) => {
      // Prioritize Pro & newest versions at the top
      const score = (id: string) => {
        let s = 0;
        if (id.includes('3')) s += 400;
        else if (id.includes('2.5')) s += 300;
        else if (id.includes('2.0')) s += 200;
        else if (id.includes('1.5')) s += 100;
        if (id.includes('pro')) s += 50;
        if (id.includes('flash')) s += 20;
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

export const generateRawWithGemini = async (
  prompt: string,
  options?: { apiKey?: string; model?: string; imageBase64?: { mimeType: string; data: string }; temperature?: number }
): Promise<string> => {
  const apiKey = getGeminiKey(options?.apiKey);
  if (!apiKey) {
    throw new Error('Google Gemini API Key is missing. Please add your free key in Studio → Accounts.');
  }

  const modelId = (options?.model || getGeminiModel()).replace(/^models\//, '');
  const parts: any[] = [{ text: prompt }];
  if (options?.imageBase64) {
    parts.push({
      inline_data: {
        mime_type: options.imageBase64.mimeType,
        data: options.imageBase64.data,
      },
    });
  }

  const callModel = async (targetModel: string) => {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${apiKey}`;
    return fetch(endpoint, {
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
  };

  let response = await callModel(modelId);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const msg = errorData.error?.message || `Gemini API error: ${response.statusText}`;
    if (
      modelId !== 'gemini-3.8-flash' &&
      (msg.includes('no longer available') || msg.includes('not found') || response.status === 404)
    ) {
      response = await callModel('gemini-3.8-flash');
      if (response.ok) {
        setGeminiModel('gemini-3.8-flash');
        const fallbackData = await response.json();
        return fallbackData.candidates?.[0]?.content?.parts?.[0]?.text || '';
      }
    }
    throw new Error(msg);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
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
