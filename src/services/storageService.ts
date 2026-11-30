/**
 * Central Credential & Account Storage Service
 * Manages BYOK keys, connected Blogger websites, and social credentials locally.
 */

export interface SavedBloggerSite {
  blogId: string;
  name: string;
  url: string;
  apiKey?: string;
  accessToken?: string;
  postsCount?: number;
  addedAt: string;
}

export interface AccountSettings {
  geminiApiKey: string;
  blogger: {
    blogId: string;
    apiKey: string;
    accessToken: string;
  };
  bloggerSites: SavedBloggerSite[];
  wordpress: {
    siteUrl: string;
    username: string;
    applicationPassword: string;
  };
  facebook: {
    pageId: string;
    pageAccessToken: string;
  };
  telegram: {
    botToken: string;
    chatId: string;
  };
  bluesky: {
    handle: string;
    appPassword: string;
  };
  pinterest: {
    accessToken: string;
    boardId: string;
  };
}

export type AppCredentials = AccountSettings;

const STORAGE_KEY = 'alphapost_accounts_config';

const DEFAULT_SETTINGS: AccountSettings = {
  geminiApiKey: '',
  blogger: { blogId: '', apiKey: '', accessToken: '' },
  bloggerSites: [],
  wordpress: { siteUrl: '', username: '', applicationPassword: '' },
  facebook: { pageId: '', pageAccessToken: '' },
  telegram: { botToken: '', chatId: '' },
  bluesky: { handle: '', appPassword: '' },
  pinterest: { accessToken: '', boardId: '' },
};

export const getSavedAccounts = (): AccountSettings => {
  try {
    const data = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('alphatake_accounts_config');
    if (!data) {
      const legacyGemini = localStorage.getItem('alphapost_gemini_key') || '';
      return { ...DEFAULT_SETTINGS, geminiApiKey: legacyGemini };
    }
    const parsed = JSON.parse(data);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      blogger: { ...DEFAULT_SETTINGS.blogger, ...(parsed.blogger || {}) },
      bloggerSites: Array.isArray(parsed.bloggerSites) ? parsed.bloggerSites : [],
      wordpress: { ...DEFAULT_SETTINGS.wordpress, ...(parsed.wordpress || {}) },
      facebook: { ...DEFAULT_SETTINGS.facebook, ...(parsed.facebook || {}) },
      telegram: { ...DEFAULT_SETTINGS.telegram, ...(parsed.telegram || {}) },
      bluesky: { ...DEFAULT_SETTINGS.bluesky, ...(parsed.bluesky || {}) },
      pinterest: { ...DEFAULT_SETTINGS.pinterest, ...(parsed.pinterest || {}) },
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveAccounts = (settings: AccountSettings): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  if (settings.geminiApiKey) {
    localStorage.setItem('alphapost_gemini_key', settings.geminiApiKey);
  }
};

export const loadCredentials = getSavedAccounts;
export const saveCredentials = saveAccounts;

export interface BloggerAutomationRule {
  id: string;
  name: string;
  blogId: string;
  blogName: string;
  blogUrl: string;
  writeMode: 'category' | 'prompt';
  category: string;
  customPrompt: string;
  lengthRange: string;
  writingStyle: string;
  internalLinksCount: number;
  externalLinksCount: number;
  postsPerDay: number;
  makeTitlePicture: boolean;
  shareBluesky: boolean;
  shareTelegram: boolean;
  active: boolean;
  articlesPublished: number;
  lastRunAt?: string;
  createdAt: string;
}

const AUTOMATIONS_KEY = 'alphapost_blogger_automations';

export const loadBloggerAutomations = (): BloggerAutomationRule[] => {
  try {
    const raw = localStorage.getItem(AUTOMATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveBloggerAutomations = (rules: BloggerAutomationRule[]): void => {
  localStorage.setItem(AUTOMATIONS_KEY, JSON.stringify(rules));
};
