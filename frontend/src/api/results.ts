import { apiClient } from './client';
import { PromptResult } from '../types';

export const resultsApi = {
  async getByPromptId(promptId: number): Promise<PromptResult[]> {
    const response = await apiClient.get<{ items: PromptResult[] }>(
      `/prompts/${promptId}/results`
    );
    return response.data.items || [];
  },

  async upload(data: {
    prompt_id: number;
    image: File;
    caption?: string;
  }): Promise<{ id: number }> {
    const formData = new FormData();
    formData.append('prompt_id', String(data.prompt_id));
    formData.append('image', data.image);
    if (data.caption) formData.append('caption', data.caption);

    const response = await fetch(
      `${(import.meta as any).env?.VITE_API_URL || '/api/v1'}/results`,
      {
        method: 'POST',
        body: formData,
      }
    );
    return response.json();
  },

  async upvote(id: number): Promise<void> {
    await apiClient.post(`/results/${id}/upvote`);
  },

  async report(id: number, reason: string): Promise<void> {
    await apiClient.post(`/results/${id}/report`, { reason });
  },
};
