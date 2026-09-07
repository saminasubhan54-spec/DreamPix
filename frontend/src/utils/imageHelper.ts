import {
  person, videocam, heart, personCircle, briefcase,
  shirt, cube, calendar, gameController, construct,
  compass, paw, home, image, shareSocial, sparkles,
  create, codeSlash, megaphone, book, colorPalette,
} from 'ionicons/icons';
import { Prompt } from '../types';

export const CATEGORY_GRADIENTS: Record<string, string> = {
  'realistic-portraits': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'cinematic-photography': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'couple-romantic': 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  'profile-pictures': 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'professional-headshots': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'fashion-editorial': 'linear-gradient(135deg, #f5576c 0%, #ff6a88 100%)',
  'product-photography': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'festival-seasonal': 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'anime-cartoon': 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
  '3d-characters': 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)',
  'travel-outdoor': 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'pets-animals': 'linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)',
  'interior-architecture': 'linear-gradient(135deg, #96fbc4 0%, #f9f586 100%)',
  'wallpapers': 'linear-gradient(135deg, #cd9cf2 0%, #f6f3ff 100%)',
  'social-media-content': 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
  'logos-branding': 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  'writing': 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'coding': 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
  'marketing': 'linear-gradient(135deg, #ff6a88 0%, #ff99ac 100%)',
  'education': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'business': 'linear-gradient(135deg, #c3cfe2 0%, #f5f7fa 100%)',
  'creative': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
};

export const CATEGORY_ICONS: Record<string, string> = {
  'realistic-portraits': person,
  'cinematic-photography': videocam,
  'couple-romantic': heart,
  'profile-pictures': personCircle,
  'professional-headshots': briefcase,
  'fashion-editorial': shirt,
  'product-photography': cube,
  'festival-seasonal': calendar,
  'anime-cartoon': gameController,
  '3d-characters': construct,
  'travel-outdoor': compass,
  'pets-animals': paw,
  'interior-architecture': home,
  'wallpapers': image,
  'social-media-content': shareSocial,
  'logos-branding': sparkles,
  'writing': create,
  'coding': codeSlash,
  'marketing': megaphone,
  'education': book,
  'business': briefcase,
  'creative': colorPalette,
};

export const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  'realistic-portraits': 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80',
  'cinematic-photography': 'https://images.unsplash.com/photo-1478720568477-152d9b164e63?w=800&q=80',
  'couple-romantic': 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80',
  'profile-pictures': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&q=80',
  'professional-headshots': 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&q=80',
  'fashion-editorial': 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80',
  'product-photography': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
  'festival-seasonal': 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80',
  'anime-cartoon': 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80',
  '3d-characters': 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
  'travel-outdoor': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  'pets-animals': 'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=800&q=80',
  'interior-architecture': 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80',
  'wallpapers': 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800&q=80',
  'social-media-content': 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80',
  'logos-branding': 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&q=80',
  'writing': 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
  'coding': 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
  'marketing': 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=800&q=80',
  'education': 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80',
  'business': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
  'creative': 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80',
};

export const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80';

export function getGradientForPrompt(prompt: Prompt): string {
  const slug = (prompt.category_name || '').toLowerCase().replace(/\s+/g, '-');
  for (const [key, gradient] of Object.entries(CATEGORY_GRADIENTS)) {
    if (slug.includes(key) || key.includes(slug)) return gradient;
  }
  const gradients = Object.values(CATEGORY_GRADIENTS);
  return gradients[(prompt.id || 0) % gradients.length] || gradients[0];
}

export function getFallbackImageUrl(prompt: Prompt): string {
  const slug = (prompt.category_name || '').toLowerCase().replace(/\s+/g, '-');
  for (const [key, url] of Object.entries(CATEGORY_FALLBACK_IMAGES)) {
    if (slug.includes(key) || key.includes(slug)) return url;
  }
  return DEFAULT_FALLBACK_IMAGE;
}

export function getIconForPrompt(prompt: Prompt): string {
  const slug = (prompt.category_name || '').toLowerCase().replace(/\s+/g, '-');
  for (const [key, icon] of Object.entries(CATEGORY_ICONS)) {
    if (slug.includes(key) || key.includes(slug)) return icon;
  }
  return image;
}

export async function compressImage(
  file: File,
  maxDimension = 1920,
  quality = 0.85
): Promise<File> {
  // If file is already smaller than 1.5MB, no compression needed
  if (file.size <= 1.5 * 1024 * 1024 && !file.type.includes('heic')) {
    return file;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            const fileName = file.name.replace(/\.[^/.]+$/, outputType === 'image/png' ? '.png' : '.jpg');
            const compressedFile = new File([blob], fileName, {
              type: outputType,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          file.type === 'image/png' ? 'image/png' : 'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target?.result as string;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}
