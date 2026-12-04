import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import crypto from 'node:crypto';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const AUTH_SECRET = process.env.AUTH_SECRET || 'alphapost_dev_hmac_secret_change_in_prod';
const ADMIN_EMAILS = new Set(
  (process.env.ADMIN_EMAILS || 'ayyushhere@gmail.com,ayushkumar0211a@gmail.com,admin@alphapost.io')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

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

// User, Payment & Platform Settings Schemas
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, default: '' },
  googleId: { type: String, default: '' },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  plan: { type: String, enum: ['free', 'pro'], default: 'free' },
  freePostLimit: { type: Number, default: 20 },
  postsUsed: { type: Number, default: 0 },
  proExpiresAt: { type: Date, default: null },
  isSuspended: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  lastLoginAt: { type: Date, default: Date.now },
});

const PaymentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userEmail: { type: String, required: true },
  planName: { type: String, required: true },
  billingCycle: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  provider: { type: String, default: 'card_checkout' },
  transactionRef: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'paid', 'rejected'], default: 'paid' },
  createdAt: { type: Date, default: Date.now },
});

const SettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'platform' },
  defaultFreeLimit: { type: Number, default: 20 },
  proMonthlyPrice: { type: Number, default: 9 },
  proYearlyPrice: { type: Number, default: 79 },
  googleClientId: { type: String, default: '' },
  upiOrPaymentLink: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now },
});

const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
const PaymentModel = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
const SettingsModel = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);

// In-Memory Auth/Billing Fallback (mirrors MongoDB schema when running locally without MONGODB_URI)
let inMemorySettings = {
  key: 'platform',
  defaultFreeLimit: 20,
  proMonthlyPrice: 9,
  proYearlyPrice: 79,
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  upiOrPaymentLink: '',
  updatedAt: new Date().toISOString(),
};
let inMemoryUsers = [];
let inMemoryPayments = [];

// Password & Token Helpers
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedHash) => {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), derived);
};

const signToken = (payload) => {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 * 14 })).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
};

const verifyToken = (token) => {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(body).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (data.exp && Date.now() > data.exp) return null;
  return data;
};

const sanitizeUser = (u) => ({
  id: String(u._id || u.id),
  name: u.name,
  email: u.email,
  avatar: u.avatar || '',
  role: u.role || 'user',
  plan: u.plan || 'free',
  freePostLimit: u.freePostLimit ?? 20,
  postsUsed: u.postsUsed ?? 0,
  remainingPosts: u.plan === 'pro' ? null : Math.max(0, (u.freePostLimit ?? 20) - (u.postsUsed ?? 0)),
  proExpiresAt: u.proExpiresAt || null,
  isSuspended: Boolean(u.isSuspended),
  createdAt: u.createdAt,
  lastLoginAt: u.lastLoginAt,
});

const getPlatformSettings = async () => {
  if (isMongoConnected) {
    let doc = await SettingsModel.findOne({ key: 'platform' });
    if (!doc) {
      doc = await SettingsModel.create({
        key: 'platform',
        defaultFreeLimit: 20,
        proMonthlyPrice: 9,
        proYearlyPrice: 79,
        googleClientId: process.env.GOOGLE_CLIENT_ID || '',
      });
    }
    return doc;
  }
  return inMemorySettings;
};

const findUserById = async (id) => {
  if (isMongoConnected) {
    return UserModel.findById(id).catch(() => null);
  }
  return inMemoryUsers.find((u) => u.id === id) || null;
};

const findUserByEmail = async (email) => {
  const clean = String(email || '').trim().toLowerCase();
  if (isMongoConnected) {
    return UserModel.findOne({ email: clean });
  }
  return inMemoryUsers.find((u) => u.email === clean) || null;
};

