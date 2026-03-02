// API Client for Pakrate Backend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Storage keys
const TOKEN_KEY = 'pakrate_token';
const USER_KEY = 'pakrate_user';

// Get stored token
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

// Set token
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

// Remove token
export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Get stored user
export function getStoredUser(): any | null {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
}

// Set stored user
export function setStoredUser(user: any): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// API request helper
async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>
  };
  
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, {
      ...options,
      headers
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || data.error || 'Request failed');
    }
    
    return data;
  } catch (error: any) {
    console.error('API Error:', error);
    throw error;
  }
}

// Auth API
export const authApi = {
  register: (email: string, password: string, name: string) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    }),
  
  login: (email: string, password: string) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  
  googleAuth: (email: string, name: string, googleId: string) =>
    apiRequest('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ email, name, googleId })
    }),
  
  getMe: () =>
    apiRequest('/auth/me')
};

// User API
export const userApi = {
  getProfile: () =>
    apiRequest('/users/profile'),
  
  updateProfile: (updates: { name?: string; company?: string; website?: string }) =>
    apiRequest('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates)
    }),
  
  getUsage: () =>
    apiRequest('/users/usage'),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest('/users/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    }),
  
  deleteAccount: (password: string) =>
    apiRequest('/users/account', {
      method: 'DELETE',
      body: JSON.stringify({ password })
    })
};

// Apps API
export const appsApi = {
  getAll: () =>
    apiRequest('/apps'),
  
  getById: (id: string) =>
    apiRequest(`/apps/${id}`),
  
  create: (name: string, description?: string) =>
    apiRequest('/apps', {
      method: 'POST',
      body: JSON.stringify({ name, description })
    }),
  
  update: (id: string, updates: any) =>
    apiRequest(`/apps/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    }),
  
  delete: (id: string) =>
    apiRequest(`/apps/${id}`, {
      method: 'DELETE'
    }),
  
  deploy: (id: string) =>
    apiRequest(`/apps/${id}/deploy`, {
      method: 'POST'
    }),
  
  export: (id: string) =>
    apiRequest(`/apps/${id}/export`)
};

// AI API
export const aiApi = {
  generate: (prompt: string, appName?: string) =>
    apiRequest('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, appName })
    }),
  
  refine: (appId: string, message: string, currentCode?: any) =>
    apiRequest('/ai/refine', {
      method: 'POST',
      body: JSON.stringify({ appId, message, currentCode })
    }),
  
  getHistory: () =>
    apiRequest('/ai/history')
};

// Payments API
export const paymentsApi = {
  getConfig: () =>
    apiRequest('/payments/config'),
  
  createCheckoutSession: (plan: string, successUrl?: string, cancelUrl?: string) =>
    apiRequest('/payments/create-checkout-session', {
      method: 'POST',
      body: JSON.stringify({ plan, successUrl, cancelUrl })
    }),
  
  createPortalSession: () =>
    apiRequest('/payments/create-portal-session', {
      method: 'POST'
    }),
  
  getSubscription: () =>
    apiRequest('/payments/subscription')
};

export default {
  auth: authApi,
  user: userApi,
  apps: appsApi,
  ai: aiApi,
  payments: paymentsApi
};
