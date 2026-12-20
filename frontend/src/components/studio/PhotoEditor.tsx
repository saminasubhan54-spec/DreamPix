import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IonButton, IonIcon, IonRange } from '@ionic/react';
import {
  addOutline,
  cropOutline,
  downloadOutline,
  happyOutline,
  imageOutline,
  musicalNotesOutline,
  refreshOutline,
  swapHorizontalOutline,
  swapVerticalOutline,
  textOutline,
  trashOutline,
} from 'ionicons/icons';
import {
  ADJUST_PRESETS,
  Adjust,
  CropAspect,
  DEFAULT_ADJUST,
  Overlay,
  STICKERS,
  applyInOutAnimation,
  computeCrop,
  createAudioCapture,
  createOverlay,
  downloadBlobUrl,
  drawOverlays,
  filterString,
  isRotated,
  pickRecordingMimeType,
  InOutAnimation,
} from './studioUtils';

interface PhotoEditorProps {
  onToast: (message: string) => void;
}

interface RenderOptions {
  adjust: Adjust;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  overlays: Overlay[];
}

const ASPECT_OPTIONS: { value: CropAspect; label: string }[] = [
  { value: 'original', label: 'Free' },
  { value: '1:1', label: '1:1' },
  { value: '4:5', label: '4:5' },
  { value: '3:4', label: '3:4' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
];

const WIDTH_OPTIONS = [0, 2048, 1600, 1080, 720];
const PHOTO_CLIP_LENGTHS = [5, 10, 15];

const renderPhoto = (
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  crop: ReturnType<typeof computeCrop>,
  outputWidth: number,
  outputHeight: number,
  options: RenderOptions,
): void => {
  const rotated = isRotated(options.rotation);
  const baseWidth = rotated ? crop.sh : crop.sw;
  const scale = baseWidth > 0 ? outputWidth / baseWidth : 1;

  context.save();
  context.clearRect(0, 0, outputWidth, outputHeight);
  context.fillStyle = '#000000';
  context.fillRect(0, 0, outputWidth, outputHeight);
  context.translate(outputWidth / 2, outputHeight / 2);
  context.rotate((options.rotation * Math.PI) / 180);
  context.scale(options.flipH ? -1 : 1, options.flipV ? -1 : 1);
  context.filter = filterString(options.adjust);
  context.drawImage(
    image,
    crop.sx,
    crop.sy,
    crop.sw,
    crop.sh,
    -(crop.sw * scale) / 2,
    -(crop.sh * scale) / 2,
    crop.sw * scale,
    crop.sh * scale,
  );
  context.filter = 'none';
  context.restore();

  drawOverlays(context, outputWidth, outputHeight, options.overlays);
};

const PhotoEditor: React.FC<PhotoEditorProps> = ({ onToast }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const objectUrlRef = useRef('');
  const musicUrlRef = useRef('');

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  const [adjust, setAdjust] = useState<Adjust>({ ...DEFAULT_ADJUST });
  const [preset, setPreset] = useState('Original');
  const [aspect, setAspect] = useState<CropAspect>('original');
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [overlays, setOverlays] = useState<Overlay[]>([]);

  const [outputWidth, setOutputWidth] = useState(0);
  const [format, setFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [quality, setQuality] = useState(92);
  const [exporting, setExporting] = useState(false);
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [musicUrl, setMusicUrl] = useState('');
  const [musicVolume, setMusicVolume] = useState(80);
  const [clipLength, setClipLength] = useState(10);
  const [inOutAnimation, setInOutAnimation] = useState<InOutAnimation>('fade');

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      if (musicUrlRef.current) {
        URL.revokeObjectURL(musicUrlRef.current);
      }
    };
  }, []);

  const drawPreview = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image || !image.naturalWidth) return;

    const crop = computeCrop(image.naturalWidth, image.naturalHeight, aspect, posX, posY);
    const rotated = isRotated(rotation);
    const baseWidth = rotated ? crop.sh : crop.sw;
    const baseHeight = rotated ? crop.sw : crop.sh;
    const scale = Math.min(1, 760 / Math.max(baseWidth, baseHeight));
    const outputWidth = Math.max(1, Math.round(baseWidth * scale));
    const outputHeight = Math.max(1, Math.round(baseHeight * scale));

    const context = canvas.getContext('2d');
    if (!context) return;

    canvas.width = outputWidth;
    canvas.height = outputHeight;
    renderPhoto(context, image, crop, outputWidth, outputHeight, {
      adjust,
      rotation,
      flipH,
      flipV,
      overlays,
    });
  }, [image, aspect, posX, posY, rotation, flipH, flipV, adjust, overlays]);

  useEffect(() => {
    drawPreview();
  }, [drawPreview]);

  const selectPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onToast('Please select an image file.');
      event.target.value = '';
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      onToast('Photo is too large. Maximum size is 25 MB.');
      event.target.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    objectUrlRef.current = url;

    const nextImage = new Image();
    nextImage.onload = () => setImage(nextImage);
    nextImage.onerror = () => onToast('This image could not be loaded.');
    nextImage.src = url;

    setPhotoFile(file);
    setPhotoUrl(url);
    setAdjust({ ...DEFAULT_ADJUST });
    setPreset('Original');
    setAspect('original');
    setPosX(50);
    setPosY(50);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setOverlays([]);
    setOutputWidth(0);
    event.target.value = '';
  };

  const selectMusic = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      onToast('Please select an audio file.');
      event.target.value = '';
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      onToast('Audio file is too large. Maximum size is 25 MB.');
      event.target.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    if (musicUrlRef.current) URL.revokeObjectURL(musicUrlRef.current);
    musicUrlRef.current = url;
    setMusicFile(file);
    setMusicUrl(url);
    event.target.value = '';
  };

  const clearMusic = () => {
    if (musicUrlRef.current) URL.revokeObjectURL(musicUrlRef.current);
    musicUrlRef.current = '';
    setMusicFile(null);
    setMusicUrl('');
  };

  const clearPhoto = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = '';
    }
    setPhotoFile(null);
    setPhotoUrl('');
    setImage(null);
    setOverlays([]);
  };

  const resetAll = () => {
    setAdjust({ ...DEFAULT_ADJUST });
    setPreset('Original');
    setAspect('original');
    setPosX(50);
    setPosY(50);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setOverlays([]);
    setOutputWidth(0);
    setFormat('jpeg');
    setQuality(92);
  };

  const updateAdjust = (key: keyof Adjust, value: number) => {
    setAdjust((current) => ({ ...current, [key]: value }));
    setPreset('Custom');
  };

  const addOverlay = (type: Overlay['type']) => {
    setOverlays((current) => [...current, createOverlay(type)]);
  };

  const updateOverlay = (id: string, patch: Partial<Overlay>) => {
    setOverlays((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeOverlay = (id: string) => {
    setOverlays((current) => current.filter((item) => item.id !== id));
  };

  const exportPhoto = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !image || !image.naturalWidth || exporting) return;

    setExporting(true);
    try {
      const crop = computeCrop(image.naturalWidth, image.naturalHeight, aspect, posX, posY);
      const rotated = isRotated(rotation);
      const baseWidth = rotated ? crop.sh : crop.sw;
      const baseHeight = rotated ? crop.sw : crop.sh;
      const targetWidth = outputWidth > 0 ? Math.min(outputWidth, baseWidth) : baseWidth;
      const scale = targetWidth > 0 ? targetWidth / baseWidth : 1;
      const outputWidthPx = Math.max(1, Math.round(baseWidth * scale));
      const outputHeightPx = Math.max(1, Math.round(baseHeight * scale));

      const offscreen = document.createElement('canvas');
      offscreen.width = outputWidthPx;
      offscreen.height = outputHeightPx;
      const context = offscreen.getContext('2d');
      if (!context) {
        throw new Error('Canvas is not available in this browser.');
      }

      renderPhoto(context, image, crop, outputWidthPx, outputHeightPx, {
        adjust,
        rotation,
        flipH,
        flipV,
        overlays,
      });

      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const blob = await new Promise<Blob | null>((resolve) => {
        offscreen.toBlob(resolve, mime, quality / 100);
      });
      if (!blob) {
        throw new Error('The photo could not be exported.');
      }

      const url = URL.createObjectURL(blob);
      downloadBlobUrl(url, `prompteo-edit-${Date.now()}.${format === 'png' ? 'png' : 'jpg'}`);
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      onToast('Photo exported successfully.');
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not export the photo.');
    } finally {
      setExporting(false);
    }
  };

  const exportPhotoVideo = async () => {
    if (!image || !image.naturalWidth || !musicUrl || exporting) return;

    const mime = pickRecordingMimeType();
    if (!mime || typeof HTMLCanvasElement.prototype.captureStream !== 'function') {
      onToast('Photo video export is not supported by this browser.');
      return;
    }

    const crop = computeCrop(image.naturalWidth, image.naturalHeight, aspect, posX, posY);
    const rotated = isRotated(rotation);
    const baseWidth = rotated ? crop.sh : crop.sw;
    const baseHeight = rotated ? crop.sw : crop.sh;
    const scale = Math.min(1, 1280 / Math.max(baseWidth, baseHeight));
    const outputWidth = Math.max(2, Math.floor((baseWidth * scale) / 2) * 2);
    const outputHeight = Math.max(2, Math.floor((baseHeight * scale) / 2) * 2);
    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      onToast('Canvas is not available in this browser.');
      return;
    }

    const canvasStream = canvas.captureStream(30);
    const stream = new MediaStream(canvasStream.getVideoTracks());
    let audioCapture: Awaited<ReturnType<typeof createAudioCapture>> | null = null;
    let recorder: MediaRecorder | null = null;
    let frameRequest = 0;
    let stopTimer = 0;
    setExporting(true);

    try {
      audioCapture = await createAudioCapture(musicUrl, musicVolume);
      audioCapture.stream.getAudioTracks().forEach((track) => stream.addTrack(track));

      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      const finished = new Promise<Blob>((resolve, reject) => {
        if (!recorder) return;
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime.split(';')[0] }));
        recorder.onerror = () => reject(new Error('Photo video recording failed. Please try again.'));
      });

      const startedAt = performance.now();
      const drawFrame = () => {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, outputWidth, outputHeight);
        context.fillStyle = '#000000';
        context.fillRect(0, 0, outputWidth, outputHeight);
        const progress = (performance.now() - startedAt) / (clipLength * 1000);
        context.save();
        applyInOutAnimation(context, outputWidth, outputHeight, inOutAnimation, progress);
        renderPhoto(context, image, crop, outputWidth, outputHeight, {
          adjust,
          rotation,
          flipH,
          flipV,
          overlays,
        });
        context.restore();
        frameRequest = window.requestAnimationFrame(drawFrame);
      };

      recorder.start(200);
      drawFrame();
      await audioCapture.audio.play();
      stopTimer = window.setTimeout(() => {
        if (recorder?.state === 'recording') recorder.stop();
      }, clipLength * 1000);

      const blob = await finished;
      if (!blob.size) throw new Error('Photo video export returned an empty file.');

      const extension = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
      const url = URL.createObjectURL(blob);
      downloadBlobUrl(url, `prompteo-photo-reel-${Date.now()}.${extension}`);
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      onToast('Photo reel with music exported successfully.');
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not export the photo reel.');
    } finally {
      if (frameRequest) window.cancelAnimationFrame(frameRequest);
      if (stopTimer) window.clearTimeout(stopTimer);
      if (recorder && recorder.state === 'recording') recorder.stop();
      stream.getTracks().forEach((track) => track.stop());
      try {
        await audioCapture?.cleanup();
      } catch {
        onToast('Could not close the music track cleanly. Please reload the editor.');
      }
      setExporting(false);
    }
  };

  return (
    <div className="studio-panel">
      {!photoUrl ? (
        <button type="button" className="studio-upload" onClick={() => inputRef.current?.click()}>
          <IonIcon icon={imageOutline} />
          <h3>Select a photo</h3>
          <p>Crop, filters, adjustments, text and stickers — all on your device</p>
        </button>
      ) : (
        <>
          <div className="photo-preview">
            <canvas ref={canvasRef} className="studio-canvas" />
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">
              <IonIcon icon={cropOutline} /> Crop &amp; rotate
            </div>
            <div className="chip-row">
              {ASPECT_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={`chip ${aspect === option.value ? 'active' : ''}`}
                  onClick={() => setAspect(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {aspect !== 'original' && (
              <>
                <label>
                  Horizontal <b>{posX}%</b>
                  <IonRange min={0} max={100} value={posX} onIonInput={(e) => setPosX(Number(e.detail.value))} />
                </label>
                <label>
                  Vertical <b>{posY}%</b>
                  <IonRange min={0} max={100} value={posY} onIonInput={(e) => setPosY(Number(e.detail.value))} />
                </label>
              </>
            )}
            <div className="chip-row">
              <button type="button" className="chip" onClick={() => setRotation((value) => (value + 90) % 360)}>
                Rotate 90°
              </button>
              <button type="button" className={`chip ${flipH ? 'active' : ''}`} onClick={() => setFlipH((value) => !value)}>
                <IonIcon icon={swapHorizontalOutline} /> Flip H
              </button>
              <button type="button" className={`chip ${flipV ? 'active' : ''}`} onClick={() => setFlipV((value) => !value)}>
                <IonIcon icon={swapVerticalOutline} /> Flip V
              </button>
            </div>
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">Filters &amp; adjust</div>
            <div className="chip-row">
              {ADJUST_PRESETS.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className={`chip ${preset === item.name ? 'active' : ''}`}
                  onClick={() => {
                    setAdjust({ ...item.values });
                    setPreset(item.name);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <label>
              Brightness <b>{adjust.brightness}%</b>
              <IonRange min={40} max={160} value={adjust.brightness} onIonInput={(e) => updateAdjust('brightness', Number(e.detail.value))} />
            </label>
            <label>
              Contrast <b>{adjust.contrast}%</b>
              <IonRange min={40} max={160} value={adjust.contrast} onIonInput={(e) => updateAdjust('contrast', Number(e.detail.value))} />
            </label>
            <label>
              Saturation <b>{adjust.saturation}%</b>
              <IonRange min={0} max={200} value={adjust.saturation} onIonInput={(e) => updateAdjust('saturation', Number(e.detail.value))} />
            </label>
            <label>
              Warmth <b>{adjust.sepia}%</b>
              <IonRange min={0} max={100} value={adjust.sepia} onIonInput={(e) => updateAdjust('sepia', Number(e.detail.value))} />
            </label>
            <label>
              Blur <b>{adjust.blur}px</b>
              <IonRange min={0} max={12} value={adjust.blur} onIonInput={(e) => updateAdjust('blur', Number(e.detail.value))} />
            </label>
            <label>
              Hue <b>{adjust.hue}°</b>
              <IonRange min={-180} max={180} value={adjust.hue} onIonInput={(e) => updateAdjust('hue', Number(e.detail.value))} />
            </label>
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">
              <IonIcon icon={textOutline} /> Text &amp; stickers
            </div>
            <div className="chip-row">
              <button type="button" className="chip" onClick={() => addOverlay('text')}>
                <IonIcon icon={addOutline} /> Add text
              </button>
              <button type="button" className="chip" onClick={() => addOverlay('sticker')}>
                <IonIcon icon={happyOutline} /> Add sticker
              </button>
            </div>
            {overlays.length === 0 && (
              <p className="studio-hint">Add a caption or emoji, then place it anywhere on the photo.</p>
            )}
            {overlays.map((overlay) => (
              <div className="overlay-card" key={overlay.id}>
                <div className="overlay-card-head">
                  <span>{overlay.type === 'text' ? 'Text' : 'Sticker'}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove overlay"
                    onClick={() => removeOverlay(overlay.id)}
                  >
                    <IonIcon icon={trashOutline} />
                  </button>
                </div>
                {overlay.type === 'text' ? (
                  <>
                    <input
                      className="studio-text-input"
                      type="text"
                      maxLength={60}
                      value={overlay.value}
                      placeholder="Type your text"
                      onChange={(event) => updateOverlay(overlay.id, { value: event.target.value })}
                    />
                    <div className="color-row">
                      <span>Colour</span>
                      <input
                        type="color"
                        value={overlay.color}
                        onChange={(event) => updateOverlay(overlay.id, { color: event.target.value })}
                      />
                    </div>
                  </>
                ) : (
                  <div className="chip-row">
                    {STICKERS.map((sticker) => (
                      <button
                        type="button"
                        key={sticker}
                        className={`chip ${overlay.value === sticker ? 'active' : ''}`}
                        onClick={() => updateOverlay(overlay.id, { value: sticker })}
                      >
                        {sticker}
                      </button>
                    ))}
                  </div>
                )}
                <label>
                  Size <b>{overlay.size}%</b>
                  <IonRange min={2} max={40} value={overlay.size} onIonInput={(e) => updateOverlay(overlay.id, { size: Number(e.detail.value) })} />
                </label>
                <label>
                  Left <b>{overlay.x}%</b>
                  <IonRange min={0} max={100} value={overlay.x} onIonInput={(e) => updateOverlay(overlay.id, { x: Number(e.detail.value) })} />
                </label>
                <label>
                  Top <b>{overlay.y}%</b>
                  <IonRange min={0} max={100} value={overlay.y} onIonInput={(e) => updateOverlay(overlay.id, { y: Number(e.detail.value) })} />
                </label>
              </div>
            ))}
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">
              <IonIcon icon={musicalNotesOutline} /> Photo reel with music
            </div>
            <p className="studio-hint">
              Turn this edited photo into a short video with your own music. Use audio you own or have permission to use.
            </p>
            <div className="chip-row">
              {PHOTO_CLIP_LENGTHS.map((seconds) => (
                <button
                  type="button"
                  key={seconds}
                  className={`chip ${clipLength === seconds ? 'active' : ''}`}
                  onClick={() => setClipLength(seconds)}
                >
                  {seconds}s
                </button>
              ))}
            </div>
            <div className="chip-row">
              {(['fade', 'zoom', 'slide', 'none'] as InOutAnimation[]).map((animation) => (
                <button
                  type="button"
                  key={animation}
                  className={`chip ${inOutAnimation === animation ? 'active' : ''}`}
                  onClick={() => setInOutAnimation(animation)}
                >
                  {animation === 'none' ? 'No animation' : animation[0].toUpperCase() + animation.slice(1)}
                </button>
              ))}
            </div>
            {musicFile ? (
              <>
                <div className="overlay-card-head">
                  <span>{musicFile.name}</span>
                  <button type="button" className="icon-btn" aria-label="Remove music" onClick={clearMusic}>
                    <IonIcon icon={trashOutline} />
                  </button>
                </div>
                <audio className="music-preview" src={musicUrl} controls preload="metadata" />
                <label>
                  Music volume <b>{musicVolume}%</b>
                  <IonRange min={0} max={100} value={musicVolume} onIonInput={(e) => setMusicVolume(Number(e.detail.value))} />
                </label>
                <IonButton expand="block" onClick={exportPhotoVideo} disabled={exporting || !image}>
                  <IonIcon icon={musicalNotesOutline} slot="start" />
                  {exporting ? 'Creating photo reel…' : `Export ${clipLength}s video with music`}
                </IonButton>
              </>
            ) : (
              <IonButton fill="outline" onClick={() => musicInputRef.current?.click()}>
                <IonIcon icon={musicalNotesOutline} slot="start" />
                Choose music from device
              </IonButton>
            )}
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">
              <IonIcon icon={downloadOutline} /> Export
            </div>
            <div className="option-grid">
              <label>
                Size
                <select value={outputWidth} onChange={(event) => setOutputWidth(Number(event.target.value))}>
                  {WIDTH_OPTIONS.map((width) => (
                    <option key={width} value={width}>
                      {width === 0 ? 'Original' : `${width} px`}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Format
                <select value={format} onChange={(event) => setFormat(event.target.value as 'jpeg' | 'png')}>
                  <option value="jpeg">JPG</option>
                  <option value="png">PNG</option>
                </select>
              </label>
            </div>
            {format === 'jpeg' && (
              <label>
                Quality <b>{quality}%</b>
                <IonRange min={50} max={100} value={quality} onIonInput={(e) => setQuality(Number(e.detail.value))} />
              </label>
            )}
            {photoFile && <p className="studio-hint">Source: {photoFile.name}</p>}
          </div>

          <div className="studio-actions studio-actions-3">
            <IonButton fill="outline" onClick={resetAll}>
              <IonIcon icon={refreshOutline} slot="start" />
              Reset
            </IonButton>
            <IonButton fill="outline" onClick={clearPhoto}>
              Replace
            </IonButton>
            <IonButton onClick={exportPhoto} disabled={exporting || !image}>
              <IonIcon icon={downloadOutline} slot="start" />
              {exporting ? 'Exporting…' : 'Export'}
            </IonButton>
          </div>
        </>
      )}
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={selectPhoto} />
      <input ref={musicInputRef} type="file" accept="audio/*" hidden onChange={selectMusic} />
    </div>
  );
};

export default PhotoEditor;
