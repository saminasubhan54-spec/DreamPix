export type CropAspect = 'original' | '1:1' | '4:5' | '3:4' | '16:9' | '9:16';

export interface Adjust {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  hue: number;
  sepia: number;
}

export const DEFAULT_ADJUST: Adjust = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  hue: 0,
  sepia: 0,
};

export interface AdjustPreset {
  name: string;
  values: Adjust;
}

export const ADJUST_PRESETS: AdjustPreset[] = [
  { name: 'Original', values: { ...DEFAULT_ADJUST } },
  { name: 'Mono', values: { ...DEFAULT_ADJUST, saturation: 0, contrast: 115 } },
  { name: 'Vintage', values: { ...DEFAULT_ADJUST, sepia: 45, contrast: 92, saturation: 85, brightness: 105 } },
  { name: 'Warm', values: { ...DEFAULT_ADJUST, sepia: 18, saturation: 120, hue: -8 } },
  { name: 'Cool', values: { ...DEFAULT_ADJUST, hue: 14, saturation: 110, brightness: 102 } },
  { name: 'Vivid', values: { ...DEFAULT_ADJUST, saturation: 150, contrast: 118 } },
  { name: 'Fade', values: { ...DEFAULT_ADJUST, contrast: 84, brightness: 112, saturation: 80 } },
  { name: 'Drama', values: { ...DEFAULT_ADJUST, contrast: 135, brightness: 95, saturation: 92 } },
];

export interface Overlay {
  id: string;
  type: 'text' | 'sticker';
  value: string;
  color: string;
  /** Percentage of the output width. */
  size: number;
  /** Percentage of the output width / height. */
  x: number;
  y: number;
}

export const STICKERS = ['❤️', '🔥', '✨', '😊', '🎉', '😎', '💯', '👍', '🌸', '⭐'];

export const filterString = (adjust: Adjust): string =>
  `brightness(${adjust.brightness}%) contrast(${adjust.contrast}%) saturate(${adjust.saturation}%) ` +
  `blur(${adjust.blur}px) hue-rotate(${adjust.hue}deg) sepia(${adjust.sepia}%)`;

const ASPECT_RATIOS: Record<CropAspect, number | null> = {
  original: null,
  '1:1': 1,
  '4:5': 4 / 5,
  '3:4': 3 / 4,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
};

export const aspectCss = (aspect: CropAspect): string | null => {
  const ratio = ASPECT_RATIOS[aspect];
  if (ratio === null) return null;
  if (aspect === '16:9') return '16 / 9';
  if (aspect === '9:16') return '9 / 16';
  if (aspect === '1:1') return '1 / 1';
  if (aspect === '4:5') return '4 / 5';
  return '3 / 4';
};

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Center based crop with an optional pan offset (0-100, 50 = centered).
 */
export const computeCrop = (
  naturalWidth: number,
  naturalHeight: number,
  aspect: CropAspect,
  posX = 50,
  posY = 50,
): CropRect => {
  const ratio = ASPECT_RATIOS[aspect];
  let width = naturalWidth;
  let height = naturalHeight;

  if (ratio !== null && naturalWidth > 0 && naturalHeight > 0) {
    if (naturalWidth / naturalHeight > ratio) {
      height = naturalHeight;
      width = height * ratio;
    } else {
      width = naturalWidth;
      height = width / ratio;
    }
  }

  const sx = (naturalWidth - width) * (Math.min(100, Math.max(0, posX)) / 100);
  const sy = (naturalHeight - height) * (Math.min(100, Math.max(0, posY)) / 100);

  return { sx, sy, sw: width, sh: height };
};

export const isRotated = (rotation: number): boolean => Math.abs(((rotation % 360) + 360) % 180 - 90) < 0.001;

export const drawOverlays = (
  context: CanvasRenderingContext2D,
  outputWidth: number,
  outputHeight: number,
  overlays: Overlay[],
): void => {
  if (overlays.length === 0) return;

  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';

  overlays.forEach((overlay) => {
    const fontSize = Math.max(8, (overlay.size / 100) * outputWidth);
    const x = (overlay.x / 100) * outputWidth;
    const y = (overlay.y / 100) * outputHeight;

    if (overlay.type === 'text') {
      context.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      context.lineWidth = Math.max(1, fontSize / 10);
      context.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      context.strokeText(overlay.value, x, y);
      context.fillStyle = overlay.color;
      context.fillText(overlay.value, x, y);
    } else {
      context.font = `${fontSize * 1.3}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", serif`;
      context.fillStyle = '#ffffff';
      context.fillText(overlay.value, x, y);
    }
  });

  context.restore();
};

export const createOverlay = (type: Overlay['type']): Overlay => ({
  id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  type,
  value: type === 'text' ? 'Your text' : '✨',
  color: '#ffffff',
  size: type === 'text' ? 8 : 12,
  x: 50,
  y: 50,
});

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

export const downloadBlobUrl = (url: string, filename: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export type InOutAnimation = 'none' | 'fade' | 'zoom' | 'slide';

export const applyInOutAnimation = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  animation: InOutAnimation,
  progress: number,
): void => {
  const position = Math.max(0, Math.min(1, progress));
  const ramp = 0.16;
  const entrance = Math.min(1, position / ramp);
  const exit = Math.min(1, (1 - position) / ramp);
  const phase = Math.min(entrance, exit);
  let scale = 1;
  let offsetX = 0;

  if (animation === 'fade') {
    context.globalAlpha = phase;
  } else if (animation === 'zoom') {
    scale = position < ramp ? 0.84 + entrance * 0.16 : position > 1 - ramp ? 1 + (1 - exit) * 0.12 : 1;
  } else if (animation === 'slide') {
    offsetX = position < ramp ? (1 - entrance) * width : position > 1 - ramp ? -(1 - exit) * width : 0;
  }

  context.translate(width / 2 + offsetX, height / 2);
  context.scale(scale, scale);
  context.translate(-width / 2, -height / 2);
};

export interface AudioCapture {
  audio: HTMLAudioElement;
  stream: MediaStream;
  cleanup: () => Promise<void>;
}

export const createAudioCapture = async (
  sourceUrl: string,
  volume: number,
  inputStream?: MediaStream,
): Promise<AudioCapture> => {
  if (typeof AudioContext === 'undefined') {
    throw new Error('Adding music is not supported by this browser.');
  }

  const context = new AudioContext();
  const audio = new Audio(sourceUrl);
  audio.loop = true;
  try {
    const source = context.createMediaElementSource(audio);
    const gain = context.createGain();
    const destination = context.createMediaStreamDestination();
    const inputSource = inputStream && inputStream.getAudioTracks().length
      ? context.createMediaStreamSource(inputStream)
      : null;

    gain.gain.value = Math.max(0, Math.min(100, volume)) / 100;
    source.connect(gain);
    gain.connect(destination);
    inputSource?.connect(destination);
    await context.resume();

    return {
      audio,
      stream: destination.stream,
      cleanup: async () => {
        audio.pause();
        source.disconnect();
        gain.disconnect();
        inputSource?.disconnect();
        destination.stream.getTracks().forEach((track) => track.stop());
        await context.close();
      },
    };
  } catch (error) {
    audio.pause();
    await context.close();
    throw error;
  }
};

export const pickRecordingMimeType = (): string | null => {
  if (typeof MediaRecorder === 'undefined') return null;
  return [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ].find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
};
