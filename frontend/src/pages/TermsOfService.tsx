import React from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../i18n/context';
import Footer from '../components/Footer';
import './TermsOfService.css';

const TermsOfService: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <IonPage>
      <IonContent className="terms-content">
        <div className="terms-container">
          <div className="terms-header-bar">
            <button className="terms-back" onClick={() => navigate(-1)} aria-label={t('common.back')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <h1 className="terms-page-title">{t('terms.title')}</h1>
          </div>

          <div className="terms-header">
            <p className="terms-updated">{t('terms.lastUpdated')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section1Title')}</h3>
            <p className="terms-text">{t('terms.section1Text')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section2Title')}</h3>
            <p className="terms-text">{t('terms.section2Text')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section3Title')}</h3>
            <p className="terms-text">{t('terms.section3Text')}</p>
            <ul className="terms-list">
              <li>{t('terms.section3Item1')}</li>
              <li>{t('terms.section3Item2')}</li>
              <li>{t('terms.section3Item3')}</li>
            </ul>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section4Title')}</h3>
            <ul className="terms-list">
              <li>{t('terms.section4Item1')}</li>
              <li>{t('terms.section4Item2')}</li>
              <li>{t('terms.section4Item3')}</li>
              <li>{t('terms.section4Item4')}</li>
              <li>{t('terms.section4Item5')}</li>
            </ul>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section5Title')}</h3>
            <p className="terms-text">{t('terms.section5Text')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section6Title')}</h3>
            <p className="terms-text">{t('terms.section6Text')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section7Title')}</h3>
            <p className="terms-text">{t('terms.section7Text')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section8Title')}</h3>
            <p className="terms-text">{t('terms.section8Text')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section9Title')}</h3>
            <p className="terms-text">{t('terms.section9Text')}</p>
          </div>

          <div className="terms-section">
            <h3 className="terms-section-title">{t('terms.section10Title')}</h3>
            <p className="terms-text">{t('terms.section10Text')}</p>
          </div>

          <Footer />
          <div className="terms-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default TermsOfService;
