import React, { useState, useRef } from 'react';
import {
  IonPage, IonContent, IonButton, IonIcon, IonLabel, IonToast,
  IonButtons, IonHeader, IonToolbar
} from '@ionic/react';
import { arrowBackOutline, cameraOutline, copyOutline, refreshOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { imageToPromptApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/context';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Footer from '../components/Footer';
import './ImageToPrompt.css';

const ImageToPrompt: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setToastMessage(t('imageToPrompt.selectImageFile'));
      setShowToast(true);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToastMessage(t('imageToPrompt.imageTooLarge'));
      setShowToast(true);
      return;
    }

    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!selectedImage) return;
    if (!user) {
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      const result = await imageToPromptApi.generate(selectedImage);
      setGeneratedPrompt(result.prompt);
    } catch (error) {
      setToastMessage(error instanceof Error ? error.message : 'Image analysis failed. Please try again.');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setToastMessage(t('imageToPrompt.promptCopied'));
      setShowToast(true);
    } catch {
      setToastMessage(t('imageToPrompt.failedToCopy'));
      setShowToast(true);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setPreview(null);
    setGeneratedPrompt('');
  };

  const handleBack = () => {
    navigate('/home');
  };

  return (
    <IonPage>
      <IonHeader translucent={false}>
        <IonToolbar style={({ '--background': '#0f172a', boxShadow: 'none' } as Record<string, string>)}>
          <IonButtons slot="start">
            <button type="button" className="detail-back-btn" onClick={handleBack} aria-label={t('common.back')} style={{ color: '#94a3b8' }}>
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonLabel style={{ color: '#ffffff', fontSize: '17px', fontWeight: 600 }}>{t('imageToPrompt.title')}</IonLabel>
        </IonToolbar>
      </IonHeader>

      <IonContent className="image-to-prompt-content" fullscreen>
        <div className="image-to-prompt-container">
          {!preview ? (
            <div
              className="image-upload-area"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="upload-icon">
                <IonIcon icon={cameraOutline} />
              </div>
              <h3>{t('imageToPrompt.tapToUpload')}</h3>
              <p>{t('imageToPrompt.fileFormat')}</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                hidden
              />
            </div>
          ) : (
            <>
              <div className="image-preview-section">
                <div className="image-preview">
                  <img src={preview} alt="Selected" />
                  <button className="image-remove" onClick={handleReset} aria-label="Remove image">×</button>
                </div>
              </div>

              {!generatedPrompt && !loading && (
                <IonButton expand="block" className="generate-btn" onClick={handleGenerate}>
                  {t('imageToPrompt.generatePrompt')}
                </IonButton>
              )}

              {loading && (
                <div className="generating-state">
                  <LoadingSkeleton type="text" count={3} />
                  <p>{t('imageToPrompt.analyzing')}</p>
                </div>
              )}

              {generatedPrompt && (
                <div className="generated-prompt-section">
                  <h3>{t('imageToPrompt.generatedPrompt')}</h3>
                  <div className="generated-prompt-text">{generatedPrompt}</div>
                  <div className="generated-actions">
                    <IonButton expand="block" fill="outline" onClick={handleCopyPrompt}>
                      <IonIcon icon={copyOutline} slot="start" />
                      {t('imageToPrompt.copyPrompt')}
                    </IonButton>
                    <IonButton expand="block" fill="clear" onClick={handleReset}>
                      <IonIcon icon={refreshOutline} slot="start" />
                      {t('imageToPrompt.tryAnother')}
                    </IonButton>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <Footer />

        <IonToast isOpen={showToast} message={toastMessage} duration={2000} onDidDismiss={() => setShowToast(false)} />
      </IonContent>
    </IonPage>
  );
};

export default ImageToPrompt;