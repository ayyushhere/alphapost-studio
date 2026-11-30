import { getBackendBaseUrl } from './webFetchService';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
  plan: 'free' | 'pro';
  freePostLimit: number;
  postsUsed: number;
  remainingPosts: number | null;
  proExpiresAt?: string | null;
  isSuspended?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface PaymentOrder {
  id: string;
  userId: string;
  userEmail: string;
  planName: string;
  billingCycle: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  provider: string;
  transactionRef: string;
  status: 'pending' | 'paid' | 'rejected';
  createdAt: string;
}

export interface PublicPlatformConfig {
  defaultFreeLimit: number;
  proMonthlyPrice: number;
  proYearlyPrice: number;
  googleClientId: string;
  upiOrPaymentLink: string;
}

const TOKEN_KEY = 'alphapost_auth_token';
const USER_KEY = 'alphapost_user';

export const getAuthToken = (): string => localStorage.getItem(TOKEN_KEY) || '';

export const getCurrentUser = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return null;
    return {
      id: parsed.id || 'local-user',
      name: parsed.name || 'Creator',
      email: parsed.email,
      avatar: parsed.avatar || '',
      role: parsed.role || 'user',
      plan: parsed.plan || 'free',
      freePostLimit: parsed.freePostLimit ?? 20,
      postsUsed: parsed.postsUsed ?? 0,
      remainingPosts:
        parsed.plan === 'pro'
          ? null
          : Math.max(0, (parsed.freePostLimit ?? 20) - (parsed.postsUsed ?? 0)),
      proExpiresAt: parsed.proExpiresAt || null,
      isSuspended: Boolean(parsed.isSuspended),
    };
  } catch {
    return null;
  }
};

export const saveSession = (token: string, user: AuthUser) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('alphapost-auth-changed'));
};

export const logoutUser = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event('alphapost-auth-changed'));
};

const apiRequest = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const base = getBackendBaseUrl();
  if (!base) throw new Error('Backend URL not configured');
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    signal: AbortSignal.timeout(12000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
};

export const fetchPublicConfig = async (): Promise<PublicPlatformConfig> => {
  try {
    return await apiRequest<PublicPlatformConfig>('/api/config/public');
  } catch {
    return {
      defaultFreeLimit: 20,
      proMonthlyPrice: 9,
      proYearlyPrice: 79,
      googleClientId: (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '',
      upiOrPaymentLink: '',
    };
  }
};

export const registerWithEmail = async (
  name: string,
  email: string,
  password: string
): Promise<AuthUser> => {
  const data = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  saveSession(data.token, data.user);
  return data.user;
};

export const loginWithEmail = async (email: string, password: string): Promise<AuthUser> => {
  const data = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  saveSession(data.token, data.user);
  return data.user;
};

export const loginWithGoogle = async (payload: {
  idToken?: string;
  demoEmail?: string;
  demoName?: string;
}): Promise<AuthUser> => {
  const data = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  saveSession(data.token, data.user);
  return data.user;
};

export const refreshUserProfile = async (): Promise<AuthUser | null> => {
  if (!getAuthToken()) return getCurrentUser();
  try {
    const data = await apiRequest<{ user: AuthUser }>('/api/auth/me');
    saveSession(getAuthToken(), data.user);
    return data.user;
  } catch {
    return getCurrentUser();
  }
};

export const consumePostQuota = async (): Promise<{ allowed: boolean; user: AuthUser | null; message?: string }> => {
  const token = getAuthToken();
  const localUser = getCurrentUser();

  if (token) {
    try {
      const data = await apiRequest<{ allowed: boolean; user: AuthUser }>('/api/usage/consume', {
        method: 'POST',
      });
      saveSession(token, data.user);
      return { allowed: true, user: data.user };
    } catch (err: any) {
      return { allowed: false, user: localUser, message: err.message };
    }
  }

  // Local guest fallback (enforces 20 free posts even before signing in)
  const guestUsed = Number(localStorage.getItem('alphapost_guest_posts_used') || '0');
  if (localUser?.plan === 'pro' || localUser?.role === 'admin') {
    return { allowed: true, user: localUser };
  }
  const used = localUser ? localUser.postsUsed : guestUsed;
  const limit = localUser ? localUser.freePostLimit : 20;
  if (used >= limit) {
    return {
      allowed: false,
      user: localUser,
      message: `Free ${limit}-post limit reached! Upgrade to AlphaStudio Pro for unlimited posts.`,
    };
  }

  if (localUser) {
    const updated: AuthUser = {
      ...localUser,
      postsUsed: used + 1,
      remainingPosts: Math.max(0, limit - (used + 1)),
    };
    saveSession('', updated);
    return { allowed: true, user: updated };
  }
  localStorage.setItem('alphapost_guest_posts_used', String(used + 1));
  return { allowed: true, user: null };
};

export const submitProCheckout = async (
  billingCycle: 'monthly' | 'yearly',
  provider: 'card_checkout' | 'upi_manual',
  transactionRef?: string
) => {
  const data = await apiRequest<{ order: PaymentOrder; user: AuthUser }>('/api/billing/checkout', {
    method: 'POST',
    body: JSON.stringify({ billingCycle, provider, transactionRef }),
  });
  saveSession(getAuthToken(), data.user);
  return data;
};

export const fetchMyPayments = async (): Promise<PaymentOrder[]> => {
  return apiRequest<PaymentOrder[]>('/api/billing/my-payments');
};

export interface AdminOverviewResponse {
  stats: {
    totalUsers: number;
    proUsers: number;
    freeUsers: number;
    totalRevenue: number;
    pendingPayments: number;
    totalPostsUsed: number;
  };
  users: AuthUser[];
  payments: PaymentOrder[];
  settings: PublicPlatformConfig;
}

export const fetchAdminOverview = async (): Promise<AdminOverviewResponse> => {
  return apiRequest<AdminOverviewResponse>('/api/admin/overview');
};

export const adminUpdateUser = async (
  userId: string,
  patch: Partial<Pick<AuthUser, 'plan' | 'role' | 'freePostLimit' | 'postsUsed' | 'isSuspended'>>
) => {
  return apiRequest<{ user: AuthUser }>(`/api/admin/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
};

export const adminUpdatePayment = async (paymentId: string, status: 'paid' | 'rejected') => {
  return apiRequest<{ payment: PaymentOrder }>(`/api/admin/payments/${paymentId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};

export const adminSaveSettings = async (settings: Partial<PublicPlatformConfig>) => {
  return apiRequest<{ settings: PublicPlatformConfig }>('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
};