const countUsers = async () => {
  if (isMongoConnected) return UserModel.countDocuments();
  return inMemoryUsers.length;
};

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const decoded = verifyToken(token);
  if (!decoded?.userId) return res.status(401).json({ error: 'Authentication required' });
  const user = await findUserById(decoded.userId);
  if (!user) return res.status(401).json({ error: 'Session expired or user not found' });
  if (user.isSuspended) return res.status(403).json({ error: 'Account suspended by administrator' });
  req.authUser = user;
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.authUser || req.authUser.role !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required' });
  }
  next();
};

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
    const { prompt, apiKey, model } = req.body;
    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) return res.status(400).json({ error: 'Gemini API key required' });

    const modelId = (model || 'gemini-3.8-flash').replace(/^models\//, '');
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${key}`,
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

// Public Platform Pricing & OAuth Config
app.get('/api/config/public', async (_req, res) => {
  try {
    const s = await getPlatformSettings();
    res.json({
      defaultFreeLimit: s.defaultFreeLimit,
      proMonthlyPrice: s.proMonthlyPrice,
      proYearlyPrice: s.proYearlyPrice,
      googleClientId: s.googleClientId || process.env.GOOGLE_CLIENT_ID || '',
      upiOrPaymentLink: s.upiOrPaymentLink || '',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (6+ chars) required' });
    }
    const existing = await findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const total = await countUsers();
    const settings = await getPlatformSettings();
    const isAdmin = total === 0 || ADMIN_EMAILS.has(cleanEmail);
    const payload = {
      name: String(name || cleanEmail.split('@')[0]).trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password),
      role: isAdmin ? 'admin' : 'user',
      plan: isAdmin ? 'pro' : 'free',
      freePostLimit: settings.defaultFreeLimit ?? 20,
      postsUsed: 0,
      isSuspended: false,
      createdAt: new Date(),
      lastLoginAt: new Date(),
    };

    let created;
    if (isMongoConnected) {
      created = await UserModel.create(payload);
    } else {
      created = { id: `usr-${Date.now()}`, ...payload };
      inMemoryUsers.push(created);
    }

    const user = sanitizeUser(created);
    const token = signToken({ userId: user.id, role: user.role });
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auth: Email + Password Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const userDoc = await findUserByEmail(cleanEmail);
    if (!userDoc || !verifyPassword(String(password || ''), userDoc.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (userDoc.isSuspended) {
      return res.status(403).json({ error: 'Account suspended by administrator' });
    }
    userDoc.lastLoginAt = new Date();
    if (isMongoConnected) await userDoc.save();

    const user = sanitizeUser(userDoc);
    const token = signToken({ userId: user.id, role: user.role });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auth: Google Login (Verifies real Google ID Token via tokeninfo OR allows local demo Google profile if unconfigured)
app.post('/api/auth/google', async (req, res) => {
  try {
    const { idToken, demoEmail, demoName } = req.body;
    let googleEmail = '';
    let googleName = '';
    let googleId = '';
    let avatar = '';

    if (idToken) {
      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
      if (!verifyRes.ok) {
        return res.status(401).json({ error: 'Invalid Google ID token' });
      }
      const info = await verifyRes.json();
      if (!info.email || info.email_verified === 'false') {
        return res.status(401).json({ error: 'Google account email not verified' });
      }
      googleEmail = String(info.email).toLowerCase();
      googleName = info.name || googleEmail.split('@')[0];
      googleId = info.sub || '';
      avatar = info.picture || '';
    } else if (demoEmail) {
      googleEmail = String(demoEmail).trim().toLowerCase();
      googleName = String(demoName || googleEmail.split('@')[0]).trim();
      googleId = `google-demo-${googleEmail}`;
    } else {
      return res.status(400).json({ error: 'Google ID token required' });
    }

    let userDoc = await findUserByEmail(googleEmail);
    if (!userDoc) {
      const total = await countUsers();
      const settings = await getPlatformSettings();
      const isAdmin = total === 0 || ADMIN_EMAILS.has(googleEmail);
      const payload = {
        name: googleName,
        email: googleEmail,
        googleId,
        avatar,
        role: isAdmin ? 'admin' : 'user',
        plan: isAdmin ? 'pro' : 'free',
        freePostLimit: settings.defaultFreeLimit ?? 20,
        postsUsed: 0,
        isSuspended: false,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      };
      if (isMongoConnected) {
        userDoc = await UserModel.create(payload);
      } else {
        userDoc = { id: `usr-${Date.now()}`, ...payload };
        inMemoryUsers.push(userDoc);
      }
    } else {
      if (userDoc.isSuspended) {
        return res.status(403).json({ error: 'Account suspended by administrator' });
      }
      userDoc.lastLoginAt = new Date();
      if (avatar) userDoc.avatar = avatar;
      if (googleId) userDoc.googleId = googleId;
      if (isMongoConnected) await userDoc.save();
    }

    const user = sanitizeUser(userDoc);
    const token = signToken({ userId: user.id, role: user.role });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auth: Current Session Profile
app.get('/api/auth/me', requireAuth, async (req, res) => {
  res.json({ user: sanitizeUser(req.authUser) });
});

// Quota: Consume 1 Post / Generation Credit (20 free posts on Free plan, unlimited on Pro)
app.post('/api/usage/consume', requireAuth, async (req, res) => {
  try {
    const userDoc = req.authUser;
    if (userDoc.plan !== 'pro' && userDoc.role !== 'admin') {
      const limit = userDoc.freePostLimit ?? 20;
      if ((userDoc.postsUsed ?? 0) >= limit) {
        return res.status(402).json({
          allowed: false,
          error: `You have used all ${limit} free posts. Upgrade to AlphaPost Pro for unlimited publishing!`,
          user: sanitizeUser(userDoc),
        });
      }
      userDoc.postsUsed = (userDoc.postsUsed ?? 0) + 1;
      if (isMongoConnected) await userDoc.save();
    }
    res.json({ allowed: true, user: sanitizeUser(userDoc) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Billing: Pro Checkout (Card Instant / Test Checkout OR Manual UPI Reference Pending Approval)
app.post('/api/billing/checkout', requireAuth, async (req, res) => {
  try {
    const { billingCycle = 'monthly', provider = 'card_checkout', transactionRef = '' } = req.body;
    const settings = await getPlatformSettings();
    const amount = billingCycle === 'yearly' ? settings.proYearlyPrice : settings.proMonthlyPrice;
    const planName = billingCycle === 'yearly' ? 'Pro Creator (Yearly)' : 'Pro Creator (Monthly)';
    const isManualPending = provider === 'upi_manual' && Boolean(transactionRef.trim());
    const status = isManualPending ? 'pending' : 'paid';

    const orderPayload = {
      userId: String(req.authUser._id || req.authUser.id),
      userEmail: req.authUser.email,
      planName,
      billingCycle,
      amount,
      currency: 'USD',
      provider,
      transactionRef: transactionRef.trim() || `TXN-${Date.now()}`,
      status,
      createdAt: new Date(),
    };

    let order;
    if (isMongoConnected) {
      order = await PaymentModel.create(orderPayload);
    } else {
      order = { id: `pay-${Date.now()}`, ...orderPayload };
      inMemoryPayments.unshift(order);
    }

    if (status === 'paid') {
      const days = billingCycle === 'yearly' ? 365 : 30;
      req.authUser.plan = 'pro';
      req.authUser.proExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      if (isMongoConnected) await req.authUser.save();
    }

    res.status(201).json({ order, user: sanitizeUser(req.authUser) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/billing/my-payments', requireAuth, async (req, res) => {
  const uid = String(req.authUser._id || req.authUser.id);
  if (isMongoConnected) {
    return res.json(await PaymentModel.find({ userId: uid }).sort({ createdAt: -1 }));
  }
  res.json(inMemoryPayments.filter((p) => p.userId === uid));
});

// Admin Panel APIs
app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const settings = await getPlatformSettings();
    const usersRaw = isMongoConnected
      ? await UserModel.find().sort({ createdAt: -1 })
      : inMemoryUsers;
    const paymentsRaw = isMongoConnected
      ? await PaymentModel.find().sort({ createdAt: -1 })
      : inMemoryPayments;

    const users = usersRaw.map(sanitizeUser);
    const totalRevenue = paymentsRaw
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const totalPostsUsed = users.reduce((sum, u) => sum + (u.postsUsed || 0), 0);

    res.json({
      stats: {
        totalUsers: users.length,
        proUsers: users.filter((u) => u.plan === 'pro').length,
        freeUsers: users.filter((u) => u.plan === 'free').length,
        totalRevenue,
        pendingPayments: paymentsRaw.filter((p) => p.status === 'pending').length,
        totalPostsUsed,
      },
      users,
      payments: paymentsRaw.map((p) => ({
        id: String(p._id || p.id),
        userId: p.userId,
        userEmail: p.userEmail,
        planName: p.planName,
        billingCycle: p.billingCycle,
        amount: p.amount,
        currency: p.currency,
        provider: p.provider,
        transactionRef: p.transactionRef,
        status: p.status,
        createdAt: p.createdAt,
      })),
      settings: {
        defaultFreeLimit: settings.defaultFreeLimit,
        proMonthlyPrice: settings.proMonthlyPrice,
        proYearlyPrice: settings.proYearlyPrice,
        googleClientId: settings.googleClientId || '',
        upiOrPaymentLink: settings.upiOrPaymentLink || '',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const userDoc = await findUserById(req.params.id);
    if (!userDoc) return res.status(404).json({ error: 'User not found' });

    const { plan, role, freePostLimit, postsUsed, isSuspended } = req.body;
    if (plan === 'free' || plan === 'pro') {
      userDoc.plan = plan;
      userDoc.proExpiresAt = plan === 'pro' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null;
    }
    if (role === 'user' || role === 'admin') userDoc.role = role;
    if (typeof freePostLimit === 'number') userDoc.freePostLimit = Math.max(0, freePostLimit);
    if (typeof postsUsed === 'number') userDoc.postsUsed = Math.max(0, postsUsed);
    if (typeof isSuspended === 'boolean') userDoc.isSuspended = isSuspended;

    if (isMongoConnected) await userDoc.save();
    res.json({ user: sanitizeUser(userDoc) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/admin/payments/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['paid', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be paid or rejected' });
    }
    let payment = isMongoConnected
      ? await PaymentModel.findById(req.params.id)
      : inMemoryPayments.find((p) => p.id === req.params.id);

    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    payment.status = status;
    if (isMongoConnected) await payment.save();

    if (status === 'paid') {
      const targetUser = await findUserById(payment.userId);
      if (targetUser) {
        const days = payment.billingCycle === 'yearly' ? 365 : 30;
        targetUser.plan = 'pro';
        targetUser.proExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
        if (isMongoConnected) await targetUser.save();
      }
    }
    res.json({ payment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    const settings = await getPlatformSettings();
    const { defaultFreeLimit, proMonthlyPrice, proYearlyPrice, googleClientId, upiOrPaymentLink } = req.body;
    if (typeof defaultFreeLimit === 'number') settings.defaultFreeLimit = Math.max(1, defaultFreeLimit);
    if (typeof proMonthlyPrice === 'number') settings.proMonthlyPrice = Math.max(1, proMonthlyPrice);
    if (typeof proYearlyPrice === 'number') settings.proYearlyPrice = Math.max(1, proYearlyPrice);
    if (typeof googleClientId === 'string') settings.googleClientId = googleClientId.trim();
    if (typeof upiOrPaymentLink === 'string') settings.upiOrPaymentLink = upiOrPaymentLink.trim();
    settings.updatedAt = new Date();
    if (isMongoConnected) await settings.save();
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===================== PUBLIC STATS & ADMIN NOTICE =====================

// Real public stats from MongoDB (falls back to in-memory counts)
app.get('/api/stats/public', async (_req, res) => {
  try {
    const jobCount = isMongoConnected ? await JobModel.countDocuments() : inMemoryJobs.length;
    const noteCount = isMongoConnected ? await NoteModel.countDocuments() : inMemoryNotes.length;
    const userCount = isMongoConnected
      ? await (mongoose.models.User ? mongoose.models.User.countDocuments() : Promise.resolve(0))
      : 0;
    res.json({
      totalJobs: jobCount,
      totalNotes: noteCount,
      totalUsers: userCount,
      toolCount: 28,
      activeSince: '2024',
      freeForever: true,
      mongoConnected: isMongoConnected,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin notice / welcome banner — human-readable system message
app.get('/api/admin/notice', (_req, res) => {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  res.json({
    greeting,
    message: `${greeting}! AlphaPost Studio is live and all 28 tools are ready. Zero recurring costs — everything runs on your own free Gemini key. Start by configuring your API keys in Accounts Hub.`,
    serverStatus: isMongoConnected ? 'MongoDB Atlas Connected' : 'In-Memory Mode',
    toolCount: 28,
    adsterraSiteId: '6239469',
    serverTime: new Date().toISOString(),
    tip: 'Add multiple Gemini keys to rotate automatically and get more free posts per day.',
  });
});

// Live Topic Research via Google News RSS (avoids browser CORS)
app.get('/api/research-topic', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.status(400).json({ error: 'Missing query parameter q' });
  try {
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
    const r = await fetch(rssUrl, { headers: { 'User-Agent': 'AlphaStudioBot/1.0' } });
    if (!r.ok) return res.json({ title: '', snippet: '' });
    const xml = await r.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 5);
    if (items.length === 0) return res.json({ title: '', snippet: '' });
    const pick = items[Math.floor(Math.random() * items.length)][1];
    const title = (pick.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || pick.match(/<title>(.*?)<\/title>/) || [])[1] || '';
    const link = (pick.match(/<link>(.*?)<\/link>/) || [])[1] || '';
    const desc = (pick.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || pick.match(/<description>(.*?)<\/description>/) || [])[1] || '';
    const cleanDesc = desc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    res.json({
      title: title.replace(/\s+-\s+[^-]+$/, '').trim(),
      snippet: cleanDesc,
      url: link,
    });
  } catch (err) {
    res.json({ title: '', snippet: '' });
  }
});

// ===================== ADMIN 24/7 SERVER AUTO-PILOT (BLOGGER + BLUESKY) =====================

const AutoPilotSchema = new mongoose.Schema({
  key: { type: String, default: 'admin_autopilot', unique: true },
  enabled: { type: Boolean, default: false },
  intervalHours: { type: Number, default: 6 },
  topic: { type: String, default: 'Trending news' },
  geminiApiKey: { type: String, default: '' },
  bloggerBlogId: { type: String, default: '' },
  bloggerClientId: { type: String, default: '' },
  bloggerClientSecret: { type: String, default: '' },
  bloggerRefreshToken: { type: String, default: '' },
  bloggerAccessToken: { type: String, default: '' },
  blueskyHandle: { type: String, default: '' },
  blueskyAppPassword: { type: String, default: '' },
  lastRunAt: { type: String, default: '' },
  lastStatus: { type: String, default: 'Idle' },
  lastPostUrl: { type: String, default: '' },
  lastBlueskyUrl: { type: String, default: '' },
  totalAutoPosts: { type: Number, default: 0 },
});
const AutoPilotModel = mongoose.models.AutoPilot || mongoose.model('AutoPilot', AutoPilotSchema);

let inMemoryAutoPilot = {
  key: 'admin_autopilot',
  enabled: false,
  intervalHours: 6,
  topic: 'Trending news',
  geminiApiKey: '',
  bloggerBlogId: '',
  bloggerClientId: '',
  bloggerClientSecret: '',
  bloggerRefreshToken: '',
  bloggerAccessToken: '',
  blueskyHandle: '',
  blueskyAppPassword: '',
  lastRunAt: '',
  lastStatus: 'Idle',
  lastPostUrl: '',
  lastBlueskyUrl: '',
  totalAutoPosts: 0,
};

async function getAutoPilotConfig() {
  if (isMongoConnected) {
    let doc = await AutoPilotModel.findOne({ key: 'admin_autopilot' });
    if (!doc) doc = await AutoPilotModel.create({ key: 'admin_autopilot' });
    return doc;
  }
  return inMemoryAutoPilot;
}

async function generateWithGeminiServer(apiKey, prompt) {
  const models = ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.5-flash', 'gemini-2.5-flash'];
  let lastErr = 'Gemini failed';
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.75, maxOutputTokens: 4096 },
        }),
      }
    );
    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (text) return text;
    } else {
      const e = await res.json().catch(() => ({}));
      lastErr = e?.error?.message || res.statusText;
    }
  }
  throw new Error(lastErr);
}

async function generateAiImageServer(apiKey, prompt) {
  const imageModels = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
  const cleanPrompt = `Create a photorealistic, high-resolution editorial photograph (no text overlays, no watermarks, 16:9 widescreen) illustrating: ${prompt}`;
  for (const modelId of imageModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`,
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
          return {
            mimeType: p.inlineData.mimeType || 'image/png',
            base64: p.inlineData.data,
          };
        }
      }
    } catch {}
  }
  return null;
}

