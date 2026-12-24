import React from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../i18n/context';
import Footer from '../components/Footer';
import './PrivacyPolicy.css';

const PrivacyPolicy: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <IonPage>
      <IonContent className="privacy-content">
        <div className="privacy-container">
          <div className="privacy-header-bar">
            <button className="privacy-back" onClick={() => navigate(-1)} aria-label={t('common.back')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <h1 className="privacy-page-title">{t('privacy.title')}</h1>
          </div>

          <div className="privacy-header">
            <p className="privacy-updated">{t('privacy.lastUpdated')}</p>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section1Title')}</h3>
            <p className="privacy-text">{t('privacy.section1Text')}</p>
            <ul className="privacy-list">
              <li><strong>{t('privacy.section1Item1Title')}</strong> {t('privacy.section1Item1')}</li>
              <li><strong>{t('privacy.section1Item2Title')}</strong> {t('privacy.section1Item2')}</li>
              <li><strong>{t('privacy.section1Item3Title')}</strong> {t('privacy.section1Item3')}</li>
              <li><strong>{t('privacy.section1Item4Title')}</strong> {t('privacy.section1Item4')}</li>
            </ul>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section2Title')}</h3>
            <ul className="privacy-list">
              <li>{t('privacy.section2Item1')}</li>
              <li>{t('privacy.section2Item2')}</li>
              <li>{t('privacy.section2Item3')}</li>
              <li>{t('privacy.section2Item4')}</li>
            </ul>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section3Title')}</h3>
            <p className="privacy-text">{t('privacy.section3Text')}</p>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section4Title')}</h3>
            <p className="privacy-text">{t('privacy.section4Text')}</p>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section5Title')}</h3>
            <ul className="privacy-list">
              <li>{t('privacy.section5Item1')}</li>
              <li>{t('privacy.section5Item2')}</li>
              <li>{t('privacy.section5Item3')}</li>
              <li>{t('privacy.section5Item4')}</li>
            </ul>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section6Title')}</h3>
            <p className="privacy-text">{t('privacy.section6Text')}</p>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section7Title')}</h3>
            <p className="privacy-text">{t('privacy.section7Text')}</p>
          </div>

          <div className="privacy-section">
            <h3 className="privacy-section-title">{t('privacy.section8Title')}</h3>
            <p className="privacy-text">{t('privacy.section8Text')}</p>
            <p className="privacy-text" style={{ marginTop: 12 }}>
              <a href="mailto:technologiesapexora@gmail.com">technologiesapexora@gmail.com</a>
              {' · '}
              <a href="/delete-account">Delete your DreamPix account</a>
            </p>
          </div>

          <Footer />
          <div className="privacy-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default PrivacyPolicy;
