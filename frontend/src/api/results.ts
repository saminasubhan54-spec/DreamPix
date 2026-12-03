import { apiClient } from './client';
import { shouldUseStaticData } from './staticStore';
import { PromptResult } from '../types';

export const resultsApi = {
  async getByPromptId(promptId: number): Promise<PromptResult[]> {
    if (shouldUseStaticData()) {
      return [];
    }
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
    creator_handle?: string;
  }): Promise<{ id: number; status: string; image_url?: string; [key: string]: any }> {
    const formData = new FormData();
    formData.append('prompt_id', String(data.prompt_id));
    formData.append('image', data.image);
    if (data.caption) {
      formData.append('caption', data.caption);
    }
    if (data.creator_handle) {
      formData.append('creator_handle', data.creator_handle);
    }

    const response = await apiClient.upload<{ id: number; status: string; image_url?: string; [key: string]: any }>(
      '/results',
      formData
    );

    if (!response.success || !response.data) {
      const errorMsg = response.message || 'Failed to upload result';
      console.error('[resultsApi] Upload failed:', errorMsg);
      throw new Error(errorMsg);
    }

    return response.data;
  },

  async upvote(id: number): Promise<void> {
    await apiClient.post(`/results/${id}/upvote`);
  },

  async report(id: number, reason: string): Promise<void> {
    await apiClient.post(`/results/${id}/report`, { reason });
  },
};
