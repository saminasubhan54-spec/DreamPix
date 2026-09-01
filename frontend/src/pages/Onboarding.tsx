import React, { useState } from 'react';
import { IonPage, IonContent, IonButton, IonIcon } from '@ionic/react';
import { arrowForward, checkmark } from 'ionicons/icons';
import { useTranslation } from '../i18n/context';
import './Onboarding.css';

interface OnboardingProps {
  onComplete: (tool: string, interests: string[]) => void;
}

const AI_TOOLS = [
  { id: 'chatgpt', name: 'ChatGPT', icon: 'chatbubbles' },
  { id: 'gemini', name: 'Gemini', icon: 'sparkles' },
  { id: 'grok', name: 'Grok', icon: 'flash' },
  { id: 'midjourney', name: 'Midjourney', icon: 'brush' },
  { id: 'flux', name: 'Flux', icon: 'image' },
  { id: 'other', name: 'Other', icon: 'construct' },
];

const INTERESTS = [
  'Portraits', 'Couples', 'Fashion', 'Product', 'Festival',
  'Anime', 'Cinematic', 'Pets', 'Travel', 'Professional',
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [selectedTool, setSelectedTool] = useState('chatgpt');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const slides = [
    {
      title: t('onboarding.slide1Title'),
      subtitle: t('onboarding.slide1Subtitle'),
      icon: 'search',
    },
    {
      title: t('onboarding.slide2Title'),
      subtitle: t('onboarding.slide2Subtitle'),
      icon: 'flash',
    },
    {
      title: t('onboarding.slide3Title'),
      subtitle: t('onboarding.slide3Subtitle'),
      icon: 'heart',
    },
  ];

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleComplete = () => {
    onComplete(selectedTool, selectedInterests);
  };

  return (
    <IonPage>
      <IonContent className="onboarding-content">
        <div className="onboarding-container">
          <div className="onboarding-slides">
            <div className="onboarding-progress">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className={`progress-dot ${i <= step ? 'progress-dot-active' : ''}`}
                />
              ))}
            </div>

            <div className="onboarding-slide">
              <div className="slide-icon-wrapper">
                <IonIcon className="slide-icon" icon={slides[step].icon} />
              </div>
              <h1 className="slide-title">{slides[step].title}</h1>
              <p className="slide-subtitle">{slides[step].subtitle}</p>

              {step === 0 && (
                <div className="slide-features">
                  <div className="feature-item">
                    <span className="feature-icon">
                      <IonIcon icon="image" />
                    </span>
                    <span>{t('onboarding.feature1')}</span>
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">
                      <IonIcon icon="copy" />
                    </span>
                    <span>{t('onboarding.feature2')}</span>
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">
                      <IonIcon icon="brush" />
                    </span>
                    <span>{t('onboarding.feature3')}</span>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="tool-grid">
                  {AI_TOOLS.map((tool) => (
                    <button
                      key={tool.id}
                      className={`tool-option ${selectedTool === tool.id ? 'tool-option-active' : ''}`}
                      onClick={() => setSelectedTool(tool.id)}
                    >
                      <IonIcon className="tool-icon" icon={tool.icon} />
                      <span className="tool-name">{tool.name}</span>
                      {selectedTool === tool.id && (
                        <span className="tool-check">
                          <IonIcon icon={checkmark} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="interests-grid">
                  {INTERESTS.map((interest) => (
                    <button
                      key={interest}
                      className={`interest-chip ${selectedInterests.includes(interest) ? 'interest-chip-active' : ''}`}
                      onClick={() => toggleInterest(interest)}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="onboarding-actions">
            {step < 2 ? (
              <IonButton
                expand="block"
                className="onboarding-next-btn"
                onClick={() => setStep(step + 1)}
              >
                {t('common.continue_')}
                <IonIcon icon={arrowForward} slot="end" />
              </IonButton>
            ) : (
              <IonButton
                expand="block"
                className="onboarding-next-btn"
                onClick={handleComplete}
              >
                {t('common.getStarted')}
                <IonIcon icon={checkmark} slot="end" />
              </IonButton>
            )}
            {step > 0 && (
              <button className="onboarding-back" onClick={() => setStep(step - 1)}>
                {t('common.back')}
              </button>
            )}
            <button className="onboarding-skip" onClick={handleComplete}>
              {t('common.skip')}
            </button>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Onboarding;