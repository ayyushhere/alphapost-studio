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

export const getGeminiKey = (overrideKey?: string): string => {
  return (
    overrideKey ||
    localStorage.getItem('alphapost_gemini_key') ||
    ''
  ).trim();
};

export const generateRawWithGemini = async (
  prompt: string,
  options?: { apiKey?: string; imageBase64?: { mimeType: string; data: string }; temperature?: number }
): Promise<string> => {
  const apiKey = getGeminiKey(options?.apiKey);
  if (!apiKey) {
    throw new Error('Google Gemini API Key is missing. Please add your free key in Studio → Accounts.');
  }

  const parts: any[] = [{ text: prompt }];
  if (options?.imageBase64) {
    parts.push({
      inline_data: {
        mime_type: options.imageBase64.mimeType,
        data: options.imageBase64.data,
      },
    });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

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

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Gemini API error: ${response.statusText}`);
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
