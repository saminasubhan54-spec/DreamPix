import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonButtons, IonHeader, IonToolbar, IonLabel, IonIcon, IonTitle } from '@ionic/react';
import { arrowBackOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { promptsApi } from '../api';
import { Prompt } from '../types';
import { useTranslation } from '../i18n/context';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import Footer from '../components/Footer';
import './TrendDrop.css';

const TrendDrop: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [prompts, setPrompts] = useState<Prompt[]>([]);

  useEffect(() => {
    promptsApi.getTrending()
      .then((data) => {
        if (data && data.length > 0) setPrompts(data.filter((p) => !p.user_id));
      })
      .catch(() => {});
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <button type="button" className="detail-back-btn" onClick={() => navigate('/home')} aria-label={t('common.back')} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '8px' }}>
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonTitle style={{ fontSize: '17px', fontWeight: 600, color: '#ffffff' }}>{t('common.trending')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="trend-drop-content" fullscreen>
        <div className="trend-drop-container">
          <div className="trend-drop-header">
            <h1 className="trend-drop-title">{t('trendDrop.title')}</h1>
            <p className="trend-drop-subtitle">{t('trendDrop.subtitle')}</p>
          </div>

          <div className="prompt-grid">
            {prompts.length > 0 ? (
              prompts.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  onClick={() => navigate(`/prompt/${prompt.id}`)}
                  variant="trending"
                  showTrendingBadge
                />
              ))
            ) : (
              <EmptyState type="no-data" />
            )}
          </div>

          <Footer />
          <div className="trend-drop-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default TrendDrop;