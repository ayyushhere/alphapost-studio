/**
 * AlphaPost Autonomous 24/7 Publishing Engine (alphapost-cron)
 * Executable by GitHub Actions cron workflows or directly via Node.js
 *
 * Zero-Cost Architecture:
 * - Google Gemini 1.5 Flash: 1,500 requests/day at $0.00
 * - GitHub Actions: 2,000 runner minutes/month (~4,000 scheduled runs at $0.00)
 * - Blogger API v3: Free publishing -> auto-returns live blog post URL
 * - Bluesky AT Protocol: Free cross-post with `app.bsky.embed.external` rich blog link card
 * - WordPress REST API v2 & Telegram Bot API: $0.00
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const BLOGGER_BLOG_ID = process.env.BLOGGER_BLOG_ID;
const BLOGGER_SITE_URL = process.env.BLOGGER_SITE_URL;
const BLOGGER_ACCESS_TOKEN = process.env.BLOGGER_ACCESS_TOKEN;
const WP_SITE_URL = process.env.WP_SITE_URL;
const WP_USERNAME = process.env.WP_USERNAME;
const WP_APP_PASSWORD = process.env.WP_APP_PASSWORD;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const BLUESKY_HANDLE = process.env.BLUESKY_HANDLE;
const BLUESKY_APP_PASSWORD = process.env.BLUESKY_APP_PASSWORD;
const TARGET_PLATFORM = process.env.TARGET_PLATFORM || 'all';

const TOPIC_ROTATION = [
  "10 Best Adsterra Ad Formats for Maximum CTR and RPM",
  "How to Monetize WordPress with High-Yield Display Advertising",
  "Top 7 SEO Strategies for 2026 AI Search & Perplexity Citations",
  "Zero-Cost Creator Stacks: How to Automate Blogging with Free APIs",
  "Maximizing Mobile RPM: Direct Link and Social Bar Placement Guide",
  "Passive Income Playbook: Building a High-Traffic Niche Portal in 2026",
  "Anti-AI Detection Guide: Crafting Humanized Cadence in Technical Content"
];

async function generateArticle(topic) {
  console.log(`[AlphaPost] Synthesizing humanized article for: "${topic}"...`);

  if (!GEMINI_API_KEY) {
    console.log('[AlphaPost] GEMINI_API_KEY not set. Using built-in high-converting fallback template.');
    return {
      title: topic,
      content: `<h2>Executive Summary</h2><p>Maximizing online publisher earnings requires transitioning away from high-cost recurring SaaS tools towards sovereign, zero-cost developer APIs. In this guide, we break down actionable steps to build uncapped distribution.</p><h2>1. The Power of Sovereign APIs</h2><p>Google AI Studio provides 1,500 free requests per day on Gemini 1.5 Flash. Pairing this with GitHub Actions crons allows independent creators to publish 24/7 without infrastructure bills.</p><h2>Frequently Asked Questions</h2><h3>What are the hosting costs?</h3><p>Zero dollars. Google Cloud, Cloudflare Pages / Vercel, Render, MongoDB Atlas M0, and GitHub Actions provide free tiers.</p>`,
      summary: `New Guide: "${topic}". Automated with AlphaPost BYOK Engine.`
    };
  }

  const prompt = `Write a comprehensive, humanized 1,200+ word SEO blog post about: "${topic}".
STRICT RULES:
1. Never use em-dashes or AI clichés ("delve", "leverage", "testament to", "in conclusion").
2. Format exclusively in clean HTML markup (<h2>, <h3>, <p>, <ul>, <li> tags).
3. Include an executive summary blockquote and a 3-question FAQ section.`;

  const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${GEMINI_API_KEY}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 4096 }
    })
  });

  if (!res.ok) throw new Error(`Gemini API Error: ${await res.text()}`);

  const data = await res.json();
  const html = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return {
    title: topic,
    content: html,
    summary: `Fresh SEO Post: "${topic}". Read the full breakdown:`
  };
}

async function publishToBlogger(article) {
  if (!BLOGGER_BLOG_ID) {
    console.log('[AlphaPost] Skipping Blogger: BLOGGER_BLOG_ID is not configured.');
    return null;
  }

  console.log(`[AlphaPost] Publishing to Blogger Blog ID: ${BLOGGER_BLOG_ID}...`);
  if (!BLOGGER_ACCESS_TOKEN) {
    console.log('[AlphaPost] (BLOGGER_ACCESS_TOKEN missing, skipping live API write)');
    return BLOGGER_SITE_URL || null;
  }

  const res = await fetch(`https://www.googleapis.com/blogger/v3/blogs/${BLOGGER_BLOG_ID}/posts/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${BLOGGER_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      kind: 'blogger#post',
      title: article.title,
      content: article.content,
      labels: ['Automated', 'Guides', 'AlphaPost']
    })
  });

  if (res.ok) {
    const json = await res.json();
    console.log(`[AlphaPost] ✓ Published to Blogger! Post URL: ${json.url}`);
    return json.url;
  }
  console.error(`[AlphaPost] Blogger API error: ${res.statusText}`);
  return null;
}

async function publishToWordPress(article) {
  if (!WP_SITE_URL || !WP_USERNAME || !WP_APP_PASSWORD) {
    console.log('[AlphaPost] Skipping WordPress: WP credentials not fully configured.');
    return null;
  }

  console.log(`[AlphaPost] Publishing to WordPress (${WP_SITE_URL})...`);
  const baseUrl = WP_SITE_URL.replace(/\/+$/, '');
  const authHeader = 'Basic ' + Buffer.from(`${WP_USERNAME}:${WP_APP_PASSWORD.replace(/\s+/g, '')}`).toString('base64');

  const res = await fetch(`${baseUrl}/wp-json/wp/v2/posts`, {
    method: 'POST',
    headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: article.title, content: article.content, status: 'publish' })
  });

  if (res.ok) {
    const json = await res.json();
    console.log(`[AlphaPost] ✓ Published to WordPress! Post URL: ${json.link}`);
    return json.link;
  }
  console.error(`[AlphaPost] WordPress API error: ${res.statusText}`);
  return null;
}

async function publishToBlueskyWithLink(article, blogPostUrl) {
  if (!BLUESKY_HANDLE || !BLUESKY_APP_PASSWORD) {
    console.log('[AlphaPost] Skipping Bluesky: BLUESKY_HANDLE or BLUESKY_APP_PASSWORD not configured.');
    return;
  }

  const targetUri = blogPostUrl || BLOGGER_SITE_URL;
  console.log(`[AlphaPost] Publishing to Bluesky (@${BLUESKY_HANDLE})${targetUri ? ` with link ${targetUri}` : ''}...`);

  const sessionRes = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: BLUESKY_HANDLE.trim().replace(/^@/, ''),
      password: BLUESKY_APP_PASSWORD.trim()
    })
  });

  if (!sessionRes.ok) {
    console.error(`[AlphaPost] Bluesky auth failed: ${sessionRes.statusText}`);
    return;
  }

  const session = await sessionRes.json();
  const baseText = `${article.title}\n\n${article.summary}`;
  const fullText = targetUri
    ? `${baseText.slice(0, Math.max(0, 295 - targetUri.length))}\n\n${targetUri}`.slice(0, 300)
    : baseText.slice(0, 300);

  const facets = [];
  if (targetUri && fullText.includes(targetUri)) {
    const preBytes = Buffer.byteLength(fullText.slice(0, fullText.indexOf(targetUri)), 'utf8');
    const urlBytes = Buffer.byteLength(targetUri, 'utf8');
    facets.push({
      index: { byteStart: preBytes, byteEnd: preBytes + urlBytes },
      features: [{ $type: 'app.bsky.richtext.facet#link', uri: targetUri }]
    });
  }

  const recordPayload = {
    $type: 'app.bsky.feed.post',
    text: fullText,
    facets: facets.length > 0 ? facets : undefined,
    createdAt: new Date().toISOString()
  };

  if (targetUri) {
    recordPayload.embed = {
      $type: 'app.bsky.embed.external',
      external: {
        uri: targetUri,
        title: article.title.slice(0, 140),
        description: article.summary.slice(0, 300)
      }
    };
  }

  const postRes = await fetch('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.accessJwt}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ repo: session.did, collection: 'app.bsky.feed.post', record: recordPayload })
  });

  if (postRes.ok) {
    const created = await postRes.json();
    console.log(`[AlphaPost] ✓ Published blog link card to Bluesky! AT URI: ${created.uri}`);
  } else {
    console.error(`[AlphaPost] Bluesky post failed: ${postRes.statusText}`);
  }
}

async function broadcastToTelegram(article, postUrl) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log('[AlphaPost] Skipping Telegram: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured.');
    return;
  }

  console.log(`[AlphaPost] Broadcasting to Telegram Channel (${TELEGRAM_CHAT_ID})...`);
  const linkLine = postUrl ? `\n\n<a href="${postUrl}">Read Full Article →</a>` : '';
  const msg = `⚡ <b>AlphaPost Autonomous Update</b>\n\n<b>${article.title}</b>\n\n${article.summary}${linkLine}`;

  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: msg, parse_mode: 'HTML' })
  });

  if (res.ok) console.log('[AlphaPost] ✓ Broadcasted to Telegram!');
}

async function main() {
  console.log('====================================================');
  console.log('⚡ AlphaPost Autonomous 24/7 Publishing Engine Started');
  console.log(`Time: ${new Date().toISOString()}`);
  console.log(`Target Platform: ${TARGET_PLATFORM}`);
  console.log('====================================================');

  const topicIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 4)) % TOPIC_ROTATION.length;
  const currentTopic = process.env.CUSTOM_TOPIC || TOPIC_ROTATION[topicIndex];

  try {
    const article = await generateArticle(currentTopic);
    let publishedUrl = null;

    if (TARGET_PLATFORM === 'all' || TARGET_PLATFORM === 'blogger') {
      publishedUrl = (await publishToBlogger(article)) || publishedUrl;
    }
    if (TARGET_PLATFORM === 'all' || TARGET_PLATFORM === 'wordpress') {
      publishedUrl = (await publishToWordPress(article)) || publishedUrl;
    }
    if (TARGET_PLATFORM === 'all' || TARGET_PLATFORM === 'bluesky') {
      await publishToBlueskyWithLink(article, publishedUrl);
    }
    if (TARGET_PLATFORM === 'all' || TARGET_PLATFORM === 'telegram') {
      await broadcastToTelegram(article, publishedUrl);
    }

    console.log('====================================================');
    console.log('✓ AlphaPost Autonomous Cycle Finished Cleanly ($0.00 cost)');
    console.log('====================================================');
    process.exit(0);
  } catch (err) {
    console.error('[AlphaPost] FATAL ERROR:', err);
    process.exit(1);
  }
}

main();
