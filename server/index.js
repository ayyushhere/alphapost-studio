import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// In-Memory Fallback Store (Works cleanly on Render even before MongoDB URI is added)
let inMemoryJobs = [
  {
    id: 'job-1',
    title: 'Blogger Auto-Post Queue',
    description: 'Automated Gemini SEO post synced via GitHub Actions.',
    platform: 'blogger',
    completed: true,
    createdAt: new Date().toISOString(),
  },
];

let inMemoryNotes = [
  {
    id: 'note-1',
    content: '28 AlphaPost tools active. Zero recurring server fees.',
    status: 'Running 24/7',
    updatedAt: new Date().toISOString(),
  },
];

// Optional MongoDB Atlas (M0 Free Tier)
let isMongoConnected = false;
const MONGODB_URI = process.env.MONGODB_URI;

if (MONGODB_URI) {
  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      isMongoConnected = true;
      console.log('Connected to MongoDB Atlas');
    })
    .catch((err) => {
      console.warn('MongoDB unavailable, using in-memory store:', err.message);
    });
}

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  platform: { type: String, default: 'blogger' },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const NoteSchema = new mongoose.Schema({
  content: { type: String, required: true },
  status: { type: String, default: 'Running 24/7' },
  updatedAt: { type: Date, default: Date.now },
});

const JobModel = mongoose.models.Job || mongoose.model('Job', JobSchema);
const NoteModel = mongoose.models.Note || mongoose.model('Note', NoteSchema);

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    app: 'AlphaPost BYOK API',
    database: isMongoConnected ? 'MongoDB Atlas' : 'In-Memory Store',
    timestamp: new Date().toISOString(),
  });
});

// Live Raw URL Fetch Proxy (supports AEO Checker, Website-to-Social, News Maker without CORS issues)
app.get('/api/fetch-url', async (req, res) => {
  const targetUrl = String(req.query.url || '');
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    return res.status(400).json({ error: 'Valid http/https URL required' });
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'AlphaPost-AEO-Auditor/1.0 (+https://alphapost.io)',
        Accept: 'text/html,application/xhtml+xml,application/xml,text/plain;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(9000),
    });
    const content = await response.text();
    res.json({ ok: response.ok, status: response.status, content });
  } catch (err) {
    res.status(502).json({ error: 'Target fetch failed', details: err.message });
  }
});

// Live Google Autosuggest Proxy (supports Free AI Keyword Research Tool)
app.get('/api/autosuggest', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ suggestions: [] });

  try {
    const response = await fetch(
      `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    const data = await response.json();
    const suggestions = Array.isArray(data?.[1]) ? data[1] : [];
    res.json({ suggestions });
  } catch (err) {
    res.json({ suggestions: [] });
  }
});

// Jobs Queue Endpoints
app.get('/api/jobs', async (_req, res) => {
  try {
    if (isMongoConnected) {
      return res.json(await JobModel.find().sort({ createdAt: -1 }));
    }
    res.json(inMemoryJobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/jobs', async (req, res) => {
  try {
    const { title, description, platform } = req.body;
    if (!title) return res.status(400).json({ error: 'Title required' });

    if (isMongoConnected) {
      return res.status(201).json(await JobModel.create({ title, description, platform }));
    }
    const created = {
      id: `job-${Date.now()}`,
      title,
      description: description || '',
      platform: platform || 'blogger',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    inMemoryJobs.unshift(created);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Notes Sync
app.get('/api/notes', async (_req, res) => {
  if (isMongoConnected) {
    const note = await NoteModel.findOne().sort({ updatedAt: -1 });
    return res.json(note || inMemoryNotes[0]);
  }
  res.json(inMemoryNotes[0]);
});

app.post('/api/notes', async (req, res) => {
  const { content, status } = req.body;
  if (isMongoConnected) {
    return res.json(await NoteModel.create({ content, status }));
  }
  inMemoryNotes[0] = { id: `note-${Date.now()}`, content, status, updatedAt: new Date().toISOString() };
  res.json(inMemoryNotes[0]);
});

// Optional Gemini Proxy
app.post('/api/ai/generate', async (req, res) => {
  try {
    const { prompt, apiKey } = req.body;
    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) return res.status(400).json({ error: 'Gemini API key required' });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    res.json(await response.json());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`AlphaPost BYOK API Server running on port ${PORT}`);
});
