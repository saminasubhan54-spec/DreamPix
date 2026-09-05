import React, { useState, useEffect, useCallback } from 'react';
import {
  IonPage, IonContent, IonSegment, IonSegmentButton, IonLabel,
  IonHeader, IonToolbar, IonButtons, IonIcon, IonFooter, IonAlert, IonToast, IonSpinner, IonButton, IonTitle
} from '@ionic/react';
import {
  arrowBackOutline, home, apps, createOutline, bookmark, person, addOutline,
  personOutline, logInOutline, personAddOutline
} from 'ionicons/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { promptsApi } from '../api';
import { Prompt } from '../types';
import { useTranslation } from '../i18n/context';
import { useAuth } from '../context/AuthContext';
import PromptCard from '../components/PromptCard';
import './MyPrompts.css';

const MyPrompts: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [promptToDelete, setPromptToDelete] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const loadPrompts = useCallback(async (statusFilter: string) => {
    if (!user) {
      setPrompts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await promptsApi.getUserPrompts(statusFilter);
      if (data && Array.isArray(data.items)) {
        // Safely retain prompts returned from authenticated /user/prompts
        const userPrompts = data.items.filter(
          (p) => !p.user_id || !user?.id || Number(p.user_id) === Number(user.id)
        );
        setPrompts(userPrompts);
      } else {
        setPrompts([]);
      }
    } catch {
      setPrompts([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        loadPrompts(filter);
      } else {
        setPrompts([]);
        setLoading(false);
      }
    }
  }, [filter, loadPrompts, location.key, user, authLoading]);

  const confirmDelete = async () => {
    if (promptToDelete === null) return;
    try {
      await promptsApi.deleteUserPrompt(promptToDelete);
      setToastMessage(t('myPrompts.deletedSuccess'));
      setShowToast(true);
      setPrompts((prev) => prev.filter((p) => p.id !== promptToDelete));
    } catch (err: any) {
      setToastMessage(err?.message || t('myPrompts.deleteFailed'));
      setShowToast(true);
    } finally {
      setPromptToDelete(null);
    }
  };

  if (authLoading) {
    return (
      <IonPage>
        <IonHeader translucent={false} className="my-prompts-header">
          <IonToolbar className="my-prompts-toolbar" style={{ '--background': '#0f1322', boxShadow: 'none' } as React.CSSProperties}>
            <IonButtons slot="start">
              <button type="button" className="my-prompts-back-btn" onClick={() => navigate(-1)} aria-label={t('common.back')}>
                <IonIcon icon={arrowBackOutline} />
              </button>
            </IonButtons>
            <IonTitle style={{ fontSize: '17px', fontWeight: 600, color: '#ffffff' }}>{t('myPrompts.title')}</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="my-prompts-content">
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <IonSpinner name="crescent" color="primary" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (!user) {
    return (
      <IonPage>
        <IonHeader translucent={false} className="my-prompts-header">
          <IonToolbar className="my-prompts-toolbar" style={{ '--background': '#0f1322', boxShadow: 'none' } as React.CSSProperties}>
            <IonButtons slot="start">
              <button type="button" className="my-prompts-back-btn" onClick={() => navigate(-1)} aria-label={t('common.back')}>
                <IonIcon icon={arrowBackOutline} />
              </button>
            </IonButtons>
            <IonTitle style={{ fontSize: '17px', fontWeight: 600, color: '#ffffff' }}>{t('myPrompts.title')}</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent className="my-prompts-content">
          <div className="my-prompts-container">
            <div className="empty-state" style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8' }}>
              <IonIcon icon={personOutline} style={{ fontSize: '56px', color: '#6366f1', marginBottom: '16px' }} />
              <h2 style={{ color: '#ffffff', fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>{t('myPrompts.guestTitle')}</h2>
              <p style={{ fontSize: '0.95rem', marginBottom: '24px', maxWidth: '320px', margin: '0 auto 24px', lineHeight: '1.5', color: '#94a3b8' }}>
                {t('myPrompts.guestMessage')}
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <IonButton fill="solid" onClick={() => navigate('/login')}>
                  <IonIcon icon={logInOutline} slot="start" />
                  {t('auth.loginBtn')}
                </IonButton>
                <IonButton fill="outline" onClick={() => navigate('/register')}>
                  <IonIcon icon={personAddOutline} slot="start" />
                  {t('auth.registerBtn')}
                </IonButton>
              </div>
            </div>
          </div>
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
  }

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
            <button type="button" className="my-prompts-back-btn" onClick={() => navigate('/submit')} aria-label={t('submitPrompt.title')}>
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="my-prompts-content">
        <div className="my-prompts-container">
          <IonSegment value={filter} onIonChange={(e) => setFilter(e.detail.value as string)} className="my-prompts-filter">
            <IonSegmentButton value="all">
              <IonLabel>{t('myPrompts.all')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="pending">
              <IonLabel>{t('myPrompts.pending')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="approved">
              <IonLabel>{t('myPrompts.approved')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="rejected">
              <IonLabel>{t('myPrompts.rejected')}</IonLabel>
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
                  onEdit={user && Number(prompt.user_id) === Number(user.id) ? (id) => navigate(`/edit-prompt/${id}`) : undefined}
                  onDelete={user && Number(prompt.user_id) === Number(user.id) ? (id) => setPromptToDelete(id) : undefined}
                  onClick={() => navigate(`/prompt/${prompt.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
              <p style={{ fontSize: '1.1rem', marginBottom: '16px' }}>{t('myPrompts.noPromptsInSection')}</p>
              <IonButton fill="outline" onClick={() => navigate('/submit')}>
                <IonIcon icon={createOutline} slot="start" />
                {t('myPrompts.submitPrompt')}
              </IonButton>
            </div>
          )}

          <div className="my-prompts-bottom-spacer" />
        </div>

        <IonAlert
          isOpen={promptToDelete !== null}
          onDidDismiss={() => setPromptToDelete(null)}
          header={t('myPrompts.confirmDelete')}
          message={t('myPrompts.deletePromptConfirm')}
          buttons={[
            { text: t('common.cancel'), role: 'cancel' },
            {
              text: t('common.delete'),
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