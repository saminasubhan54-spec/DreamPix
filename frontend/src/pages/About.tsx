import React from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../i18n/context';
import Footer from '../components/Footer';
import './About.css';

const About: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <IonPage>
      <IonContent className="about-content">
        <div className="about-container">
          <div className="about-header">
            <button className="about-back" onClick={() => navigate(-1)} aria-label={t('common.back')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <h1 className="about-page-title">{t('about.title')}</h1>
          </div>

          <div className="about-hero">
            <div className="about-logo">PromptDeck</div>
            <p className="about-tagline">{t('about.tagline')}</p>
          </div>

          <div className="about-section">
            <h3 className="about-section-title">{t('about.whatIsTitle')}</h3>
            <p className="about-text">{t('about.whatIsText')}</p>
          </div>

          <div className="about-section">
            <h3 className="about-section-title">{t('about.missionTitle')}</h3>
            <p className="about-text">{t('about.missionText')}</p>
          </div>

          <div className="about-section">
            <h3 className="about-section-title">{t('about.featuresTitle')}</h3>
            <ul className="about-list">
              <li>{t('about.feature1')}</li>
              <li>{t('about.feature2')}</li>
              <li>{t('about.feature3')}</li>
              <li>{t('about.feature4')}</li>
              <li>{t('about.feature5')}</li>
              <li>{t('about.feature6')}</li>
            </ul>
          </div>

          <div className="about-section">
            <h3 className="about-section-title">{t('about.versionTitle')}</h3>
            <p className="about-text">{t('about.version')}</p>
          </div>

          <Footer />
          <div className="about-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default About;