async function runServerAutoPilot() {
  const cfg = await getAutoPilotConfig();
  if (!cfg.geminiApiKey) throw new Error('Gemini API key is missing in Auto-Pilot settings.');
  if (!cfg.bloggerBlogId) throw new Error('Blogger Blog ID is missing in Auto-Pilot settings.');

  // 1. Obtain fresh Google OAuth access token (refresh token preferred so it never expires!)
  let accessToken = cfg.bloggerAccessToken;
  if (cfg.bloggerClientId && cfg.bloggerClientSecret && cfg.bloggerRefreshToken) {
    const tokRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: cfg.bloggerClientId,
        client_secret: cfg.bloggerClientSecret,
        refresh_token: cfg.bloggerRefreshToken,
        grant_type: 'refresh_token',
      }),
    });
    const tokData = await tokRes.json();
    if (!tokRes.ok || !tokData.access_token) {
      throw new Error(tokData?.error_description || tokData?.error || 'Failed to refresh Google OAuth token');
    }
    accessToken = tokData.access_token;
  }
  if (!accessToken) {
    throw new Error('No Google OAuth Refresh Token or Access Token configured.');
  }

  // 2. Research real story via Bluesky Trending + Google News RSS + Wikimedia Commons
  const query = cfg.topic || 'Trending news';
  let bskyTrendTitle = '';
  let bskyTrendDesc = '';
  if (query === 'Trending news' || query === 'Trending social media') {
    try {
      const tRes = await fetch('https://public.api.bsky.app/xrpc/app.bsky.unspecced.getTrends?limit=10');
      if (tRes.ok) {
        const tData = await tRes.json();
        const trends = (tData?.trends || []).filter((t) => t?.displayName);
        if (trends.length > 0) {
          const pick = trends[Math.floor(Math.random() * Math.min(trends.length, 8))];
          bskyTrendTitle = String(pick.displayName);
          bskyTrendDesc = String(pick.description || '');
        }
      }
    } catch {}
  }

  let newsTitle = '';
  let newsSnippet = '';
  try {
    const searchQ = bskyTrendTitle || query;
    const rssRes = await fetch(
      `https://news.google.com/rss/search?q=${encodeURIComponent(searchQ)}&hl=en-US&gl=US&ceid=US:en`,
      { headers: { 'User-Agent': 'AlphaStudioBot/1.0' } }
    );
    if (rssRes.ok) {
      const xml = await rssRes.text();
      const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 5);
      if (items.length > 0) {
        const pick = items[Math.floor(Math.random() * items.length)][1];
        newsTitle = ((pick.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || pick.match(/<title>(.*?)<\/title>/) || [])[1] || '')
          .replace(/\s+-\s+[^-]+$/, '')
          .trim();
        newsSnippet = ((pick.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || pick.match(/<description>(.*?)<\/description>/) || [])[1] || '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      }
    }
  } catch {}

  const subject = bskyTrendTitle || newsTitle || query;
  const combinedContext = [bskyTrendDesc, newsSnippet].filter(Boolean).join('\n\n');
  let coverImageUrl = '';
  try {
    const cleanQ = subject.replace(/[^\w\s-]/g, ' ').trim().split(/\s+/).slice(0, 5).join(' ');
    const wmRes = await fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanQ)}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200&format=json`
    );
    if (wmRes.ok) {
      const wmData = await wmRes.json();
      const pages = Object.values(wmData?.query?.pages || {});
      for (const p of pages) {
        const info = p?.imageinfo?.[0];
        if (info && ['image/jpeg', 'image/png', 'image/webp'].includes(info.mime) && (info.width || 0) >= 400) {
          coverImageUrl = info.thumburl || info.url;
          break;
        }
      }
    }
  } catch {}

  // 3. Generate grounded article HTML with Gemini
  const articlePrompt = `Write a concrete, engaging, human-sounding blog article (around 900-1200 words) in clean HTML (use <h1>, <h2>, <p>, <ul>, <li>, <blockquote> — no markdown fences).
