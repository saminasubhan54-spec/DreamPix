import React, { useEffect, useRef, useState } from 'react';
import { IonButton, IonIcon, IonTextarea } from '@ionic/react';
import { downloadOutline, sparklesOutline, videocamOutline } from 'ionicons/icons';
import { aiVideoApi, AiVideoModel, AiVideoStatusResponse } from '../../api';
import { sleep } from './studioUtils';

interface AiVideoPanelProps {
  onToast: (message: string) => void;
}

const MODELS: { value: AiVideoModel; label: string }[] = [
  { value: 'lightricks/ltx-2.5-fast', label: 'LTX 2.5 Fast — quickest' },
  { value: 'alibaba/wan-2.2-fast', label: 'Wan 2.2 Fast — balanced' },
  { value: 'bytedance/seedance-2.0-mini', label: 'Seedance 2.0 Mini' },
  { value: 'kandinskylab/kandinsky-6.0-lite', label: 'Kandinsky 6 Lite' },
  { value: 'google/veo-3.1-fast', label: 'Veo 3.1 Fast — high quality' },
  { value: 'kwaivgi/kling-v4.0-flash', label: 'Kling 4 Flash — high quality' },
];

const DURATIONS = [4, 5, 6, 8];
const MAX_POLLS = 36;
const POLL_INTERVAL = 5000;

const EXAMPLES = [
  'A golden retriever puppy running through a sunny field, cinematic slow motion',
  'Neon city street at night in the rain, reflections on wet asphalt, drone shot',
  'A cup of coffee with steam rising, cozy morning light, macro shot',
];

const AiVideoPanel: React.FC<AiVideoPanelProps> = ({ onToast }) => {
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState<AiVideoModel>(MODELS[0].value);
  const [duration, setDuration] = useState(4);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [jobId, setJobId] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const cancelledRef = useRef(false);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
    };
  }, []);

  const generate = async () => {
    const text = prompt.trim();
    if (busy) return;
    if (text.length < 3) {
      onToast('Describe the video you want to create first.');
      return;
    }

    cancelledRef.current = false;
    setBusy(true);
    setVideoUrl('');
    setJobId('');
    setStage('Starting video generation…');

    try {
      const response = await aiVideoApi.generate(text, model, duration);
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Video generation could not be started.');
      }

      let status: AiVideoStatusResponse['status'] = response.data.status;
      const currentJobId = response.data.job_id;
      setJobId(currentJobId);

      if (status === 'pending') {
        for (let attempt = 1; attempt <= MAX_POLLS && status === 'pending'; attempt += 1) {
          setStage(`Generating your video… ${(attempt * 5)}s / up to 3 minutes.`);
          await sleep(POLL_INTERVAL);
          if (cancelledRef.current) return;

          const poll = await aiVideoApi.status(currentJobId);
          if (!poll.success || !poll.data) {
            throw new Error(poll.message || 'Could not check the video status.');
          }

          status = poll.data.status;
          if (status === 'failed') {
            throw new Error(poll.data.message || 'Video generation failed. Please try again.');
          }
        }
      }

      if (cancelledRef.current) return;

      if (status !== 'done') {
        throw new Error('Video is taking too long right now. Please try again in a few minutes.');
      }

      setStage('');
      setVideoUrl(aiVideoApi.fileUrl(currentJobId));
    } catch (error) {
      setStage('');
      onToast(error instanceof Error ? error.message : 'Could not generate the video.');
    } finally {
      setBusy(false);
    }
  };

  const download = async () => {
    if (!jobId) return;
    try {
      await aiVideoApi.download(jobId);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'The video could not be downloaded.');
    }
  };

  return (
    <div className="studio-panel">
      <div className="ai-photo-panel">
        <div className="ai-photo-heading">
          <div className="ai-photo-icon">
            <IonIcon icon={videocamOutline} />
          </div>
          <div>
            <h2>Create an AI video</h2>
            <p>Describe your idea and turn it into a short video clip.</p>
          </div>
        </div>

        <IonTextarea
          className="ai-photo-prompt"
          label="Video description"
          labelPlacement="stacked"
          fill="outline"
          placeholder="Example: A cinematic drone shot flying over snowy mountains at sunrise, soft golden light..."
          value={prompt}
          maxlength={600}
          autoGrow
          onIonInput={(event) => setPrompt(event.detail.value || '')}
        />

        <div className="ai-photo-options ai-options-grid">
          <label>
            Model
            <select value={model} onChange={(event) => setModel(event.target.value as AiVideoModel)}>
              {MODELS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Length
            <select value={duration} onChange={(event) => setDuration(Number(event.target.value))}>
              {DURATIONS.map((seconds) => (
                <option key={seconds} value={seconds}>
                  {seconds} seconds
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="ai-photo-presets">
          <span>Try an idea</span>
          {EXAMPLES.map((example) => (
            <button type="button" key={example} onClick={() => setPrompt(example)}>
              {example}
            </button>
          ))}
        </div>

        <p className="ai-photo-note">
          Requires a provider API key configured on the app server. Generation usually takes 1–3 minutes; keep the app open while it runs.
        </p>

        <IonButton expand="block" className="ai-generate-button" onClick={generate} disabled={busy}>
          <IonIcon icon={sparklesOutline} slot="start" />
          {busy ? 'Generating…' : 'Generate AI Video'}
        </IonButton>

        {busy && (
          <div className="ai-photo-loading">
            <div className="progress-track">
              <div className="progress-fill progress-indeterminate" />
            </div>
            {stage || 'Working on your video…'}
          </div>
        )}

        {videoUrl && (
          <div className="ai-video-result">
            <video src={videoUrl} controls playsInline preload="metadata" />
            <div className="studio-actions">
              <IonButton fill="outline" onClick={generate}>
                Create another
              </IonButton>
              <IonButton onClick={download}>
                <IonIcon icon={downloadOutline} slot="start" />
                Download
              </IonButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiVideoPanel;
