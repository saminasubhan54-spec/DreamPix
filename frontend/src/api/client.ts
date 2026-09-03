import { ApiResponse } from '../types';
import { MOCK_CATEGORIES, MOCK_PROMPTS, MOCK_RESULTS } from './mockData';

const getApiUrl = (): string => {
  return (import.meta as any).env?.VITE_API_URL || '/api/v1';
};

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = getApiUrl();
  }

  private getMockResponse<T>(endpoint: string): ApiResponse<T> {
    const cleanEndpoint = endpoint.split('?')[0];

    if (cleanEndpoint.startsWith('/categories/')) {
      const idStr = cleanEndpoint.replace('/categories/', '');
      const id = parseInt(idStr, 10);
      const cat = MOCK_CATEGORIES.find((c) => c.id === id) || MOCK_CATEGORIES[0];
      return { success: true, data: cat as unknown as T, message: null };
    }

    if (cleanEndpoint === '/categories') {
      return {
        success: true,
        message: null,
        data: {
          items: MOCK_CATEGORIES,
          pagination: {
            total: MOCK_CATEGORIES.length,
            page: 1,
            per_page: 20,
            total_pages: 1,
          },
        } as unknown as T,
      };
    }

    if (cleanEndpoint === '/trending' || cleanEndpoint.includes('/trending')) {
      return {
        success: true,
        message: null,
        data: {
          items: MOCK_PROMPTS,
        } as unknown as T,
      };
    }

    if (cleanEndpoint.startsWith('/prompts/')) {
      const pathPart = cleanEndpoint.replace('/prompts/', '');
      if (pathPart === 'search') {
        return {
          success: true,
          message: null,
          data: {
            items: MOCK_PROMPTS,
            pagination: {
              total: MOCK_PROMPTS.length,
              page: 1,
              per_page: 20,
              total_pages: 1,
            },
          } as unknown as T,
        };
      }
      const id = parseInt(pathPart, 10);
      if (!isNaN(id)) {
        const prompt = MOCK_PROMPTS.find((p) => p.id === id) || MOCK_PROMPTS[0];
        return { success: true, data: prompt as unknown as T, message: null };
      }
    }

    if (cleanEndpoint === '/prompts') {
      return {
        success: true,
        message: null,
        data: {
          items: MOCK_PROMPTS,
          pagination: {
            total: MOCK_PROMPTS.length,
            page: 1,
            per_page: 20,
            total_pages: 1,
          },
        } as unknown as T,
      };
    }

    if (cleanEndpoint.includes('/results')) {
      return {
        success: true,
        message: null,
        data: { items: [] } as unknown as T,
      };
    }

    return {
      success: true,
      message: null,
      data: { success: true } as unknown as T,
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const method = (options.method || 'GET').toUpperCase();
    const isStrictApiEndpoint = endpoint.startsWith('/auth/') ||
      endpoint.startsWith('/user/') ||
      endpoint.startsWith('/submissions') ||
      (endpoint.startsWith('/prompts') && method !== 'GET');

    let currentLang = 'en';
    let token: string | null = null;
    try {
      const storedLang = localStorage.getItem('promptdeck_language');
      if (storedLang) {
        currentLang = storedLang.replace(/^"|"$/g, '').trim() || 'en';
      }
      token = localStorage.getItem('promptdeck_auth_token');
      if (token) {
        token = token.replace(/^"|"$/g, '').trim();
      }
    } catch {
      // fallback
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept-Language': currentLang,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const contentType = response.headers.get('content-type') || '';
      let data: any;

      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        if (isStrictApiEndpoint) {
          return { success: false, data: null as unknown as T, message: 'Invalid response from server' };
        }
        return this.getMockResponse<T>(endpoint);
      }

      if (!response.ok) {
        if (isStrictApiEndpoint) {
          return {
            success: false,
            data: null as unknown as T,
            message: data?.message || `Server error (${response.status})`,
          };
        }
        return this.getMockResponse<T>(endpoint);
      }

      return data;
    } catch (err: any) {
      if (isStrictApiEndpoint) {
        return {
          success: false,
          data: null as unknown as T,
          message: err?.message || 'Network connection error',
        };
      }
      return this.getMockResponse<T>(endpoint);
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async put<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
