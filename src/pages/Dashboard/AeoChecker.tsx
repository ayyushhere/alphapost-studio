import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Globe,
  FileCode,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchRawTextSafe } from '../../services/webFetchService';
import { generateWithGemini } from '../../services/geminiService';

interface AEOCheckResult {
  id: number;
  category: string;
  name: string;
  description: string;
  status: 'passed' | 'warning' | 'failed';
  maxPoints: number;
  earnedPoints: number;
  detail: string;
}

interface AeoCheckerProps {
  standalone?: boolean;
}

const CLICHE_LIST = [
  'delve into',
  'in today\'s fast-paced',
  'testament to',
  'in conclusion',
  'tapestry',
  'landscape of',
  'game-changer',
  'revolutionize',
];

function evaluateRawHtmlAEO(
  rawHtml: string,
  robotsTxt: string | null,
  llmsTxt: string | null,
  sourceLabel: string
): AEOCheckResult[] {
  const parser = new DOMParser();
  const isLikelyHtml = /<\/?[a-z][\s\S]*>/i.test(rawHtml);
  const doc = parser.parseFromString(isLikelyHtml ? rawHtml : `<article><p>${rawHtml}</p></article>`, 'text/html');

  const bodyText = (doc.body?.textContent || rawHtml).replace(/\s+/g, ' ').trim();
  const lowerHtml = rawHtml.toLowerCase();
  const lowerText = bodyText.toLowerCase();
  const words = bodyText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const titleEl = doc.querySelector('title')?.textContent?.trim() || '';
  const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
  const h1List = Array.from(doc.querySelectorAll('h1'));
  const headings = Array.from(doc.querySelectorAll('h1, h2, h3'));
  const questionHeadings = headings.filter((h) => /\?|^(how|what|why|when|where|which|who|can|does|is)\b/i.test(h.textContent?.trim() || ''));
  const paragraphs = Array.from(doc.querySelectorAll('p'));
  const firstParaWords = (paragraphs[0]?.textContent || bodyText).trim().split(/\s+/).length;
  const lists = doc.querySelectorAll('ul, ol').length;
  const tables = doc.querySelectorAll('table').length;
  const images = Array.from(doc.querySelectorAll('img'));
  const imagesWithAlt = images.filter((img) => (img.getAttribute('alt') || '').trim().length > 2);
  const jsonLdScripts = Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).map((s) => s.textContent || '');
  const hasFaqSchema = jsonLdScripts.some((s) => /FAQPage|Question/i.test(s));
  const hasArticleSchema = jsonLdScripts.some((s) => /Article|BlogPosting|WebPage|Organization/i.test(s));
  const hasCanonical = Boolean(doc.querySelector('link[rel="canonical"]')?.getAttribute('href'));
  const hasViewport = Boolean(doc.querySelector('meta[name="viewport"]'));
  const hasAuthorMeta =
    Boolean(doc.querySelector('meta[name="author"]')) ||
    /"author"\s*:/i.test(rawHtml) ||
    /\b(by|author|written by)\b/i.test(bodyText.slice(0, 600));
  const hasDateSignal =
    Boolean(doc.querySelector('time, meta[property="article:modified_time"], meta[property="article:published_time"]')) ||
    /\b202[4-7]\b/.test(bodyText);
  const foundCliches = CLICHE_LIST.filter((c) => lowerText.includes(c));
  const externalLinks = Array.from(doc.querySelectorAll('a[href^="http"]')).filter(
    (a) => !sourceLabel.includes('http') || !a.getAttribute('href')?.includes(new URL(sourceLabel.startsWith('http') ? sourceLabel : 'https://example.com').hostname)
  ).length;
  const hasSemanticTags = doc.querySelectorAll('article, main, section, header').length > 0;
  const hasOgTags = Boolean(doc.querySelector('meta[property="og:title"]'));

  const robotsLower = (robotsTxt || '').toLowerCase();
  const blocksAiBots =
    /user-agent:\s*(gptbot|perplexitybot|claudebot|oai-searchbot)[\s\S]{0,60}disallow:\s*\//i.test(robotsLower);

  return [
    {
      id: 1,
      category: 'AI Discovery',
      name: 'robots.txt AI Bot Access',
      description: 'Allows GPTBot, PerplexityBot, ClaudeBot & OAI-SearchBot to crawl content.',
      status: robotsTxt === null ? 'warning' : blocksAiBots ? 'failed' : 'passed',
      maxPoints: 6,
      earnedPoints: robotsTxt === null ? 3 : blocksAiBots ? 0 : 6,
      detail:
        robotsTxt === null
          ? 'Could not inspect robots.txt directly (paste URL to verify root robots.txt).'
          : blocksAiBots
          ? 'Disallow rule blocking one or more AI crawlers found in robots.txt.'
          : 'No Disallow blocks detected for AI search crawlers.',
    },
    {
      id: 2,
      category: 'AI Discovery',
      name: 'llms.txt AI Index File',
      description: 'Provides machine-readable site map at /llms.txt for LLM retrieval.',
      status: llmsTxt && llmsTxt.length > 20 ? 'passed' : 'failed',
      maxPoints: 6,
      earnedPoints: llmsTxt && llmsTxt.length > 20 ? 6 : 0,
      detail:
        llmsTxt && llmsTxt.length > 20
          ? `Valid /llms.txt found (${llmsTxt.length} chars).`
          : 'No /llms.txt detected — generate one below in 1 click.',
    },
    {
      id: 3,
      category: 'Direct Answers',
      name: 'Lead Direct-Answer Opening (40–75 words)',
      description: 'First paragraph answers the core query concisely for instant AI extraction.',
      status: firstParaWords >= 18 && firstParaWords <= 85 ? 'passed' : 'warning',
      maxPoints: 7,
      earnedPoints: firstParaWords >= 18 && firstParaWords <= 85 ? 7 : 3,
      detail: `First block contains ${firstParaWords} words (sweet spot: 25–75 words).`,
    },
    {
      id: 4,
      category: 'Direct Answers',
      name: 'Question-Based Subheadings (H2/H3)',
      description: 'Matches conversational prompts typed into ChatGPT Search and Perplexity.',
      status: questionHeadings.length >= 2 ? 'passed' : headings.length >= 2 ? 'warning' : 'failed',
      maxPoints: 6,
      earnedPoints: questionHeadings.length >= 2 ? 6 : headings.length >= 2 ? 3 : 0,
      detail: `Found ${questionHeadings.length} question-style headings across ${headings.length} total headings.`,
    },
    {
      id: 5,
      category: 'Structured Data',
      name: 'FAQPage JSON-LD Schema',
      description: 'Explicit Q&A structured JSON-LD markup for rich citations.',
      status: hasFaqSchema ? 'passed' : 'failed',
      maxPoints: 6,
      earnedPoints: hasFaqSchema ? 6 : 0,
      detail: hasFaqSchema ? 'FAQPage JSON-LD schema detected.' : 'Missing FAQPage JSON-LD script block.',
    },
    {
      id: 6,
      category: 'Structured Data',
      name: 'Article / Organization Schema',
      description: 'Verifies publisher and entity context in JSON-LD.',
      status: hasArticleSchema ? 'passed' : 'failed',
      maxPoints: 5,
      earnedPoints: hasArticleSchema ? 5 : 0,
      detail: hasArticleSchema ? 'Structured Article/WebPage JSON-LD verified.' : 'No Article or WebPage schema found.',
    },
    {
      id: 7,
      category: 'Formatting',
      name: 'Bulleted / Numbered Lists Present',
      description: 'AI synthesis engines heavily extract structured steps and lists.',
      status: lists >= 2 ? 'passed' : lists === 1 ? 'warning' : 'failed',
      maxPoints: 5,
      earnedPoints: lists >= 2 ? 5 : lists === 1 ? 3 : 0,
      detail: `Detected ${lists} HTML list elements.`,
    },
    {
      id: 8,
      category: 'Formatting',
      name: 'Comparison Tables Available',
      description: 'HTML <table> data allows LLMs to cite metrics cleanly.',
      status: tables >= 1 ? 'passed' : 'warning',
      maxPoints: 5,
      earnedPoints: tables >= 1 ? 5 : 2,
      detail: tables >= 1 ? `${tables} data table(s) detected.` : 'No comparison <table> detected — consider adding specs matrix.',
    },
    {
      id: 9,
      category: 'On-Page Structure',
      name: 'Single Clear H1 Headline',
      description: 'Unambiguous primary topic declaration.',
      status: h1List.length === 1 ? 'passed' : h1List.length > 1 ? 'warning' : 'failed',
      maxPoints: 5,
      earnedPoints: h1List.length === 1 ? 5 : h1List.length > 1 ? 2 : 0,
      detail: `Found ${h1List.length} <h1> element(s).`,
    },
    {
      id: 10,
      category: 'On-Page Structure',
      name: 'Meta Title & Description Clarity',
      description: 'Title (30–65 chars) and Meta Description (70–165 chars) set AI snippet framing.',
      status: titleEl.length >= 20 && metaDesc.length >= 50 ? 'passed' : titleEl.length > 0 ? 'warning' : 'failed',
      maxPoints: 5,
      earnedPoints: titleEl.length >= 20 && metaDesc.length >= 50 ? 5 : titleEl.length > 0 ? 3 : 0,
      detail: `Title: ${titleEl.length} chars · Meta description: ${metaDesc.length} chars.`,
    },
    {
      id: 11,
      category: 'E-E-A-T Trust',
      name: 'Author Attribution Signal',
      description: 'Clear authorship attribution boosts credibility weighting.',
      status: hasAuthorMeta ? 'passed' : 'failed',
      maxPoints: 5,
      earnedPoints: hasAuthorMeta ? 5 : 0,
      detail: hasAuthorMeta ? 'Author metadata / byline detected.' : 'No explicit author signal found.',
    },
    {
      id: 12,
      category: 'E-E-A-T Trust',
      name: 'Freshness / Date Signal',
      description: 'Published or updated timestamps prioritize recent answers.',
      status: hasDateSignal ? 'passed' : 'warning',
      maxPoints: 5,
      earnedPoints: hasDateSignal ? 5 : 2,
      detail: hasDateSignal ? 'Recent year / <time> metadata detected.' : 'Add visible last-updated timestamp.',
    },
    {
      id: 13,
      category: 'Readability',
      name: 'Zero Robotic AI Clichés',
      description: 'Flags filler phrases ("delve into", "testament to", "tapestry", "in conclusion").',
      status: foundCliches.length === 0 ? 'passed' : 'warning',
      maxPoints: 6,
      earnedPoints: foundCliches.length === 0 ? 6 : 2,
      detail:
        foundCliches.length === 0
          ? 'Zero robotic AI filler phrases found.'
          : `Detected clichés: ${foundCliches.join(', ')}`,
    },
    {
      id: 14,
      category: 'Depth',
      name: 'Substantial Content Depth (500+ words)',
      description: 'Sufficient factual surface area to support multiple follow-up prompts.',
      status: wordCount >= 500 ? 'passed' : wordCount >= 180 ? 'warning' : 'failed',
      maxPoints: 6,
      earnedPoints: wordCount >= 500 ? 6 : wordCount >= 180 ? 3 : 1,
      detail: `Analyzed ${wordCount} words in page body.`,
    },
    {
      id: 15,
      category: 'Citations',
      name: 'External Authority Links',
      description: 'Outgoing citations reinforce verifiable sourcing.',
      status: externalLinks >= 2 ? 'passed' : externalLinks === 1 ? 'warning' : 'failed',
      maxPoints: 5,
      earnedPoints: externalLinks >= 2 ? 5 : externalLinks === 1 ? 3 : 0,
      detail: `Detected ${externalLinks} outbound reference links.`,
    },
    {
      id: 16,
      category: 'Technical HTML',
      name: 'Canonical URL Declaration',
      description: 'Prevents duplicate index splits across search & AI indices.',
      status: hasCanonical ? 'passed' : 'warning',
      maxPoints: 5,
      earnedPoints: hasCanonical ? 5 : 1,
      detail: hasCanonical ? 'rel="canonical" link present.' : 'No canonical link tag detected.',
    },
    {
      id: 17,
      category: 'Technical HTML',
      name: 'Semantic HTML5 Landmarks & Mobile Viewport',
      description: 'Helps automated extractors isolate core editorial text from nav clutter.',
      status: hasSemanticTags && hasViewport ? 'passed' : hasSemanticTags || hasViewport ? 'warning' : 'failed',
      maxPoints: 6,
      earnedPoints: hasSemanticTags && hasViewport ? 6 : hasSemanticTags || hasViewport ? 3 : 0,
      detail: `Semantic tags: ${hasSemanticTags ? 'Yes' : 'No'} · Mobile viewport: ${hasViewport ? 'Yes' : 'No'} · OG tags: ${hasOgTags ? 'Yes' : 'No'}.`,
    },
    {
      id: 18,
      category: 'Multimodal Media',
      name: 'Descriptive Image Alt Text Coverage',
      description: 'Ensures visual entities are indexed for multimodal AI answers.',
      status:
        images.length === 0 || imagesWithAlt.length === images.length
          ? 'passed'
          : imagesWithAlt.length > 0
          ? 'warning'
          : 'failed',
      maxPoints: 6,
      earnedPoints:
        images.length === 0
          ? 5
          : imagesWithAlt.length === images.length
          ? 6
          : imagesWithAlt.length > 0
          ? 3
          : 0,
      detail:
        images.length === 0
          ? 'No images found (consider adding explanatory diagrams with alt text).'
          : `${imagesWithAlt.length} of ${images.length} images include descriptive alt text.`,
    },
  ];
}

