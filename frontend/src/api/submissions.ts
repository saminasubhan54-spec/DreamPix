import { apiClient } from './client';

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
    const response = await apiClient.post<{ id: number }>('/submissions', data);
    return response.data;
  },
};
