import React, { useEffect, useRef, useState } from 'react';
import { IonButton, IonIcon, IonRange } from '@ionic/react';
import {
  addOutline,
  colorPaletteOutline,
  downloadOutline,
  musicalNotesOutline,
  refreshOutline,
  textOutline,
  trashOutline,
  videocamOutline,
} from 'ionicons/icons';
import {
  ADJUST_PRESETS,
  Adjust,
  CropAspect,
  DEFAULT_ADJUST,
  InOutAnimation,
  Overlay,
  applyInOutAnimation,
  aspectCss,
  computeCrop,
  createAudioCapture,
  createOverlay,
  downloadBlobUrl,
  drawOverlays,
  filterString,
  pickRecordingMimeType,
  sleep,
} from './studioUtils';

interface VideoEditorProps {
  onToast: (message: string) => void;
}

const ASPECT_OPTIONS: { value: CropAspect; label: string }[] = [
  { value: 'original', label: 'Free' },
  { value: '1:1', label: '1:1' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
];

const FRAME_MAX_WIDTH: Record<string, string> = {
  '1:1': '460px',
  '4:5': '384px',
  '9:16': '260px',
};

const VIDEO_TEMPLATES: { name: string; aspect: CropAspect; preset: string }[] = [
  { name: 'Original', aspect: 'original', preset: 'Original' },
  { name: 'Reel', aspect: '9:16', preset: 'Vivid' },
  { name: 'Cinema', aspect: '16:9', preset: 'Drama' },
  { name: 'Square', aspect: '1:1', preset: 'Warm' },
  { name: 'Vintage', aspect: '4:5', preset: 'Vintage' },
];

const VIDEO_MAX_SIZE = 250 * 1024 * 1024;
const MUSIC_MAX_SIZE = 25 * 1024 * 1024;

const seekTo = (video: HTMLVideoElement, time: number): Promise<void> =>
  new Promise((resolve) => {
    if (Math.abs(video.currentTime - time) < 0.05) {
      resolve();
      return;
    }
    const done = () => {
      window.clearTimeout(timer);
      video.removeEventListener('seeked', done);
      resolve();
    };
    const timer = window.setTimeout(done, 3000);
    video.addEventListener('seeked', done);
    video.currentTime = time;
  });

const VideoEditor: React.FC<VideoEditorProps> = ({ onToast }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const objectUrlRef = useRef('');
  const musicUrlRef = useRef('');

  const [videoUrl, setVideoUrl] = useState('');
  const [videoName, setVideoName] = useState('');
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [muted, setMuted] = useState(true);
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [musicUrl, setMusicUrl] = useState('');
  const [musicVolume, setMusicVolume] = useState(80);

  const [aspect, setAspect] = useState<CropAspect>('original');
  const [adjust, setAdjust] = useState<Adjust>({ ...DEFAULT_ADJUST });
  const [preset, setPreset] = useState('Original');
  const [template, setTemplate] = useState('Original');
  const [inOutAnimation, setInOutAnimation] = useState<InOutAnimation>('fade');
  const [overlay, setOverlay] = useState<Overlay | null>(null);

  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);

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

  const selectVideo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      onToast('Please select a video file.');
      event.target.value = '';
      return;
    }
    if (file.size > VIDEO_MAX_SIZE) {
      onToast('Video is too large. Maximum size is 250 MB.');
      event.target.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    objectUrlRef.current = url;

    setVideoUrl(url);
    setVideoName(file.name);
    setStartTime(0);
    setEndTime(0);
    setDuration(0);
    setProgress(0);
    setOverlay(null);
    setTemplate('Original');
    event.target.value = '';
  };

  const clearVideo = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = '';
    }
    setVideoUrl('');
    setVideoName('');
    setDuration(0);
    setStartTime(0);
    setEndTime(0);
    setOverlay(null);
  };

  const selectMusic = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      onToast('Please select an audio file.');
      event.target.value = '';
      return;
    }
    if (file.size > MUSIC_MAX_SIZE) {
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

  const applyTemplate = (name: string) => {
    const selected = VIDEO_TEMPLATES.find((item) => item.name === name);
    if (!selected) return;
    const selectedPreset = ADJUST_PRESETS.find((item) => item.name === selected.preset);
    setTemplate(name);
    setAspect(selected.aspect);
    setPreset(selected.preset);
    if (selectedPreset) setAdjust({ ...selectedPreset.values });
  };

  const handleMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    const total = Number.isFinite(video.duration) ? video.duration : 0;
    setDuration(total);
    setStartTime(0);
    setEndTime(total);
  };

  const updateAdjust = (key: keyof Adjust, value: number) => {
    setAdjust((current) => ({ ...current, [key]: value }));
    setPreset('Custom');
    setTemplate('Custom');
  };

  const exportVideo = async () => {
    const video = videoRef.current;
    if (!video || !videoUrl || exporting) return;

    if (endTime <= startTime) {
      onToast('Set an end time after the start time first.');
      return;
    }

    const capture =
      (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream ||
      (video as HTMLVideoElement & { mozCaptureStream?: () => MediaStream }).mozCaptureStream;

    if (typeof MediaRecorder === 'undefined' || !capture) {
      onToast('Video export is not supported by this browser.');
      return;
    }

    const mime = pickRecordingMimeType();
    if (!mime) {
      onToast('Video recording is not supported on this device.');
      return;
    }

    setExporting(true);
    setProgress(0);

    let recorder: MediaRecorder | null = null;
    let stream: MediaStream | null = null;
    let videoAudioStream: MediaStream | null = null;
    let audioCapture: Awaited<ReturnType<typeof createAudioCapture>> | null = null;
    let frameRequest = 0;
    let stopTimer = 0;

    try {
      if (!video.videoWidth || !video.videoHeight) {
        throw new Error('The video is not ready yet. Please try again.');
      }

      const crop = computeCrop(video.videoWidth, video.videoHeight, aspect, 50, 50);
      const maxDimension = 1280;
      const scale = Math.min(1, maxDimension / Math.max(crop.sw, crop.sh));
      const canvasWidth = Math.max(2, Math.round((crop.sw * scale) / 2) * 2);
      const canvasHeight = Math.max(2, Math.round((crop.sh * scale) / 2) * 2);

      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error('Canvas is not available in this browser.');
      }

      const canvasStream = canvas.captureStream(30);
      const recordingStream = new MediaStream(canvasStream.getVideoTracks());
      stream = recordingStream;

      await seekTo(video, startTime);
      video.playbackRate = playbackRate;
      video.muted = muted;

      if (!muted) {
        try {
          videoAudioStream = capture.call(video);
        } catch {
          throw new Error('Could not capture the original sound. Turn Sound off or try another browser.');
        }
      }

      if (musicUrl) {
        audioCapture = await createAudioCapture(musicUrl, musicVolume, videoAudioStream ?? undefined);
        audioCapture.stream.getAudioTracks().forEach((track) => recordingStream.addTrack(track));
      } else {
        videoAudioStream?.getAudioTracks().forEach((track) => recordingStream.addTrack(track));
      }

      recorder = new MediaRecorder(recordingStream, { mimeType: mime, videoBitsPerSecond: 5_000_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };

      const finished = new Promise<Blob>((resolve, reject) => {
        if (!recorder) return;
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime.split(';')[0] }));
        recorder.onerror = () => reject(new Error('Recording failed. Please try again.'));
      });

      let lastPercent = -1;
      const drawFrame = () => {
        if (video.readyState >= 2) {
          context.setTransform(1, 0, 0, 1, 0, 0);
          context.clearRect(0, 0, canvasWidth, canvasHeight);
          context.fillStyle = '#000000';
          context.fillRect(0, 0, canvasWidth, canvasHeight);
          const total = endTime - startTime;
          const percent = total > 0 ? Math.min(1, Math.max(0, (video.currentTime - startTime) / total)) : 0;
          context.save();
          applyInOutAnimation(context, canvasWidth, canvasHeight, inOutAnimation, percent);
          context.filter = filterString(adjust);
          context.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, canvasWidth, canvasHeight);
          context.filter = 'none';
          if (overlay) {
            drawOverlays(context, canvasWidth, canvasHeight, [overlay]);
          }
          context.restore();
        }

        const total = endTime - startTime;
        const percent = total > 0 ? Math.min(100, Math.max(0, ((video.currentTime - startTime) / total) * 100)) : 0;
        const rounded = Math.round(percent);
        if (rounded !== lastPercent) {
          lastPercent = rounded;
          setProgress(rounded);
        }

        frameRequest = window.requestAnimationFrame(drawFrame);
      };

      recorder.start(200);
      await video.play();
      await audioCapture?.audio.play();
      frameRequest = window.requestAnimationFrame(drawFrame);

      await new Promise<void>((resolve) => {
        stopTimer = window.setInterval(() => {
          if (video.ended || video.currentTime >= endTime - 0.03) {
            window.clearInterval(stopTimer);
            resolve();
          }
        }, 80);
      });

      video.pause();
      window.cancelAnimationFrame(frameRequest);
      frameRequest = 0;
      await sleep(250);

      if (recorder.state !== 'inactive') {
        recorder.stop();
      }

      const blob = await finished;
      if (blob.size === 0) {
        throw new Error('The exported video came out empty. Please try again.');
      }

      const url = URL.createObjectURL(blob);
      downloadBlobUrl(url, `prompteo-video-${Date.now()}.${mime.startsWith('video/mp4') ? 'mp4' : 'webm'}`);
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      onToast('Video exported successfully.');
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not export the video.');
    } finally {
      if (frameRequest) window.cancelAnimationFrame(frameRequest);
      if (stopTimer) window.clearInterval(stopTimer);
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          // Recorder already stopped.
        }
      }
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (videoAudioStream) videoAudioStream.getTracks().forEach((track) => track.stop());
      try {
        await audioCapture?.cleanup();
      } catch {
        onToast('Could not close the music track cleanly. Please reload the editor.');
      }
      const activeVideo = videoRef.current;
      if (activeVideo) {
        activeVideo.pause();
        activeVideo.playbackRate = 1;
        activeVideo.muted = muted;
      }
      setExporting(false);
      setProgress(0);
    }
  };

  const frameStyle: React.CSSProperties = { aspectRatio: aspectCss(aspect) ?? undefined };
  const maxWidth = FRAME_MAX_WIDTH[aspect];
  if (maxWidth) {
    frameStyle.maxWidth = maxWidth;
    frameStyle.margin = '0 auto';
  }

  return (
    <div className="studio-panel">
      {!videoUrl ? (
        <button type="button" className="studio-upload" onClick={() => inputRef.current?.click()}>
          <IonIcon icon={videocamOutline} />
          <h3>Select a video</h3>
          <p>Trim, crop, speed, filters, text and audio — exported on your device</p>
        </button>
      ) : (
        <>
          <div className="video-frame" style={frameStyle}>
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              playsInline
              preload="auto"
              muted={muted}
              className={aspect === 'original' ? 'fit-contain' : 'fit-cover'}
              style={{ filter: filterString(adjust) }}
              onLoadedMetadata={handleMetadata}
            />
            {overlay && (
              <span
                className="video-overlay-text"
                style={{
                  left: `${overlay.x}%`,
                  top: `${overlay.y}%`,
                  color: overlay.color,
                  fontSize: `${overlay.size}cqw`,
                }}
              >
                {overlay.value}
              </span>
            )}
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">Templates &amp; trim</div>
            <p className="studio-hint">Quick looks apply to both preview and exported video.</p>
            <div className="chip-row">
              {VIDEO_TEMPLATES.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className={`chip ${template === item.name ? 'active' : ''}`}
                  onClick={() => applyTemplate(item.name)}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="studio-controls">
              <label>
                Start <b>{startTime.toFixed(1)}s</b>
                <IonRange min={0} max={duration || 0} value={startTime} onIonInput={(e) => setStartTime(Number(e.detail.value))} />
              </label>
              <label>
                End <b>{endTime.toFixed(1)}s</b>
                <IonRange min={0} max={duration || 0} value={endTime} onIonInput={(e) => setEndTime(Number(e.detail.value))} />
              </label>
              <label>Playback speed</label>
              <div className="speed-options">
                {[0.5, 1, 1.25, 1.5, 2].map((speed) => (
                  <button
                    type="button"
                    key={speed}
                    className={playbackRate === speed ? 'active' : ''}
                    onClick={() => setPlaybackRate(speed)}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">Crop &amp; sound</div>
            <div className="chip-row">
              {ASPECT_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={`chip ${aspect === option.value ? 'active' : ''}`}
                  onClick={() => {
                    setAspect(option.value);
                    setTemplate('Custom');
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="chip-row">
              <button type="button" className={`chip ${muted ? '' : 'active'}`} onClick={() => setMuted((value) => !value)}>
                {muted ? 'Sound off' : 'Sound on'}
              </button>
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
                    setTemplate('Custom');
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
              Blur <b>{adjust.blur}px</b>
              <IonRange min={0} max={12} value={adjust.blur} onIonInput={(e) => updateAdjust('blur', Number(e.detail.value))} />
            </label>
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">
              <IonIcon icon={textOutline} /> Text overlay
            </div>
            <div className="chip-row">
              <button type="button" className="chip" onClick={() => setOverlay(createOverlay('text'))}>
                <IonIcon icon={overlay ? colorPaletteOutline : addOutline} />
                {overlay ? 'Reset text' : 'Add text'}
              </button>
              {overlay && (
                <button type="button" className="chip" onClick={() => setOverlay(null)}>
                  <IonIcon icon={trashOutline} /> Remove
                </button>
              )}
            </div>
            {overlay && (
              <>
                <input
                  className="studio-text-input"
                  type="text"
                  maxLength={60}
                  value={overlay.value}
                  placeholder="Type your text"
                  onChange={(event) => setOverlay({ ...overlay, value: event.target.value })}
                />
                <div className="color-row">
                  <span>Colour</span>
                  <input type="color" value={overlay.color} onChange={(event) => setOverlay({ ...overlay, color: event.target.value })} />
                </div>
                <label>
                  Size <b>{overlay.size}%</b>
                  <IonRange min={2} max={30} value={overlay.size} onIonInput={(e) => setOverlay({ ...overlay, size: Number(e.detail.value) })} />
                </label>
                <label>
                  Left <b>{overlay.x}%</b>
                  <IonRange min={0} max={100} value={overlay.x} onIonInput={(e) => setOverlay({ ...overlay, x: Number(e.detail.value) })} />
                </label>
                <label>
                  Top <b>{overlay.y}%</b>
                  <IonRange min={0} max={100} value={overlay.y} onIonInput={(e) => setOverlay({ ...overlay, y: Number(e.detail.value) })} />
                </label>
              </>
            )}
          </div>

          <div className="studio-subpanel">
            <div className="subpanel-title">
              <IonIcon icon={musicalNotesOutline} /> Add music
            </div>
            <p className="studio-hint">
              Choose a track on your device. Turn on original sound above to mix it with the video. Use music you own or have permission to use.
            </p>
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
              </>
            ) : (
              <IonButton fill="outline" onClick={() => musicInputRef.current?.click()}>
                <IonIcon icon={musicalNotesOutline} slot="start" />
                Choose music from device
              </IonButton>
            )}
          </div>

          {exporting && (
            <div className="progress-block">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <p className="studio-hint">
                Exporting… {progress}% — keep the app open until it finishes.
              </p>
            </div>
          )}

          <div className="studio-actions studio-actions-3">
            <IonButton fill="outline" onClick={() => { setAdjust({ ...DEFAULT_ADJUST }); setPreset('Original'); setAspect('original'); setTemplate('Original'); setInOutAnimation('fade'); setOverlay(null); }}>
              <IonIcon icon={refreshOutline} slot="start" />
              Reset
            </IonButton>
            <IonButton fill="outline" onClick={clearVideo}>
              Replace
            </IonButton>
            <IonButton onClick={exportVideo} disabled={exporting || !videoUrl}>
              <IonIcon icon={downloadOutline} slot="start" />
              {exporting ? 'Exporting…' : 'Export'}
            </IonButton>
          </div>
          {videoName && <p className="studio-hint">Source: {videoName}</p>}
        </>
      )}
      <input ref={inputRef} type="file" accept="video/*" hidden onChange={selectVideo} />
      <input ref={musicInputRef} type="file" accept="audio/*" hidden onChange={selectMusic} />
    </div>
  );
};

export default VideoEditor;
