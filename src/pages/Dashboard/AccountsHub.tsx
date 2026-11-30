import React, { useState, useEffect } from 'react';
import {
  Key,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Server,
  Globe,
  FileCode,
  Share2,
  Plus,
  Trash2,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { loadCredentials, saveCredentials, AppCredentials } from '../../services/storageService';
import {
  getGeminiModel,
  setGeminiModel,
  loadSavedGeminiKeys,
  addAndVerifyGeminiKeys,
  refreshGeminiKeyModels,
  removeGeminiKey,
  getNextResetDisplay,
  SavedGeminiKeyEntry,
} from '../../services/geminiService';
import { testBloggerConnection } from '../../services/bloggerService';
import { testWordPressConnection } from '../../services/wordpressService';
import { postToTelegram, publishToBluesky } from '../../services/socialService';

export const AccountsHub: React.FC = () => {
  const [geminiKey, setGeminiKey] = useState('');
  const [bulkKeysInput, setBulkKeysInput] = useState('');
  const [savedGeminiKeys, setSavedGeminiKeys] = useState<SavedGeminiKeyEntry[]>(() => loadSavedGeminiKeys());
  const [selectedGeminiModel, setSelectedGeminiModel] = useState(() => getGeminiModel());
  const [addingKeys, setAddingKeys] = useState(false);
  const [checkingKeyId, setCheckingKeyId] = useState<string | null>(null);
  const [bloggerBlogId, setBloggerBlogId] = useState('');
  const [bloggerApiKey, setBloggerApiKey] = useState('');
  const [bloggerAccessToken, setBloggerAccessToken] = useState('');
  const [googleClientId, setGoogleClientId] = useState(
    (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || localStorage.getItem('alphapost_google_client_id') || ''
  );
  const [bloggerBlogs, setBloggerBlogs] = useState<{ id: string; name: string; url: string }[]>([]);
  const [wpUrl, setWpUrl] = useState('');
  const [wpUsername, setWpUsername] = useState('');
  const [wpAppPassword, setWpAppPassword] = useState('');
  const [tgBotToken, setTgBotToken] = useState('');
  const [tgChatId, setTgChatId] = useState('');
  const [fbPageId, setFbPageId] = useState('');
  const [fbAccessToken, setFbAccessToken] = useState('');
  const [bskyHandle, setBskyHandle] = useState('');
  const [bskyAppPassword, setBskyAppPassword] = useState('');
  const [pinToken, setPinToken] = useState('');
  const [pinBoardId, setPinBoardId] = useState('');
  const [backendUrl, setBackendUrl] = useState('');

  const [testing, setTesting] = useState<string | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const c = loadCredentials();
    setGeminiKey(c.geminiApiKey || '');
    setBloggerBlogId(c.blogger.blogId || '');
    setBloggerApiKey(c.blogger.apiKey || '');
    setBloggerAccessToken(c.blogger.accessToken || '');
    setWpUrl(c.wordpress.siteUrl || '');
    setWpUsername(c.wordpress.username || '');
    setWpAppPassword(c.wordpress.applicationPassword || '');
    setTgBotToken(c.telegram.botToken || '');
    setTgChatId(c.telegram.chatId || '');
    setFbPageId(c.facebook.pageId || '');
    setFbAccessToken(c.facebook.pageAccessToken || '');
    setBskyHandle(c.bluesky.handle || '');
    setBskyAppPassword(c.bluesky.appPassword || '');
    setPinToken(c.pinterest.accessToken || '');
    setPinBoardId(c.pinterest.boardId || '');
    setBackendUrl(localStorage.getItem('omnipost_backend_url') || '');

    // Handle Google OAuth redirect hash (#access_token=...) for Blogger
    const hash = window.location.hash;
    if (hash && hash.includes('access_token=')) {
      const params = new URLSearchParams(hash.slice(1));
      const token = params.get('access_token');
      if (token) {
        if (window.opener) {
          window.opener.postMessage({ type: 'BLOGGER_OAUTH_TOKEN', token }, window.location.origin);
          window.close();
          return;
        }
        handleBloggerOAuthToken(token);
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }

    const onMsg = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'BLOGGER_OAUTH_TOKEN' && e.data.token) {
        handleBloggerOAuthToken(e.data.token);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const handleBloggerOAuthToken = async (token: string) => {
    setBloggerAccessToken(token);
    setStatusMap((prev) => ({ ...prev, blogger: { ok: true, msg: 'Google signed in! Fetching your Blogger blogs...' } }));
    try {
      const res = await fetch('https://www.googleapis.com/blogger/v3/users/self/blogs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch Blogger blogs');
      const items = (data.items || []).map((b: any) => ({ id: b.id, name: b.name, url: b.url }));
      setBloggerBlogs(items);
      if (items.length > 0) {
        setBloggerBlogId(items[0].id);
        const existing = loadCredentials();
        saveCredentials({
          ...existing,
          blogger: { blogId: items[0].id, apiKey: existing.blogger.apiKey || '', accessToken: token },
        });
        setStatusMap((prev) => ({
          ...prev,
          blogger: { ok: true, msg: `Connected "${items[0].name}" (${items.length} blog${items.length > 1 ? 's' : ''} found)` },
        }));
      } else {
        setStatusMap((prev) => ({ ...prev, blogger: { ok: false, msg: 'No Blogger blogs found on this Google account.' } }));
      }
    } catch (err: any) {
      setStatusMap((prev) => ({ ...prev, blogger: { ok: false, msg: err.message } }));
    }
  };

  const launchBloggerGoogleLogin = () => {
    const cid = googleClientId.trim();
    if (!cid) {
      setStatusMap((prev) => ({
        ...prev,
        blogger: { ok: false, msg: 'Enter your Google OAuth Client ID first (or set VITE_GOOGLE_CLIENT_ID).' },
      }));
      return;
    }
    localStorage.setItem('alphapost_google_client_id', cid);
    const redirectUri = `${window.location.origin}/dashboard/accounts`;
    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(cid)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=token` +
      `&scope=${encodeURIComponent('https://www.googleapis.com/auth/blogger')}` +
      `&prompt=select_account`;
    window.open(authUrl, 'blogger_google_oauth', 'width=520,height=640');
  };

  const handleSaveAll = () => {
    const existing = loadCredentials();
    const creds: AppCredentials = {
      geminiApiKey: geminiKey,
      blogger: { blogId: bloggerBlogId, apiKey: bloggerApiKey, accessToken: bloggerAccessToken },
      bloggerSites: existing.bloggerSites || [],
      wordpress: { siteUrl: wpUrl, username: wpUsername, applicationPassword: wpAppPassword },
      telegram: { botToken: tgBotToken, chatId: tgChatId },
      facebook: { pageId: fbPageId, pageAccessToken: fbAccessToken },
      bluesky: { handle: bskyHandle, appPassword: bskyAppPassword },
      pinterest: { accessToken: pinToken, boardId: pinBoardId },
    };
    saveCredentials(creds);
    setGeminiModel(selectedGeminiModel);
    localStorage.setItem('omnipost_backend_url', backendUrl.trim());
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
    confetti({ particleCount: 35, spread: 50, origin: { y: 0.6 } });
  };

  const runTest = async (id: string, fn: () => Promise<string>) => {
    setTesting(id);
    try {
      const msg = await fn();
      setStatusMap((p) => ({ ...p, [id]: { ok: true, msg } }));
    } catch (e: any) {
      setStatusMap((p) => ({ ...p, [id]: { ok: false, msg: e.message || 'Verification failed' } }));
    } finally {
      setTesting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              BYOK Accounts &amp; API Key Vault
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Bring Your Own Keys. Saved locally with zero recurring charges across all 28 tools.
            </p>
          </div>
        </div>
        <button onClick={handleSaveAll} className="nb-btn-yellow text-xs px-5 py-2.5 flex items-center gap-2">
          <Save className="w-4 h-4" />
          <span>{isSaved ? '✓ Saved All Keys!' : 'Save All Credentials'}</span>
        </button>
      </div>

      {/* MULTI-KEY GEMINI VAULT & PER-MODEL READINESS GRID */}
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Add Keys & 1-2-3 Guide */}
          <div className="lg:col-span-6 nb-card-static p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-extrabold text-[#FAFAFA]">
                Add Gemini API keys
              </span>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[11px] text-[#FFD21F] flex items-center gap-1 hover:underline"
              >
                aistudio.google.com/apikey <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <textarea
              rows={3}
              placeholder={"Paste one or more Gemini API keys (one per line):\nAIzaSy...\nAQ.Ab8..."}
              value={bulkKeysInput}
              onChange={(e) => setBulkKeysInput(e.target.value)}
              className="nb-input w-full px-3 py-2.5 text-xs font-mono"
            />
            <p className="text-[11px] text-[#A1A1AA]">
              You can paste several at once. Each one is tested with Google before it is saved.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={addingKeys}
                onClick={async () => {
                  setAddingKeys(true);
                  setStatusMap((p) => ({ ...p, gemini: { ok: true, msg: 'Testing keys with Google AI Studio...' } }));
                  try {
                    const res = await addAndVerifyGeminiKeys(bulkKeysInput);
                    const updated = loadSavedGeminiKeys();
                    setSavedGeminiKeys(updated);
                    if (updated[0]) setGeminiKey(updated[0].apiKey);
                    if (res.added.length > 0) {
                      setBulkKeysInput('');
                      confetti({ particleCount: 40, spread: 55, origin: { y: 0.6 } });
                    }
                    const summary = [
                      res.added.length > 0 ? `✓ Added ${res.added.length} verified key(s)` : '',
                      res.errors.length > 0 ? res.errors.join(' | ') : '',
                    ]
                      .filter(Boolean)
                      .join(' — ');
                    setStatusMap((p) => ({
                      ...p,
                      gemini: { ok: res.added.length > 0, msg: summary || 'No new keys added' },
                    }));
                  } catch (err: any) {
                    setStatusMap((p) => ({
                      ...p,
                      gemini: { ok: false, msg: err.message || 'Key verification failed' },
                    }));
                  } finally {
                    setAddingKeys(false);
                  }
                }}
                className="nb-btn-yellow text-xs px-4 py-2.5 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{addingKeys ? 'Testing Keys...' : 'Add keys'}</span>
              </button>

              <div className="flex items-center gap-2 ml-auto">
                <span className="font-mono text-[10px] uppercase text-[#A1A1AA]">Preferred:</span>
                <select
                  value={selectedGeminiModel}
                  onChange={(e) => {
                    setSelectedGeminiModel(e.target.value);
                    setGeminiModel(e.target.value);
                  }}
                  className="nb-input px-2.5 py-1.5 text-[11px] font-mono"
                >
                  {(savedGeminiKeys[0]?.models || [
                    { id: 'gemini-3.8-flash', displayName: 'Gemini 3.8 Flash' },
                    { id: 'gemini-3.8-pro', displayName: 'Gemini 3.8 Pro' },
                    { id: 'gemini-3.7-flash', displayName: 'Gemini 3.7 Flash' },
                  ]).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {statusMap.gemini && (
              <div
                className={`text-xs font-mono flex items-center gap-1.5 ${
                  statusMap.gemini.ok ? 'text-[#4ADE80]' : 'text-[#FF5E3A]'
                }`}
              >
                {statusMap.gemini.ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{statusMap.gemini.msg}</span>
              </div>
            )}

            <div className="border-t border-[#2B2B36] pt-4 space-y-2.5">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#A1A1AA]">
                GET A FREE KEY
              </p>
              <div className="space-y-2 text-xs text-[#D4D4D8]">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#FFD21F] text-[#09090B] font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>Open aistudio.google.com/apikey and sign in with a Google account.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#FFD21F] text-[#09090B] font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>Press Create API key and copy it.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#FFD21F] text-[#09090B] font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>Paste it above. More keys from other Google accounts give you more free posts a day.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: How rotation works & Your keys stay safe */}
          <div className="lg:col-span-6 space-y-5">
            <div className="nb-card-static p-5 space-y-2.5">
              <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">
                Auto-Rotation &amp; Daily Limits
              </h3>
              <ul className="space-y-2 text-xs text-[#D4D4D8]">
                <li className="flex items-start gap-2">
                  <span className="text-[#FFD21F] font-bold">•</span>
                  <span>When a model hits a rate limit, AlphaStudio automatically tries the next Ready model.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FFD21F] font-bold">•</span>
                  <span>When every model on a key is used up, the next key takes over.</span>
                </li>
                <li className="flex items-start gap-2 text-[#FAFAFA] font-medium">
                  <Clock className="w-4 h-4 text-[#FFD21F] shrink-0 mt-0.5" />
                  <span>
                    Google resets free limits every day. Next reset:{' '}
                    <strong className="font-mono text-[#FFD21F]">{getNextResetDisplay()}</strong>
                  </span>
                </li>
              </ul>
            </div>

            <div className="nb-card-static p-5 space-y-2.5">
              <h3 className="font-display text-sm font-extrabold text-[#FAFAFA] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#FFD21F]" /> Your keys stay safe
              </h3>
              <ul className="space-y-2 text-xs text-[#A1A1AA]">
                <li>• Saved locally in your browser Vault — never uploaded to third-party servers.</li>
                <li>• Masked after saving (`AQ.Ab8....aMOQ`) so full keys are never shown on screen.</li>
                <li>• Only used to write your own posts and videos, never shared.</li>
                <li>• Remove a key and it is deleted at once.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Saved Keys & Per-Model Readiness Cards */}
        {savedGeminiKeys.map((entry, idx) => {
          const readyCount = entry.models.filter((m) => m.status === 'ready').length;
          return (
            <div key={entry.id} className="nb-card-static p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
                    <Key className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-sm font-extrabold text-[#FAFAFA]">
                        Key {idx + 1} · <span className="font-mono">{entry.maskedKey}</span>
                      </span>
                      <span className="rounded-full border border-[#4ADE80]/40 bg-[#4ADE80]/15 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#4ADE80]">
                        {readyCount} models ready
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                      Added {new Date(entry.addedAt).toLocaleDateString()} · last used{' '}
                      {entry.lastUsedAt ? new Date(entry.lastUsedAt).toLocaleTimeString() : 'never'} ·{' '}
                      {entry.postsToday} posts written today
                    </p>
                  </div>
                </div>
              </div>

              {/* 4-Column Per-Model Status Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {entry.models.map((m) => {
                  const isPreferred = selectedGeminiModel === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelectedGeminiModel(m.id);
                        setGeminiModel(m.id);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all ${
                        isPreferred
                          ? 'border-[#FFD21F] bg-[#FFD21F]/10'
                          : 'border-[#2B2B36] bg-[#09090B] hover:border-[#FAFAFA]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            m.status === 'ready' ? 'bg-[#4ADE80]' : 'bg-[#FF5E3A]'
                          }`}
                        />
                        <span className="text-xs font-bold text-[#FAFAFA] truncate">
                          {m.displayName}
                        </span>
                      </span>
                      <span
                        className={`font-mono text-[10px] shrink-0 ${
                          m.status === 'ready' ? 'text-[#A1A1AA]' : 'text-[#FF5E3A]'
                        }`}
                      >
                        {m.status === 'ready' ? 'Ready' : 'Exhausted'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={checkingKeyId === entry.id}
                  onClick={async () => {
                    setCheckingKeyId(entry.id);
                    try {
                      const next = await refreshGeminiKeyModels(entry.id);
                      setSavedGeminiKeys(next);
                    } catch (err: any) {
                      setStatusMap((p) => ({
                        ...p,
                        gemini: { ok: false, msg: err.message || 'Model check failed' },
                      }));
                    } finally {
                      setCheckingKeyId(null);
                    }
                  }}
                  className="nb-btn-dark text-xs px-3.5 py-2 flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingKeyId === entry.id ? 'animate-spin' : ''}`} />
                  Check models
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = removeGeminiKey(entry.id);
                    setSavedGeminiKeys(next);
                    setGeminiKey(next[0]?.apiKey || '');
                  }}
                  className="nb-btn-dark text-xs px-3.5 py-2 flex items-center gap-1.5 text-[#FCA5A5] hover:border-[#FF5E3A]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Blogger */}
        <div className="nb-card-static p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-extrabold text-[#FAFAFA] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#FF5E3A]" /> Google Blogger v3
            </span>
            <button
              onClick={() => runTest('blogger', async () => {
                const res = await testBloggerConnection({ blogId: bloggerBlogId, apiKey: bloggerApiKey, accessToken: bloggerAccessToken });
                return `Connected to "${res.name}" (${res.postsCount} posts)`;
              })}
              className="font-mono text-xs text-[#22D3EE] hover:underline"
            >
              Test Connection
            </button>
          </div>

          {/* Direct Google OAuth Login for Blogger */}
          <div className="p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] space-y-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Google OAuth Client ID (apps.googleusercontent.com)"
                value={googleClientId}
                onChange={(e) => setGoogleClientId(e.target.value)}
                className="nb-input flex-1 px-2.5 py-1.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={launchBloggerGoogleLogin}
                className="nb-btn-yellow text-xs px-3.5 py-1.5 flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>Sign in with Google</span>
              </button>
            </div>
            {bloggerBlogs.length > 1 && (
              <select
                value={bloggerBlogId}
                onChange={(e) => setBloggerBlogId(e.target.value)}
                className="nb-input w-full px-2.5 py-1.5 text-xs font-mono"
              >
                {bloggerBlogs.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.id})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <input type="text" placeholder="Blog ID" value={bloggerBlogId} onChange={(e) => setBloggerBlogId(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="password" placeholder="API v3 Key" value={bloggerApiKey} onChange={(e) => setBloggerApiKey(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="password" placeholder="OAuth Token" value={bloggerAccessToken} onChange={(e) => setBloggerAccessToken(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
          </div>
          {statusMap.blogger && <div className={`text-xs font-mono ${statusMap.blogger.ok ? 'text-[#4ADE80]' : 'text-[#FF5E3A]'}`}>{statusMap.blogger.msg}</div>}
        </div>

        {/* WordPress */}
        <div className="nb-card-static p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-extrabold text-[#FAFAFA] flex items-center gap-2">
              <FileCode className="w-4 h-4 text-[#60A5FA]" /> WordPress REST API
            </span>
            <button
              onClick={() => runTest('wp', async () => {
                const res = await testWordPressConnection({ siteUrl: wpUrl, username: wpUsername, applicationPassword: wpAppPassword });
                return `Connected as ${res.user}`;
              })}
              className="font-mono text-xs text-[#22D3EE] hover:underline"
            >
              Test Connection
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="text" placeholder="Site URL" value={wpUrl} onChange={(e) => setWpUrl(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="text" placeholder="Username" value={wpUsername} onChange={(e) => setWpUsername(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs" />
            <input type="password" placeholder="App Password" value={wpAppPassword} onChange={(e) => setWpAppPassword(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
          </div>
          {statusMap.wp && <div className={`text-xs font-mono ${statusMap.wp.ok ? 'text-[#4ADE80]' : 'text-[#FF5E3A]'}`}>{statusMap.wp.msg}</div>}
        </div>

        {/* Telegram & Facebook & Bluesky & Pinterest */}
        <div className="nb-card-static p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-extrabold text-[#FAFAFA] flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#22D3EE]" /> Social &amp; Pinterest Tokens
            </span>
            <button
              onClick={() => runTest('tg', async () => {
                await postToTelegram({ botToken: tgBotToken, chatId: tgChatId }, '✓ <b>AlphaStudio</b> Telegram connection verified!');
                return `Ping sent to ${tgChatId}`;
              })}
              className="font-mono text-xs text-[#22D3EE] hover:underline"
            >
              Ping Telegram
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="password" placeholder="Telegram Bot Token" value={tgBotToken} onChange={(e) => setTgBotToken(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="text" placeholder="Telegram @ChatID" value={tgChatId} onChange={(e) => setTgChatId(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="text" placeholder="Facebook Page ID" value={fbPageId} onChange={(e) => setFbPageId(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="password" placeholder="Facebook Page Token" value={fbAccessToken} onChange={(e) => setFbAccessToken(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="text" placeholder="Bluesky Handle (user.bsky.social)" value={bskyHandle} onChange={(e) => setBskyHandle(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="password" placeholder="Bluesky App Password" value={bskyAppPassword} onChange={(e) => setBskyAppPassword(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="password" placeholder="Pinterest v5 Token" value={pinToken} onChange={(e) => setPinToken(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
            <input type="text" placeholder="Pinterest Board ID" value={pinBoardId} onChange={(e) => setPinBoardId(e.target.value)} className="nb-input px-2.5 py-1.5 text-xs font-mono" />
          </div>
          {statusMap.tg && <div className={`text-xs font-mono ${statusMap.tg.ok ? 'text-[#4ADE80]' : 'text-[#FF5E3A]'}`}>{statusMap.tg.msg}</div>}
          <button
            onClick={() => runTest('bsky', async () => {
              await publishToBluesky({ handle: bskyHandle, appPassword: bskyAppPassword }, '⚡ AlphaStudio AT Protocol ping verified!');
              return `Verified Bluesky session for ${bskyHandle}`;
            })}
            className="hidden"
          />
        </div>
      </div>

      {/* Render + MongoDB Atlas Sync */}
      <div className="nb-card-static p-5 space-y-3">
        <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#FAFAFA]">
          <Server className="w-4 h-4 text-[#FFD21F]" /> Free Render Backend URL (CORS Fetch Proxy &amp; MongoDB Atlas M0)
        </div>
        <p className="text-xs text-[#A1A1AA]">
          Optional: Connect your free deployed `server/` URL so AEO Checker, Keyword Research, News Maker &amp; Website-to-Social inspect any site cleanly without CORS limits.
        </p>
        <input
          type="text"
          placeholder="https://your-alphapost-api.onrender.com (or http://localhost:5000 locally)"
          value={backendUrl}
          onChange={(e) => setBackendUrl(e.target.value)}
          className="nb-input w-full max-w-lg px-3 py-2 text-xs font-mono"
        />
      </div>
    </div>
  );
};
