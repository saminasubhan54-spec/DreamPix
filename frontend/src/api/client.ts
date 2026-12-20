import { ApiResponse } from '../types';
import { Capacitor } from '@capacitor/core';

export const getApiBaseUrl = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    const apiUrl = envUrl.trim().replace(/\/+$/, '');
    if (Capacitor.isNativePlatform()) {
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(apiUrl);
      } catch {
        throw new Error('VITE_API_URL must be an absolute HTTPS URL in the mobile app.');
      }
      if (parsedUrl.protocol !== 'https:') {
        throw new Error('VITE_API_URL must use HTTPS in the mobile app.');
      }
    }
    return apiUrl;
  }
  if (Capacitor.isNativePlatform()) {
    throw new Error('VITE_API_URL must be set to your deployed HTTPS API before building the mobile app.');
  }
  return '/api/v1';
};

export const getApiUrl = getApiBaseUrl;

export const buildApiUrl = (endpoint: string): string => {
  const base = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${base}${cleanEndpoint}`;
};

export const getAuthToken = (): string | null => {
  try {
    const token = sessionStorage.getItem('prompteo_auth_token');
    return token ? token.trim() : null;
  } catch {
    return null;
  }
};

export const getCurrentLanguage = (): string => {
  try {
    const storedLang = localStorage.getItem('prompteo_lang') || localStorage.getItem('prompteo_language') || localStorage.getItem('promptdeck_language');
    if (storedLang) {
      return storedLang.replace(/^"|"$/g, '').trim() || 'en';
    }
  } catch {
    // fallback
  }
  return 'en';
};

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = buildApiUrl(endpoint);
    const currentLang = getCurrentLanguage();
    const token = getAuthToken();
    const isFormData = options.body instanceof FormData;

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Accept-Language': currentLang,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };

    // If body is NOT FormData and Content-Type is not set, default to application/json
    if (!isFormData && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    // Crucial: When sending FormData, NEVER set Content-Type header.
    // The browser must automatically set 'multipart/form-data; boundary=...'
    if (isFormData) {
      delete headers['Content-Type'];
      delete headers['content-type'];
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const contentType = response.headers.get('content-type') || '';
      let data: any = null;

      if (contentType.includes('application/json')) {
        data = await response.json().catch(() => null);
      } else {
        const text = await response.text().catch(() => '');
        console.warn(`[ApiClient] Non-JSON response received from ${url} [${response.status}]:`, text.slice(0, 300));
        return {
          success: false,
          data: null as unknown as T,
          message: response.status >= 500
            ? `Server error (${response.status})`
            : `Unexpected server response (${response.status})`,
          status: response.status,
        };
      }

      if (!response.ok || (data && data.success === false)) {
        console.error(`[ApiClient] Request error from ${url}:`, {
          status: response.status,
          statusText: response.statusText,
          response: data,
        });

        let errorMessage = data?.message || data?.error;
        if (!errorMessage && data?.errors) {
          if (typeof data.errors === 'string') {
            errorMessage = data.errors;
          } else if (typeof data.errors === 'object') {
            const firstErr = Object.values(data.errors).flat()[0];
            if (firstErr) errorMessage = String(firstErr);
          }
        }

        if (!errorMessage) {
          if (response.status === 413) {
            errorMessage = 'Uploaded file is too large (maximum 5MB allowed).';
          } else if (response.status === 422) {
            errorMessage = 'Invalid submission data. Please check required fields.';
          } else if (response.status === 401 || response.status === 403) {
            errorMessage = 'Authentication required. Please log in again.';
          } else if (response.status >= 500) {
            errorMessage = `Server error (${response.status}). Please try again later.`;
          } else {
            errorMessage = `Request failed (${response.status})`;
          }
        }

        return {
          success: false,
          data: null as unknown as T,
          message: errorMessage,
          errors: data?.errors,
          status: response.status,
        };
      }

      return {
        ...data,
        status: response.status,
      };
    } catch (err: any) {
      console.error(`[ApiClient] Network/Fetch error for ${url}:`, err);
      const isNetworkError = err?.message === 'Failed to fetch' || err?.name === 'TypeError';
      return {
        success: false,
        data: null as unknown as T,
        message: isNetworkError
          ? 'Unable to connect to the server. Please check your network connection or server status.'
          : (err?.message || 'Network connection error'),
        status: 0,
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

  async upload<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: formData,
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
