import type { Video, Short, User, TaskStatus, Plan, UsageInfo, CheckoutSession } from '@/types';
import { getSession } from 'next-auth/react';

const API_BASE = '/api/backend';

export class ApiError extends Error {
  status: number;
  detail?: string;

  constructor(status: number, message: string, detail?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

interface RequestOptions {
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

// --- Backend JWT Token Cache ---
let cachedBackendToken: string | null = null;
let tokenExpiresAt = 0;

async function getBackendToken(): Promise<string | null> {
  // Return cached token if still valid (with 60s buffer)
  if (cachedBackendToken && Date.now() < tokenExpiresAt - 60000) {
    return cachedBackendToken;
  }

  try {
    const session = await getSession();
    const googleAccessToken = (session as unknown as { accessToken?: string })?.accessToken;

    if (!googleAccessToken) {
      return null;
    }

    // Exchange Google token for backend JWT
    const response = await fetch(`${API_BASE}/auth/google/token-exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ google_access_token: googleAccessToken }),
    });

    if (!response.ok) {
      cachedBackendToken = null;
      return null;
    }

    const data = await response.json();
    cachedBackendToken = data.access_token;
    // Backend JWT typically expires in 30 min; cache for 25 min
    tokenExpiresAt = Date.now() + 25 * 60 * 1000;
    return cachedBackendToken;
  } catch {
    return null;
  }
}

// Clear token cache on sign out
export function clearTokenCache() {
  cachedBackendToken = null;
  tokenExpiresAt = 0;
}

async function request<T>(
  method: string,
  endpoint: string,
  body?: unknown,
  options?: RequestOptions
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options?.headers,
  };

  // Get backend JWT (exchanges Google token automatically)
  const backendToken = await getBackendToken();
  if (backendToken) {
    headers['Authorization'] = `Bearer ${backendToken}`;
  }

  const config: RequestInit = {
    method,
    headers,
    signal: options?.signal,
  };

  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    // If 401, clear cached token and retry once
    if (response.status === 401 && cachedBackendToken) {
      cachedBackendToken = null;
      tokenExpiresAt = 0;
      const retryToken = await getBackendToken();
      if (retryToken) {
        headers['Authorization'] = `Bearer ${retryToken}`;
        const retryResponse = await fetch(url, { ...config, headers });
        if (retryResponse.ok) {
          if (retryResponse.status === 204) return undefined as T;
          return retryResponse.json() as Promise<T>;
        }
      }
    }

    let errorMessage = `Request failed with status ${response.status}`;
    let detail: string | undefined;

    try {
      const errorBody = await response.json();
      errorMessage = errorBody.message || errorBody.detail || errorMessage;
      detail = errorBody.detail;
    } catch {
      // Response body is not JSON
    }

    throw new ApiError(response.status, errorMessage, detail);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// --- API Methods ---

export const api = {
  get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return request<T>('GET', endpoint, undefined, options);
  },

  post<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return request<T>('POST', endpoint, body, options);
  },

  put<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return request<T>('PUT', endpoint, body, options);
  },

  delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return request<T>('DELETE', endpoint, undefined, options);
  },

  // --- Typed Endpoints ---

  users: {
    me(): Promise<User> {
      return api.get<User>('/users/me');
    },
    update(data: Partial<User>): Promise<User> {
      return api.put<User>('/users/me', data);
    },
  },

  videos: {
    list(): Promise<Video[]> {
      return api.get<Video[]>('/videos');
    },
    get(id: number): Promise<Video> {
      return api.get<Video>(`/videos/${id}`);
    },
    upload(formData: FormData): Promise<Video> {
      // Special case: don't set Content-Type for FormData
      return fetch(`${API_BASE}/videos/upload`, {
        method: 'POST',
        body: formData,
      }).then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new ApiError(res.status, err.message || 'Upload failed', err.detail);
        }
        return res.json();
      });
    },
    delete(id: number): Promise<void> {
      return api.delete<void>(`/videos/${id}`);
    },
  },

  shorts: {
    list(videoId?: number): Promise<Short[]> {
      const endpoint = videoId ? `/shorts?video_id=${videoId}` : '/shorts';
      return api.get<Short[]>(endpoint);
    },
    get(id: number): Promise<Short> {
      return api.get<Short>(`/shorts/${id}`);
    },
    download(id: number): string {
      return `${API_BASE}/shorts/${id}/download`;
    },
  },

  tasks: {
    status(taskId: string): Promise<TaskStatus> {
      return api.get<TaskStatus>(`/tasks/${taskId}`);
    },
  },

  payments: {
    plans(): Promise<{ plans: Plan[] }> {
      return api.get<{ plans: Plan[] }>('/payments/plans');
    },
    usage(): Promise<UsageInfo> {
      return api.get<UsageInfo>('/payments/usage');
    },
    checkout(plan: string): Promise<CheckoutSession> {
      return api.post<CheckoutSession>(`/payments/checkout?plan=${plan}`);
    },
    billingPortal(): Promise<{ portal_url: string }> {
      return api.post<{ portal_url: string }>('/payments/billing-portal');
    },
  },
};

export default api;