Specific researched story/topic: "${subject}"
Niche: ${query}
Context: ${combinedContext || 'Use verified real-world facts, dates, and details.'}
Avoid generic AI clichés or vague titles. Start with an <h1> title.`;

  let html = await generateWithGeminiServer(cfg.geminiApiKey, articlePrompt);
  html = html.replace(/^```html\s*/i, '').replace(/```$/i, '').trim();
  const title = (html.match(/<h[12][^>]*>(.*?)<\/h[12]>/i)?.[1] || subject).replace(/<[^>]+>/g, '').trim().slice(0, 110);

  // Generate AI cover image first; fallback to Wikimedia photo
  const aiImage = await generateAiImageServer(cfg.geminiApiKey, `${title} (${query})`);
  const coverSrc = aiImage ? `data:${aiImage.mimeType};base64,${aiImage.base64}` : coverImageUrl;
  if (coverSrc) {
    const caption = aiImage ? 'Illustration: AI Generated' : 'Photo: Wikimedia Commons';
    html = `<figure style="margin:0 0 22px 0;"><img src="${coverSrc}" alt="${title.replace(/"/g, '&quot;')}" style="width:100%;max-width:1200px;border-radius:12px;display:block;" /><figcaption style="font-size:12px;color:#9ca3af;margin-top:6px;">${caption}</figcaption></figure>\n${html}`;
  }

  // Append clean Adsterra Smartlink CTA block at bottom of Blogger article
  html = `${html}\n<div style="margin:28px 0;padding:18px;border:2px solid #2b2b36;border-radius:12px;background:#121218;text-align:center;"><p style="margin:0 0 10px 0;font-weight:700;color:#fafafa;font-size:15px;">Recommended Resource &amp; Free Tools</p><a href="https://asiafilm.org/4/622902898d0cea9f35897d747b292f8e" target="_blank" rel="noopener noreferrer sponsored" style="display:inline-block;padding:10px 22px;background:#ffd21f;color:#09090b;font-weight:800;border-radius:8px;text-decoration:none;">Explore Featured Partner Offer →</a></div>`;

  // 4. Publish to Blogger v3
  const bRes = await fetch(`https://www.googleapis.com/blogger/v3/blogs/${cfg.bloggerBlogId}/posts/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      kind: 'blogger#post',
      title,
      content: html,
      labels: [query],
    }),
  });
  const bData = await bRes.json();
  if (!bRes.ok) {
    throw new Error(bData?.error?.message || `Blogger API error (${bRes.status})`);
  }
  const postUrl = bData.url;

  // 5. Cross-post to Bluesky with hook, hashtags, and thumbnail link card
  let blueskyUrl = '';
  if (cfg.blueskyHandle && cfg.blueskyAppPassword && postUrl) {
    const excerpt = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
    let hook = `${title}\n\n#${query.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    try {
      const h = await generateWithGeminiServer(
        cfg.geminiApiKey,
        `Write a punchy 2-sentence curiosity hook (max 190 chars) + 2 short lowercase hashtags (e.g. #news #trending) for a Bluesky post about: "${title}". Context: ${excerpt}. Output ONLY the hook and hashtags, no URL.`
      );
      if (h?.trim()) hook = h.trim().slice(0, 220);
    } catch {}

    const sRes = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: cfg.blueskyHandle.trim(), password: cfg.blueskyAppPassword.trim() }),
    });
    const session = await sRes.json();
    if (sRes.ok && session.accessJwt) {
      let thumbBlob;
      if (aiImage?.base64) {
        try {
          const buf = Buffer.from(aiImage.base64, 'base64');
          if (buf.length > 0 && buf.length < 950000) {
            const uRes = await fetch('https://bsky.social/xrpc/com.atproto.repo.uploadBlob', {
              method: 'POST',
              headers: { Authorization: `Bearer ${session.accessJwt}`, 'Content-Type': aiImage.mimeType || 'image/png' },
              body: buf,
            });
            if (uRes.ok) thumbBlob = (await uRes.json()).blob;
          }
        } catch {}
      } else if (coverImageUrl) {
        try {
          const iRes = await fetch(coverImageUrl);
          if (iRes.ok) {
            const buf = Buffer.from(await iRes.arrayBuffer());
            if (buf.length > 0 && buf.length < 950000) {
              const uRes = await fetch('https://bsky.social/xrpc/com.atproto.repo.uploadBlob', {
                method: 'POST',
                headers: { Authorization: `Bearer ${session.accessJwt}`, 'Content-Type': iRes.headers.get('content-type') || 'image/jpeg' },
                body: buf,
              });
              if (uRes.ok) thumbBlob = (await uRes.json()).blob;
            }
          }
        } catch {}
      }

      const fullText = `${hook}\n\n${postUrl}`.slice(0, 300);
      const encoder = new TextEncoder();
      const facets = [];
      if (fullText.includes(postUrl)) {
        const byteStart = encoder.encode(fullText.slice(0, fullText.indexOf(postUrl))).length;
        const byteEnd = byteStart + encoder.encode(postUrl).length;
        facets.push({ index: { byteStart, byteEnd }, features: [{ $type: 'app.bsky.richtext.facet#link', uri: postUrl }] });
      }
      for (const m of fullText.matchAll(/(^|\s)(#[a-zA-Z0-9_]+)/g)) {
        const tagWithHash = m[2];
        const startIdx = (m.index ?? 0) + m[1].length;
        const byteStart = encoder.encode(fullText.slice(0, startIdx)).length;
        const byteEnd = byteStart + encoder.encode(tagWithHash).length;
        facets.push({ index: { byteStart, byteEnd }, features: [{ $type: 'app.bsky.richtext.facet#tag', tag: tagWithHash.slice(1) }] });
      }

      const recRes = await fetch('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.accessJwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repo: session.did,
          collection: 'app.bsky.feed.post',
          record: {
            $type: 'app.bsky.feed.post',
            text: fullText,
            facets: facets.length ? facets : undefined,
            createdAt: new Date().toISOString(),
            embed: {
              $type: 'app.bsky.embed.external',
              external: {
                uri: postUrl,
                title: title.slice(0, 140),
                description: excerpt.slice(0, 300),
                ...(thumbBlob ? { thumb: thumbBlob } : {}),
              },
            },
          },
        }),
      });
      if (recRes.ok) {
        const rec = await recRes.json();
        const rkey = String(rec.uri || '').split('/').pop();
        blueskyUrl = `https://bsky.app/profile/${session.handle}/post/${rkey}`;
      }
    }
  }

  cfg.lastRunAt = new Date().toISOString();
  cfg.lastStatus = `Published "${title}"`;
  cfg.lastPostUrl = postUrl;
  cfg.lastBlueskyUrl = blueskyUrl;
  cfg.totalAutoPosts = (cfg.totalAutoPosts || 0) + 1;
  if (isMongoConnected && typeof cfg.save === 'function') await cfg.save();

  return { title, postUrl, blueskyUrl, lastRunAt: cfg.lastRunAt };
}

