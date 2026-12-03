import { apiClient } from './client';
import { shouldUseStaticData, staticStore } from './staticStore';

export const submissionsApi = {
  async submit(data: {
    title: string;
    prompt_body: string;
    negative_prompt?: string;
    category_id: number;
    tags?: string;
    input_requirement?: string;
    best_models?: string;
    difficulty?: string;
    image_url?: string;
  }): Promise<{ id: number }> {
    if (shouldUseStaticData()) {
      return staticStore.submitPromptLocal(data);
    }
    const response = await apiClient.post<{ id: number }>('/submissions', data);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to submit prompt');
    }
    return response.data;
  },
};
