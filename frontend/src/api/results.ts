import { apiClient } from './client';
import { PromptResult } from '../types';

export const resultsApi = {
  async getByPromptId(promptId: number): Promise<PromptResult[]> {
    const response = await apiClient.get<{ items: PromptResult[] }>(
      `/prompts/${promptId}/results`
    );
    if (response?.data && Array.isArray((response.data as any).items)) {
      return (response.data as any).items;
    }
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    return [];
  },

  async upload(data: {
    prompt_id: number;
    image: File;
    caption?: string;
  }): Promise<{ id: number; status: string; image_url?: string }> {
    const formData = new FormData();
    formData.append('prompt_id', String(data.prompt_id));
    formData.append('image', data.image);
    if (data.caption) formData.append('caption', data.caption);

    let token: string | null = null;
    try {
      token = localStorage.getItem('prompteo_auth_token') || localStorage.getItem('promptdeck_auth_token');
      if (token) {
        token = token.replace(/^"|"$/g, '').trim();
      }
    } catch {
      // ignore
    }

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(
      `${(import.meta as any).env?.VITE_API_URL || '/api/v1'}/results`,
      {
        method: 'POST',
        headers,
        body: formData,
      }
    );

    const json = await response.json().catch(() => null);

    if (!response.ok || (json && json.success === false)) {
      const errorMsg = json?.message || json?.error || `Upload failed (${response.status})`;
      throw new Error(errorMsg);
    }

    return json?.data || json;
  },

  async upvote(id: number): Promise<void> {
    await apiClient.post(`/results/${id}/upvote`);
  },

  async report(id: number, reason: string): Promise<void> {
    await apiClient.post(`/results/${id}/report`, { reason });
  },
};
