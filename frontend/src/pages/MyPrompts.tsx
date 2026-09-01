import React, { useState, useEffect, useCallback } from 'react';
import {
  IonPage, IonContent, IonSegment, IonSegmentButton, IonLabel,
  IonHeader, IonToolbar, IonButtons, IonIcon, IonFooter, IonAlert, IonToast, IonSpinner, IonButton, IonTitle
} from '@ionic/react';
import { arrowBackOutline, home, apps, createOutline, bookmark, person, addOutline } from 'ionicons/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { promptsApi } from '../api';
import { Prompt } from '../types';
import { useTranslation } from '../i18n/context';
import PromptCard from '../components/PromptCard';
import './MyPrompts.css';

const MyPrompts: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [promptToDelete, setPromptToDelete] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const loadPrompts = useCallback(async (statusFilter: string) => {
    setLoading(true);
    try {
      const data = await promptsApi.getUserPrompts(statusFilter);
      if (data && Array.isArray(data.items)) {
        setPrompts(data.items);
      } else {
        setPrompts([]);
      }
    } catch {
      setPrompts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrompts(filter);
  }, [filter, loadPrompts, location.key]);

  const confirmDelete = async () => {
    if (promptToDelete === null) return;
    try {
      await promptsApi.deleteUserPrompt(promptToDelete);
      setToastMessage('Prompt deleted successfully');
      setShowToast(true);
      setPrompts((prev) => prev.filter((p) => p.id !== promptToDelete));
    } catch (err: any) {
      setToastMessage(err?.message || 'Failed to delete prompt');
      setShowToast(true);
    } finally {
      setPromptToDelete(null);
    }
  };

  return (
    <IonPage>
      <IonHeader translucent={false} className="my-prompts-header">
        <IonToolbar color="dark" className="my-prompts-toolbar" style={{ '--background': '#0f1322', boxShadow: 'none' } as React.CSSProperties}>
          <IonButtons slot="start">
            <button type="button" className="my-prompts-back-btn" onClick={() => navigate(-1)} aria-label={t('common.back')}>
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonTitle style={{ fontSize: '17px', fontWeight: 600, color: '#ffffff' }}>{t('myPrompts.title')}</IonTitle>
          <IonButtons slot="end">
            <button type="button" className="my-prompts-back-btn" onClick={() => navigate('/submit')} aria-label="Create Prompt">
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="my-prompts-content">
        <div className="my-prompts-container">
          <IonSegment value={filter} onIonChange={(e) => setFilter(e.detail.value as string)} className="my-prompts-filter">
            <IonSegmentButton value="all">
              <IonLabel>All</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="pending">
              <IonLabel>Pending Approval</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="approved">
              <IonLabel>Approved</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="rejected">
              <IonLabel>Rejected</IonLabel>
            </IonSegmentButton>
          </IonSegment>

          {loading ? (
            <div className="text-center py-5" style={{ textAlign: 'center', padding: '40px 0' }}>
              <IonSpinner name="crescent" color="primary" />
            </div>
          ) : prompts.length > 0 ? (
            <div className="prompt-grid">
              {prompts.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  showStatusBadge={true}
                  onEdit={(id) => navigate(`/edit-prompt/${id}`)}
                  onDelete={(id) => setPromptToDelete(id)}
                  onClick={() => navigate(`/prompt/${prompt.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
              <p style={{ fontSize: '1.1rem', marginBottom: '16px' }}>No prompts found in this section.</p>
              <IonButton fill="outline" onClick={() => navigate('/submit')}>
                <IonIcon icon={createOutline} slot="start" />
                Create New Prompt
              </IonButton>
            </div>
          )}

          <div className="my-prompts-bottom-spacer" />
        </div>

        <IonAlert
          isOpen={promptToDelete !== null}
          onDidDismiss={() => setPromptToDelete(null)}
          header="Confirm Delete"
          message="Are you sure you want to delete this prompt? This action cannot be undone."
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            {
              text: 'Delete',
              role: 'destructive',
              handler: confirmDelete,
            },
          ]}
        />

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
        />
      </IonContent>

      <IonFooter className="my-prompts-footer-bar">
        <div className="my-prompts-bottom-nav">
          <button type="button" onClick={() => navigate('/home')} className="bottom-nav-btn">
            <IonIcon icon={home} />
            <span>{t('nav.home')}</span>
          </button>
          <button type="button" onClick={() => navigate('/categories')} className="bottom-nav-btn">
            <IonIcon icon={apps} />
            <span>{t('nav.explore')}</span>
          </button>
          <button type="button" onClick={() => navigate('/submit')} className="bottom-nav-btn">
            <IonIcon icon={createOutline} />
            <span>{t('nav.create')}</span>
          </button>
          <button type="button" onClick={() => navigate('/favourites')} className="bottom-nav-btn">
            <IonIcon icon={bookmark} />
            <span>{t('nav.saved')}</span>
          </button>
          <button type="button" onClick={() => navigate('/profile')} className="bottom-nav-btn">
            <IonIcon icon={person} />
            <span>{t('nav.profile')}</span>
          </button>
        </div>
      </IonFooter>
    </IonPage>
  );
};

export default MyPrompts;