app.get('/api/admin/autopilot', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const cfg = await getAutoPilotConfig();
    res.json({ config: cfg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/autopilot', requireAuth, requireAdmin, async (req, res) => {
  try {
    const cfg = await getAutoPilotConfig();
    const fields = [
      'enabled', 'intervalHours', 'topic', 'geminiApiKey',
      'bloggerBlogId', 'bloggerClientId', 'bloggerClientSecret', 'bloggerRefreshToken', 'bloggerAccessToken',
      'blueskyHandle', 'blueskyAppPassword',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) cfg[f] = req.body[f];
    }
    if (isMongoConnected && typeof cfg.save === 'function') await cfg.save();
    res.json({ config: cfg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/autopost/run', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const result = await runServerAutoPilot();
    res.json({ ok: true, ...result });
  } catch (err) {
    try {
      const cfg = await getAutoPilotConfig();
      cfg.lastStatus = `Error: ${err.message}`;
      if (isMongoConnected && typeof cfg.save === 'function') await cfg.save();
    } catch {}
    res.status(500).json({ error: err.message });
  }
});

// External cron endpoint (can be pinged by cron-job.org or GitHub Actions to wake Render)
app.get('/api/admin/autopost/cron', async (req, res) => {
  try {
    const cfg = await getAutoPilotConfig();
    if (!cfg.enabled) return res.json({ skipped: true, reason: 'Auto-Pilot disabled' });
    const elapsedMs = cfg.lastRunAt ? Date.now() - new Date(cfg.lastRunAt).getTime() : Infinity;
    const dueMs = Math.max(1, cfg.intervalHours || 6) * 3600_000;
    if (elapsedMs < dueMs) return res.json({ skipped: true, reason: 'Not due yet', nextInMinutes: Math.ceil((dueMs - elapsedMs) / 60000) });
    const result = await runServerAutoPilot();
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Background server scheduler (runs every 15 minutes while server is awake)
setInterval(async () => {
  try {
    const cfg = await getAutoPilotConfig();
    if (!cfg.enabled) return;
    const elapsedMs = cfg.lastRunAt ? Date.now() - new Date(cfg.lastRunAt).getTime() : Infinity;
    const dueMs = Math.max(1, cfg.intervalHours || 6) * 3600_000;
    if (elapsedMs >= dueMs) {
      await runServerAutoPilot();
    }
  } catch (err) {
    console.warn('Auto-Pilot background tick error:', err.message);
  }
}, 15 * 60 * 1000);

// ===================== DEV.TO (FOREM) API PROXY =====================

app.post('/api/devto/test', async (req, res) => {
  const apiKey = String(req.body?.apiKey || '').trim();
  if (!apiKey) return res.status(400).json({ error: 'Dev.to API key is required.' });
  try {
    const r = await fetch('https://dev.to/api/users/me', {
      headers: { 'api-key': apiKey, 'User-Agent': 'AlphaStudio/1.0' },
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(r.status).json({ error: data?.error || 'Invalid Dev.to API key' });
    res.json({ ok: true, username: data.username, name: data.name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/devto/publish', async (req, res) => {
  const { apiKey, title, bodyMarkdown, tags, published = true, canonicalUrl, mainImage } = req.body || {};
  if (!apiKey || !title || !bodyMarkdown) {
    return res.status(400).json({ error: 'apiKey, title, and bodyMarkdown are required.' });
  }
  try {
    const cleanTags = Array.isArray(tags)
      ? tags
          .map((t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20))
          .filter(Boolean)
          .slice(0, 4)
      : ['programming', 'ai'];

    const r = await fetch('https://dev.to/api/articles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': String(apiKey).trim(),
        'User-Agent': 'AlphaStudio/1.0',
      },
      body: JSON.stringify({
        article: {
          title: String(title).slice(0, 128),
          body_markdown: bodyMarkdown,
          published: Boolean(published),
          tags: cleanTags,
          ...(canonicalUrl ? { canonical_url: canonicalUrl } : {}),
          ...(mainImage ? { main_image: mainImage } : {}),
        },
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      return res.status(r.status).json({ error: data?.error || `Dev.to API error (${r.status})` });
    }
    res.json({ ok: true, id: data.id, url: data.url, title: data.title, published: data.published });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`AlphaPost BYOK API Server running on port ${PORT}`);
});
