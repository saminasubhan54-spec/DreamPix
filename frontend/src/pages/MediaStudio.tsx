import React, { useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonIcon,
  IonLabel,
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonButton,
  IonToast,
  IonTextarea,
} from '@ionic/react';
import { arrowBackOutline, downloadOutline, imageOutline, sparklesOutline, videocamOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { pollinationsImagesApi, type AiImageSize } from '../api/pollinationsImages';
import PhotoEditor from '../components/studio/PhotoEditor';
import VideoEditor from '../components/studio/VideoEditor';
import AiVideoPanel from '../components/studio/AiVideoPanel';
import './MediaStudio.css';

type StudioTab = 'photo' | 'video' | 'ai' | 'aiVideo';

const MediaStudio: React.FC = () => {
  const navigate = useNavigate();

  const [tab, setTab] = useState<StudioTab>('photo');
  const [toast, setToast] = useState('');

  // AI photo (free Pollinations image endpoint)
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiSize, setAiSize] = useState<AiImageSize>('1024x1024');
  const [aiImage, setAiImage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const generateAiImage = async () => {
    const prompt = aiPrompt.trim();
    if (!prompt) {
      setToast('Describe the image you want to create.');
      return;
    }

    setAiLoading(true);
    if (aiImage.startsWith('blob:')) URL.revokeObjectURL(aiImage);
    setAiImage('');
    try {
      const result = await pollinationsImagesApi.generate(prompt, aiSize);
      setAiImage(URL.createObjectURL(result));
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Could not generate the image. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const downloadAiImage = () => {
    if (!aiImage) return;
    const link = document.createElement('a');
    link.href = aiImage;
    link.download = `dreampix-ai-${Date.now()}.png`;
    link.click();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={({ '--background': '#0f172a' } as Record<string, string>)}>
          <IonButtons slot="start">
            <button type="button" className="studio-back" onClick={() => navigate('/home')} aria-label="Back">
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonLabel className="studio-title">DreamPix Studio</IonLabel>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="studio-content">
        <div className="studio-shell">
          <IonSegment value={tab} onIonChange={(event) => setTab(event.detail.value as StudioTab)} className="studio-segment">
            <IonSegmentButton value="photo">
              <IonLabel>
                <IonIcon icon={imageOutline} /> Photo
              </IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="video">
              <IonLabel>
                <IonIcon icon={videocamOutline} /> Video
              </IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="ai">
              <IonLabel>
                <IonIcon icon={sparklesOutline} /> AI Image
              </IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="aiVideo">
              <IonLabel>
                <IonIcon icon={sparklesOutline} /> AI Video
              </IonLabel>
            </IonSegmentButton>
          </IonSegment>

          {/* Panels stay mounted so switching tabs never loses your work. */}
          <div className="studio-tab-panel" hidden={tab !== 'photo'}>
            <PhotoEditor onToast={setToast} />
          </div>

          <div className="studio-tab-panel" hidden={tab !== 'video'}>
            <VideoEditor onToast={setToast} />
          </div>

          <div className="studio-tab-panel" hidden={tab !== 'ai'}>
            <div className="studio-panel">
              <div className="ai-photo-panel">
                <div className="ai-photo-heading">
                  <div className="ai-photo-icon">
                    <IonIcon icon={sparklesOutline} />
                  </div>
                  <div>
                    <h2>Create an AI photo</h2>
                    <p>Describe your idea and generate an original image for free.</p>
                  </div>
                </div>
                <IonTextarea
                  className="ai-photo-prompt"
                  label="Image description"
                  labelPlacement="stacked"
                  fill="outline"
                  placeholder="Example: A cinematic portrait of a woman in a red coat on a rainy Tokyo street at night..."
                  value={aiPrompt}
                  maxlength={4000}
                  autoGrow
                  onIonInput={(event) => setAiPrompt(event.detail.value || '')}
                />
                <div className="ai-photo-options">
                  <label>
                    Image size
                    <select value={aiSize} onChange={(event) => setAiSize(event.target.value as AiImageSize)}>
                      <option value="1024x1024">Square</option>
                      <option value="1024x1536">Portrait</option>
                      <option value="1536x1024">Landscape</option>
                    </select>
                  </label>
                </div>
                <div className="ai-photo-presets">
                  <span>Try an idea</span>
                  {[
                    'A dreamy lavender field at sunset, cinematic photography',
                    'A tiny glass greenhouse on a rainy windowsill, macro photo',
                    'A futuristic Lahore skyline at blue hour, neon reflections',
                  ].map((example) => (
                    <button type="button" key={example} onClick={() => setAiPrompt(example)}>
                      {example}
                    </button>
                  ))}
                </div>
                <p className="ai-photo-note">
                  Free public service: prompts are sent to Pollinations. Images are limited to about 768px, with a
                  per-IP usage limit (usually one every 45 seconds).
                </p>
                <IonButton expand="block" className="ai-generate-button" onClick={generateAiImage} disabled={aiLoading}>
                  <IonIcon icon={sparklesOutline} slot="start" />
                  {aiLoading ? 'Generating image...' : 'Generate AI Photo'}
                </IonButton>
                {aiLoading && <div className="ai-photo-loading">Creating your image. This may take a little while.</div>}
                {aiImage && (
                  <div className="ai-photo-result">
                    <img src={aiImage} alt="AI-generated image" />
                    <IonButton expand="block" onClick={downloadAiImage}>
                      <IonIcon icon={downloadOutline} slot="start" />
                      Download image
                    </IonButton>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="studio-tab-panel" hidden={tab !== 'aiVideo'}>
            <AiVideoPanel onToast={setToast} />
          </div>
        </div>
        <IonToast isOpen={Boolean(toast)} message={toast} duration={2200} onDidDismiss={() => setToast('')} />
      </IonContent>
    </IonPage>
  );
};

export default MediaStudio;
