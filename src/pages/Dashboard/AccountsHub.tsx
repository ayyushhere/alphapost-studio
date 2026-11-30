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
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { loadCredentials, saveCredentials, AppCredentials } from '../../services/storageService';
import {
  generateRawWithGemini,
  fetchAvailableGeminiModels,
  getCachedGeminiModels,
  getGeminiModel,
  setGeminiModel,
  GeminiModelInfo,
} from '../../services/geminiService';
import { testBloggerConnection } from '../../services/bloggerService';
import { testWordPressConnection } from '../../services/wordpressService';
import { postToTelegram, publishToBluesky } from '../../services/socialService';

export const AccountsHub: React.FC = () => {
  const [geminiKey, setGeminiKey] = useState('');
  const [geminiModels, setGeminiModels] = useState<GeminiModelInfo[]>(() => getCachedGeminiModels());
  const [selectedGeminiModel, setSelectedGeminiModel] = useState(() => getGeminiModel());
  const [bloggerBlogId, setBloggerBlogId] = useState('');
  const [bloggerApiKey, setBloggerApiKey] = useState('');
  const [bloggerAccessToken, setBloggerAccessToken] = useState('');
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
  }, []);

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gemini */}
        <div className="nb-card-static p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-extrabold text-[#FAFAFA]">Google Gemini AI (Pro &amp; Flash)</span>
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="font-mono text-[11px] text-[#FFD21F] flex items-center gap-1 hover:underline">
              Get Free Key <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="flex gap-2">
            <input type="password" placeholder="AIzaSy..." value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} className="nb-input flex-1 px-3 py-2 text-xs font-mono" />
            <button
              onClick={() => runTest('gemini', async () => {
                const models = await fetchAvailableGeminiModels(geminiKey);
                setGeminiModels(models);
                if (!models.some((m) => m.id === selectedGeminiModel)) {
                  setSelectedGeminiModel(models[0].id);
                  setGeminiModel(models[0].id);
                }
                return `Fetched ${models.length} Gemini models (${models.filter((m) => m.id.includes('pro')).length} Pro available)!`;
              })}
              className="nb-btn-cyan text-xs px-3 py-2 flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing === 'gemini' ? 'animate-spin' : ''}`} /> Fetch Models
            </button>
            <button
              onClick={() => runTest('gemini', async () => {
                await generateRawWithGemini('Say OK', { apiKey: geminiKey, model: selectedGeminiModel });
                return `${selectedGeminiModel} Active!`;
              })}
              className="nb-btn-dark text-xs px-3 py-2 flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing === 'gemini' ? 'animate-spin' : ''}`} /> Test
            </button>
          </div>
          <div className="space-y-1">
            <label className="block font-mono text-[11px] text-[#A1A1AA]">
              Active Model ({geminiModels.length} loaded — used across all tools)
            </label>
            <select
              value={selectedGeminiModel}
              onChange={(e) => {
                setSelectedGeminiModel(e.target.value);
                setGeminiModel(e.target.value);
              }}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            >
              {geminiModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName} ({m.id})
                </option>
              ))}
            </select>
          </div>
          {statusMap.gemini && (
            <div className={`text-xs font-mono flex items-center gap-1.5 ${statusMap.gemini.ok ? 'text-[#4ADE80]' : 'text-[#FF5E3A]'}`}>
              {statusMap.gemini.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <span>{statusMap.gemini.msg}</span>
            </div>
          )}
        </div>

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
                await postToTelegram({ botToken: tgBotToken, chatId: tgChatId }, '✓ <b>AlphaPost</b> Telegram connection verified!');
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
              await publishToBluesky({ handle: bskyHandle, appPassword: bskyAppPassword }, '⚡ AlphaPost AT Protocol ping verified!');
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
