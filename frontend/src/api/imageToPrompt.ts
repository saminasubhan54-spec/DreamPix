import { apiClient } from './client';

export const imageToPromptApi = {
  async generate(image: File): Promise<{ prompt: string }> {
    const formData = new FormData();
    formData.append('image', image);

    const response = await apiClient.upload<{ prompt: string }>('/image-to-prompt', formData);

    if (!response.success || !response.data?.prompt) {
      throw new Error(response.message || 'Failed to generate prompt from image');
    }

    return response.data;
  },
};
