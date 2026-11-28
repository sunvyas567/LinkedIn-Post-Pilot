// src/platform/client.ts
import axios from 'axios';
import {
  SAAS_API_BASE_URL,
  APP_API_BASE_URL,
  SAAS_CONFIG,
} from './config';

// ==========================================
// 1. Auth & Header Helpers
// ==========================================

export function getAuthToken(): string | null {
  return localStorage.getItem(SAAS_CONFIG.tokenStorageKey);
}

export function saveAuthToken(token: string): void {
  localStorage.setItem(SAAS_CONFIG.tokenStorageKey, token);
}

export function clearAuthToken(): void {
  localStorage.removeItem(SAAS_CONFIG.tokenStorageKey);
  localStorage.removeItem(SAAS_CONFIG.demoStorageKey);
}

export function authHeaders(): Record<string, string> {
  const token = getAuthToken();

  const headers: Record<string, string> = {
    'X-App-ID': SAAS_CONFIG.appId,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export function getHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...authHeaders(),
  };
}

// ==========================================
// 2. Base HTTP Request Handler (Supports JSON & FormData)
// ==========================================

function attachAxiosDataCompat<T>(payload: T): T {
  // Allows callers using either `res` directly OR `res.data` to work identically
  if (payload && typeof payload === 'object' && !('data' in payload)) {
    Object.defineProperty(payload, 'data', {
      value: payload,
      enumerable: false,
      configurable: true,
    });
  }
  return payload;
}

export async function request<T = any>(url: string, init: RequestInit = {}): Promise<T> {
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;

  const mergedHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...authHeaders(),
    ...((init.headers as Record<string, string>) || {}),
  };

  if (isFormData) {
    delete mergedHeaders['Content-Type'];
  }

  const response = await fetch(url, {
    ...init,
    headers: mergedHeaders,
  });

  const text = await response.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      (typeof data?.detail === 'string' ? data.detail : data?.detail?.message) ||
      data?.message ||
      `Request failed with status ${response.status}`;
    const err: any = new Error(message);
    err.response = { status: response.status, data };
    throw err;
  }

  return attachAxiosDataCompat(data as T);
}

// ==========================================
// 3. SaaS Client (Used by AuthContext, Login, Register, LicenseManager & Modals)
// ==========================================

export const saasClient = {
  getAuthToken,
  saveAuthToken,
  clearAuthToken,
  authHeaders,
  getHeaders,

  async get<T = any>(path: string, config?: { headers?: Record<string, string> }): Promise<T> {
    const url = path.startsWith('http') ? path : `${SAAS_API_BASE_URL}${path}`;
    return request<T>(url, { method: 'GET', headers: config?.headers });
  },

  async post<T = any>(
    path: string,
    body?: any,
    config?: { headers?: Record<string, string> }
  ): Promise<T> {
    const url = path.startsWith('http') ? path : `${SAAS_API_BASE_URL}${path}`;
    const formattedBody =
      body === undefined
        ? undefined
        : body instanceof FormData
        ? body
        : JSON.stringify(body);

    return request<T>(url, {
      method: 'POST',
      body: formattedBody,
      headers: config?.headers,
    });
  },

  async put<T = any>(
    path: string,
    body?: any,
    config?: { headers?: Record<string, string> }
  ): Promise<T> {
    const url = path.startsWith('http') ? path : `${SAAS_API_BASE_URL}${path}`;
    return request<T>(url, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      headers: config?.headers,
    });
  },

  async delete<T = any>(path: string, config?: { headers?: Record<string, string> }): Promise<T> {
    const url = path.startsWith('http') ? path : `${SAAS_API_BASE_URL}${path}`;
    return request<T>(url, { method: 'DELETE', headers: config?.headers });
  },
  async patch<T = any>(
    path: string,
    body?: any,
    config?: { headers?: Record<string, string> }
  ): Promise<T> {
    const url = path.startsWith('http') ? path : `${SAAS_API_BASE_URL}${path}`;
    return request<T>(url, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      headers: config?.headers,
    });
  },
};

export const appClient = axios.create({ baseURL: APP_API_BASE_URL });

appClient.interceptors.request.use((config) => {
  for (const [key, value] of Object.entries(authHeaders())) {
    config.headers.set(key, value);
  }
  return config;
});
