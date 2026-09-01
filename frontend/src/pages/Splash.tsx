import React, { useEffect, useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useTranslation } from '../i18n/context';
import './Splash.css';

interface SplashProps {
  onComplete: () => void;
}

const Splash: React.FC<SplashProps> = ({ onComplete }) => {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<'logo' | 'fade'>('logo');

  useEffect(() => {
    onComplete();
  }, [onComplete]);

  return (
    <IonPage>
      <IonContent className="splash-content">
        <div className={`splash-container ${phase === 'fade' ? 'splash-fade' : ''}`}>
          <div className="splash-logo">
            <div className="splash-icon">
              <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="60" height="60" rx="14" fill="url(#grad)" />
                <path d="M18 20h24v4H18zM18 28h18v4H18zM18 36h22v4H18z" fill="white" opacity="0.9" />
                <circle cx="42" cy="38" r="8" fill="white" opacity="0.3" />
                <path d="M40 38l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="60" y2="60" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6366f1" />
                    <stop offset="1" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h1 className="splash-title">PromptDeck</h1>
            <p className="splash-subtitle">{t('splash.subtitle')}</p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Splash;