export const imageToPromptApi = {
  async generate(image: File): Promise<{ prompt: string }> {
    const formData = new FormData();
    formData.append('image', image);

    const response = await fetch(
      `${(import.meta as any).env?.VITE_API_URL || '/api/v1'}/image-to-prompt`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error('Failed to generate prompt from image');
    }

    const data = await response.json();
    if (data && data.prompt) return data;
    throw new Error('Invalid response from server');
  },
};