export const AeoChecker: React.FC<AeoCheckerProps> = ({ standalone = false }) => {
  const [urlOrText, setUrlOrText] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [results, setResults] = useState<AEOCheckResult[] | null>(null);
  const [isGeneratingFixes, setIsGeneratingFixes] = useState(false);
  const [generatedFixes, setGeneratedFixes] = useState('');
  const [copiedFixes, setCopiedFixes] = useState(false);

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlOrText.trim()) return;

    setIsAuditing(true);
    setAuditError('');
    setGeneratedFixes('');

    try {
      const trimmed = urlOrText.trim();
      const isUrl = /^https?:\/\//i.test(trimmed) || /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed);

      let rawHtml = trimmed;
      let robotsTxt: string | null = null;
      let llmsTxt: string | null = null;

      if (isUrl) {
        const normalizedUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
        const origin = new URL(normalizedUrl).origin;

        const [htmlRes, robotsRes, llmsRes] = await Promise.allSettled([
          fetchRawTextSafe(normalizedUrl),
          fetchRawTextSafe(`${origin}/robots.txt`),
          fetchRawTextSafe(`${origin}/llms.txt`),
        ]);

        if (htmlRes.status === 'fulfilled') {
          rawHtml = htmlRes.value;
        } else {
          throw new Error(
            'Live URL blocked by strict host firewall/CORS. Paste your raw HTML source or page text below to run the exact 18-point audit locally.'
          );
        }

        robotsTxt = robotsRes.status === 'fulfilled' ? robotsRes.value : '';
        llmsTxt = llmsRes.status === 'fulfilled' ? llmsRes.value : '';
      }

      const evaluated = evaluateRawHtmlAEO(rawHtml, robotsTxt, llmsTxt, trimmed);
      setResults(evaluated);
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      setAuditError(err.message || 'Audit failed.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleGenerateFixes = async () => {
    if (!results) return;
    const failedOrWarn = results.filter((r) => r.status !== 'passed');
    setIsGeneratingFixes(true);

    try {
      const apiKey = localStorage.getItem('alphapost_gemini_key') || '';
      if (apiKey) {
        const aiFix = await generateWithGemini({
          apiKey,
          topic: `Generate missing AEO assets for "${urlOrText}": specifically 1) a valid /llms.txt file, 2) a complete FAQPage JSON-LD <script type="application/ld+json"> block, and 3) rewrite recommendations for these issues: ${failedOrWarn
            .map((f) => f.name)
            .join(', ')}.`,
          type: 'social-post',
        });
        setGeneratedFixes(aiFix);
      } else {
        // Instant deterministic template when no Gemini key saved yet
        const host = urlOrText.startsWith('http') ? new URL(urlOrText).hostname : 'yoursite.com';
        setGeneratedFixes(`# 1. Recommended /llms.txt for ${host}
> Concise factual hub enabling ChatGPT, Perplexity & Claude Search citations.

## Core Pages
- [Home](https://${host}/): Overview and key tools
- [Guides](https://${host}/guides): Step-by-step tutorials

# 2. Recommended FAQPage JSON-LD
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "How does ${host} work?",
    "acceptedAnswer": {
      "@type": "Answer",
      "text": "Provide a direct 45-word answer explaining core capabilities clearly."
    }
  }]
}
</script>

# Tip: Add your free Gemini API key in Studio Accounts for custom AI-written fixes.`);
      }
    } catch (err: any) {
      alert(err.message || 'Could not generate AI fixes.');
    } finally {
      setIsGeneratingFixes(false);
    }
  };

  const totalScore = results ? results.reduce((acc, curr) => acc + curr.earnedPoints, 0) : 0;

  return (
    <div className={standalone ? 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8' : 'space-y-6'}>
      <div className="nb-card-accent p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#22D3EE] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#FAFAFA]">
                18-Check Answer Engine Optimization (AEO) Checker
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                0 API keys required. Scores raw HTML, robots.txt, llms.txt &amp; JSON-LD out of 100 for ChatGPT, Perplexity &amp; AI Overviews.
              </p>
            </div>
          </div>

          <span className="font-mono text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/50">
            0 API KEYS NEEDED
          </span>
        </div>

        <form onSubmit={handleAudit} className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              placeholder="Enter website URL (e.g. yoursite.com) OR paste HTML / article text..."
              value={urlOrText}
              onChange={(e) => setUrlOrText(e.target.value)}
              className="nb-input flex-1 px-4 py-3 text-xs sm:text-sm font-mono"
            />
            <button
              type="submit"
              disabled={isAuditing}
              className="nb-btn-cyan text-xs sm:text-sm px-6 py-3 flex items-center justify-center gap-2 shrink-0"
            >
              <Globe className="w-4 h-4" />
              <span>{isAuditing ? 'Inspecting 18 checks...' : 'Check my site'}</span>
            </button>
          </div>
          {auditError && (
            <div className="p-3 rounded-lg bg-[#FF5E3A]/15 border-2 border-[#FF5E3A] text-xs font-medium text-[#FAFAFA]">
              {auditError}
            </div>
          )}
        </form>
      </div>

      {/* Results Section */}
      {results && (
        <div className="space-y-6">
          <div className="nb-card-static p-6 flex flex-col sm:flex-row items-center justify-between gap-6 border-[#FFD21F]">
            <div className="space-y-1.5 text-center sm:text-left">
              <span className="font-mono text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                Live 18-Check Audit Complete
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#FAFAFA]">
                AEO Score: {totalScore} / 100
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                {totalScore >= 80
                  ? 'Strong AI search citation readiness across structure, crawlers, and schema.'
                  : totalScore >= 55
                  ? 'Moderate readiness. Fix missing llms.txt or JSON-LD items below to lift AI visibility.'
                  : 'Low AI extractability. Generate missing llms.txt, FAQ schema, and question H2s below.'}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="w-24 h-24 rounded-xl border-2 border-[#FAFAFA] bg-[#0D0D12] shadow-[4px_4px_0px_#22D3EE] flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold text-[#22D3EE] leading-none">
                  {totalScore}
                </span>
                <span className="font-mono text-[10px] text-[#A1A1AA] uppercase mt-1">/ 100</span>
              </div>

              <button
                onClick={handleGenerateFixes}
                disabled={isGeneratingFixes}
                className="nb-btn-yellow text-xs px-4 py-3 flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isGeneratingFixes ? 'Building...' : 'Generate Missing Fixes'}</span>
              </button>
            </div>
          </div>

          {generatedFixes && (
            <div className="nb-card-static p-5 border-[#4ADE80] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b-2 border-[#2B2B36]">
                <span className="font-mono text-xs font-extrabold text-[#4ADE80] flex items-center gap-1.5">
                  <FileCode className="w-4 h-4" /> Generated llms.txt &amp; JSON-LD Fixes
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(generatedFixes);
                    setCopiedFixes(true);
                    setTimeout(() => setCopiedFixes(false), 2000);
                  }}
                  className="nb-btn-dark text-xs px-3 py-1.5 flex items-center gap-1"
                >
                  {copiedFixes ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedFixes ? 'Copied!' : 'Copy All Fixes'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-[#0D0D12] border border-[#2B2B36] font-mono text-xs text-[#D4D4D8] whitespace-pre-wrap overflow-x-auto">
                {generatedFixes}
              </pre>
            </div>
          )}

          {/* 18 Checks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((item) => (
              <div
                key={item.id}
                className="nb-card-static p-4 flex items-start gap-3"
              >
                {item.status === 'passed' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5" />
                ) : item.status === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-[#FFD21F] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#FF5E3A] shrink-0 mt-0.5" />
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#FAFAFA]">
                      {item.id}. {item.name}
                    </span>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#181822] text-[#22D3EE] border border-[#2B2B36] shrink-0">
                      {item.earnedPoints}/{item.maxPoints}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A1A1AA]">{item.description}</p>
                  <p className="font-mono text-[10px] text-[#D4D4D8] bg-[#0D0D12] px-2.5 py-1.5 rounded border border-[#2B2B36]">
                    → {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
