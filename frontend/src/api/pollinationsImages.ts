export type AiImageSize = '1024x1024' | '1024x1536' | '1536x1024';

const dimensions: Record<AiImageSize, [number, number]> = {
  '1024x1024': [768, 768],
  '1024x1536': [544, 768],
  '1536x1024': [768, 544],
};

export const pollinationsImagesApi = {
  async generate(prompt: string, size: AiImageSize): Promise<Blob> {
    const [width, height] = dimensions[size];
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}`;
    const response = await fetch(url);

    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('Retry-After')) || 45;
      throw new Error(`Free image limit reached. Please try again in about ${retryAfter} seconds.`);
    }

    if (!response.ok) {
      throw new Error(`Image service is temporarily unavailable (${response.status}). Please try again later.`);
    }

    const image = await response.blob();
    if (!image.type.startsWith('image/')) {
      throw new Error('Image service returned an invalid response. Please try again.');
    }

    return image;
  },
};
