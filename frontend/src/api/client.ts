import { ApiResponse } from '../types';

const getApiUrl = (): string => {
  return (import.meta as any).env?.VITE_API_URL || '/api/v1';
};

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = getApiUrl();
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;

    let currentLang = 'en';
    let token: string | null = null;
    try {
      const storedLang = localStorage.getItem('prompteo_language') || localStorage.getItem('promptdeck_language');
      if (storedLang) {
        currentLang = storedLang.replace(/^"|"$/g, '').trim() || 'en';
      }
      token = localStorage.getItem('prompteo_auth_token') || localStorage.getItem('promptdeck_auth_token');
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
        return {
          success: false,
          data: null as unknown as T,
          message: 'Invalid response from server',
        };
      }

      if (!response.ok) {
        return {
          success: false,
          data: null as unknown as T,
          message: data?.message || `Server error (${response.status})`,
        };
      }

      return data;
    } catch (err: any) {
      return {
        success: false,
        data: null as unknown as T,
        message: err?.message || 'Network connection error',
      };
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
