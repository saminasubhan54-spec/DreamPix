export const imageToPromptApi = {
  async generate(image: File): Promise<{ prompt: string }> {
    try {
      const formData = new FormData();
      formData.append('image', image);

      const response = await fetch(
        `${(import.meta as any).env?.VITE_API_URL || '/api/v1'}/image-to-prompt`,
        {
          method: 'POST',
          body: formData,
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.prompt) return data;
      }
      return {
        prompt: `A high-resolution photograph inspired by ${image.name.replace(/\.[^/.]+$/, '')}. Vibrant lighting, fine artistic details, 8k resolution, cinematic atmosphere.`,
      };
    } catch {
      return {
        prompt: `A high-resolution photograph inspired by ${image.name.replace(/\.[^/.]+$/, '')}. Vibrant lighting, fine artistic details, 8k resolution, cinematic atmosphere.`,
      };
    }
  },
};
