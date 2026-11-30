# AlphaPost 100% Free Full-Stack Deployment Blueprint (Zero Credit Card)

This stack runs **Frontend + Backend + NoSQL Database + 24/7 Crons** completely free without requiring a credit card.

---

## Stack Recommendation Summary

| Layer | Best Free Provider (No Card Needed) | Tier Limits & Notes | Ready Config |
| :--- | :--- | :--- | :--- |
| **Frontend (SPA)** | **Cloudflare Pages** (Best for static Vite apps) or **Vercel Hobby** / **Netlify Free** | Unlimited bandwidth & free custom domains + SSL on Cloudflare Pages | `dist/`, `vercel.json`, `netlify.toml`, `public/_redirects` |
| **Backend API** | **Render (Free Web Service)** | Card-free Node.js/Express hosting from GitHub (sleeps after 15 mins idle) | `render.yaml`, `server/index.js` |
| **NoSQL Database** | **MongoDB Atlas (M0 Free Tier)** | Forever-free 512 MB shared MongoDB cluster (no card required) | `MONGODB_URI` in `server/.env.example` |
| **24/7 Crons** | **GitHub Actions** | 2,000 free Linux minutes/month (~4,000 automated runs) | `.github/workflows/auto-publish.yml`, `scripts/publish-engine.js` |

*(Note: Platforms like Koyeb now require a credit card pre-authorization; Render + Cloudflare Pages/Vercel + MongoDB Atlas M0 remains cleanly card-free.)*

---

## Step 1: Create Free MongoDB Atlas M0 Database (2 mins)

1. Sign up free at **mongodb.com/cloud/atlas** (no credit card).
2. Create an **M0 FREE** cluster -> create database user (`username` + `password`).
3. Under **Network Access**, click **Add IP Address** -> **Allow Access From Anywhere (`0.0.0.0/0`)** so Render can connect.
4. Click **Connect -> Drivers** and copy your `MONGODB_URI` string (`mongodb+srv://...`).

---

## Step 2: Deploy Free Node.js Backend on Render (3 mins)

1. Push this repository to GitHub (`git init`, `git add .`, `git commit -m "Initial AlphaPost studio"`, push to GitHub).
2. Sign in to **render.com** with GitHub (no card required).
3. Click **New -> Web Service** (or **Blueprint** using the included `render.yaml`):
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
   - **Plan**: `Free`
4. Add Environment Variable:
   - `MONGODB_URI`: paste your MongoDB Atlas M0 connection string.
5. Deploy and copy your live Render URL (e.g. `https://alphapost-backend.onrender.com`).

---

## Step 3: Deploy Free Frontend on Cloudflare Pages or Vercel (2 mins)

### Option A: Cloudflare Pages (Recommended — Unlimited Bandwidth)
1. Sign up at **dash.cloudflare.com** -> **Workers & Pages -> Create -> Pages -> Connect GitHub Repo**.
2. Set:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Deploy (supports SPA fallback automatically + free custom domain SSL).

### Option B: Vercel Hobby / Netlify Free
- **Vercel**: Import GitHub repo (`vercel.json` is already configured).
- **Netlify**: Import GitHub repo (`netlify.toml` and `public/_redirects` are already configured), OR drag-and-drop the built `dist/` folder directly to `app.netlify.com/drop`!

---

## Step 4: Connect Frontend to Backend & Enable 24/7 Crons

1. Open your live Frontend URL -> navigate to **`/dashboard/accounts`**.
2. Paste your Render backend URL into **Free Render Backend URL** -> click **Save All Credentials**.
   - This unlocks `/api/fetch-url` (CORS-free live auditing in AEO Checker, Blogger feed fetching, & Website-to-Social) and `/api/autosuggest` + MongoDB persistence!
3. Add GitHub Secrets (`Settings -> Secrets and variables -> Actions`) if using the 24/7 Blogger + Bluesky cron (`GEMINI_API_KEY`, `BLOGGER_BLOG_ID`, `BLOGGER_SITE_URL`, `BLOGGER_ACCESS_TOKEN`, `BLUESKY_HANDLE`, `BLUESKY_APP_PASSWORD`).
