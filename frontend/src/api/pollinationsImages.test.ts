import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pollinationsImagesApi } from './pollinationsImages';

const fetchMock = vi.fn<typeof fetch>();

describe('pollinationsImagesApi', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('requests a free image using the selected portrait dimensions', async () => {
    fetchMock.mockResolvedValue(new Response('image-data', {
      status: 200,
      headers: { 'Content-Type': 'image/png' },
    }));

    const image = await pollinationsImagesApi.generate('cat in space', '1024x1536');

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/prompt/cat%20in%20space?width=544&height=768'),
    );
    expect(image.type).toBe('image/png');
  });

  it('shows the provider cooldown when the free limit is reached', async () => {
    fetchMock.mockResolvedValue(new Response(null, {
      status: 429,
      headers: { 'Retry-After': '20' },
    }));

    await expect(pollinationsImagesApi.generate('a landscape', '1536x1024'))
      .rejects.toThrow('try again in about 20 seconds');
  });

  it('rejects a successful response that is not an image', async () => {
    fetchMock.mockResolvedValue(new Response('not an image', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    }));

    await expect(pollinationsImagesApi.generate('a portrait', '1024x1024'))
      .rejects.toThrow('returned an invalid response');
  });
});
