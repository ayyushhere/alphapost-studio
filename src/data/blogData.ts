import { BlogPost } from '../types';

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'how-to-automate-blogger-with-github-actions-and-gemini',
    title: 'How to Automate Blogger with Free GitHub Actions & Gemini (Zero-Cost Setup)',
    excerpt: 'A complete step-by-step masterclass on setting up an automated publishing pipeline using Google Blogger API v3, GitHub scheduled crons, and Gemini 1.5 Flash.',
    author: 'Naveed Ali Shah',
    date: 'November 20, 2026',
    readTime: '8 min read',
    category: 'Blogging & Automation',
    content: `
## Why Pay $99/Month for Social & Blog Schedulers?

Most commercial automation tools charge massive recurring subscriptions. But if you understand how modern APIs work, you can run your entire publishing empire completely free of charge.

### The Zero-Cost Publishing Stack
1. **Google Gemini API**: Free tier provides 15 requests per minute and up to 1,500 requests every single day.
2. **GitHub Actions**: Every free GitHub account receives 2,000 runner minutes each month. Running a lightweight cron script takes less than 30 seconds.
3. **Google Blogger API v3**: Allows direct programmatic publishing of fully formatted HTML posts with labels and custom permalinks.

---

## Step 1: Getting Your Free Gemini API Key
Head over to Google AI Studio, sign in with your Google account, and click **Create API Key**.

> **Pro Tip**: Set a \$1 spending budget alert in your Google Cloud Billing console so you never accidentally exceed the generous free limits.

---

## Step 2: Configuring GitHub Actions Cron
Create a repository with a \`.github/workflows/auto-post.yml\` configuration:

\`\`\`yaml
name: Auto Post Cron
on:
  schedule:
    - cron: '0 */6 * * *' # Runs every 6 hours
  workflow_dispatch:

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run AlphaStudio Engine
        env:
          GEMINI_API_KEY: \${{ secrets.GEMINI_API_KEY }}
          BLOGGER_BLOG_ID: \${{ secrets.BLOGGER_BLOG_ID }}
        run: node scripts/publish.js
\`\`\`

---

## Step 3: Humanizing AI Output
Avoid generic AI introductions like "In today's fast-paced digital world...". Instead, train your prompt to jump straight into immediate actionable solutions with concrete facts and numbers.
    `
  },
  {
    id: 'post-2',
    slug: 'the-complete-aeo-checklist-for-ai-search-engines',
    title: 'The 18-Point AEO Checklist: How to Rank in Perplexity, Gemini, and ChatGPT Search',
    excerpt: 'Learn the new rules of Answer Engine Optimization (AEO). How to format your articles so LLMs cite your website as the primary source.',
    author: 'Elena Rostova',
    date: 'November 15, 2026',
    readTime: '6 min read',
    category: 'SEO & Growth',
    content: `
## The Shift from Traditional SEO to AEO

Search behavior has fundamentally evolved. Users no longer just click blue links; they ask conversational questions to AI assistants that synthesize answers directly.

### The Core 18 AEO Checkpoints:
1. **Direct Answer Block**: The primary query must be answered in 40-60 words within the first 100 words of the page.
2. **Entity Consistency**: Use clear, unambiguous entity definitions rather than vague pronouns.
3. **Structured Q&A Schema**: Implement valid FAQPage and HowTo JSON-LD schemas.
4. **Data Tables & Bulleted Syntheses**: LLMs strongly favor extracting tabular data and ordered lists.
5. **Freshness Indicators**: Explicit publication and update dates with verifiable citations.
    `
  },
  {
    id: 'post-3',
    slug: 'pinterest-affiliate-marketing-guide-2026',
    title: 'Pinterest Affiliate Marketing in 2026: 300k Monthly Visitors Without Spending a Dime',
    excerpt: 'How to use Pinterest as a visual search engine to funnel high-intent buyer traffic to your blogs, Adsterra monetization funnels, and affiliate links.',
    author: 'Ayesha Siddiqui',
    date: 'November 10, 2026',
    readTime: '7 min read',
    category: 'Affiliate Marketing',
    content: `
## Why Pinterest Beats Other Social Platforms for Bloggers

Unlike Instagram or TikTok where links are buried in bios, every single Pinterest Pin is an active, clickable hyperlink that sends users straight to your destination website.

### 3 Rules for High-Converting Pins
- **2:3 Vertical Ratio (1000 x 1500 px)**: Gives maximum screen real estate on mobile devices.
- **Bold Curiosity Overlay**: Text should be readable even on small mobile screens.
- **Drip Scheduling**: Do not post 20 pins in 10 minutes. Space them out 1-2 hours apart using automated queues.
    `
  }
];
