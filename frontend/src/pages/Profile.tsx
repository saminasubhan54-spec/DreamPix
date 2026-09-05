import React, { useState, useEffect } from 'react';
import {
  IonPage, IonContent, IonList, IonItem, IonLabel, IonIcon,
  IonNote, IonToggle, IonAlert, IonButton, IonSpinner
} from '@ionic/react';
import {
  personOutline, settingsOutline, heartOutline, documentTextOutline,
  informationCircleOutline, shieldCheckmarkOutline, logOutOutline,
  createOutline, colorPaletteOutline, notificationsOutline,
  languageOutline, trashOutline, logInOutline, personAddOutline
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { useFavourites } from '../hooks/useFavourites';
import { appStorage } from '../utils/storage';
import { promptsApi } from '../api';
import { useTranslation, LANGUAGES } from '../i18n/context';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import './Profile.css';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { favourites } = useFavourites();
  const { t, language } = useTranslation();
  const { user, logout, loading: authLoading } = useAuth();
  const [selectedTool, setSelectedTool] = useState('chatgpt');
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [promptsCount, setPromptsCount] = useState<number>(0);
  const [publishedCount, setPublishedCount] = useState<number>(0);

  useEffect(() => {
    if (user) {
      promptsApi.getUserPrompts('all').then((res) => {
        if (res && Array.isArray(res.items)) {
          setPromptsCount(res.items.length);
          const published = res.items.filter(
            (p) => p.status === 'approved' || p.status === 'published'
          ).length;
          setPublishedCount(published);
        }
      }).catch(() => {});
    } else {
      setPromptsCount(0);
      setPublishedCount(0);
    }
  }, [user]);

  const handleDeleteAccount = async () => {
    try {
      logout();
      await appStorage.clearAll();
      navigate('/home');
    } catch {
      navigate('/home');
    }
  };

  useEffect(() => {
    appStorage.getSelectedTool().then(setSelectedTool);
  }, []);

  const getToolName = (tool: string) => {
    const val = t(`aiTool.${tool}`);
    if (val && val !== `aiTool.${tool}`) return val;
    const names: Record<string, string> = {
      chatgpt: 'ChatGPT', gemini: 'Gemini', grok: 'Grok',
      midjourney: 'Midjourney', flux: 'Flux', other: 'Other',
    };
    return names[tool] || tool;
  };

  const currentLangName = t(`language.${language}`) || LANGUAGES.find((l) => l.code === language)?.nativeName || 'English';

  const handleHandle = (name: string) => {
    return '@' + (name || 'user').toLowerCase().replace(/\s+/g, '');
  };

  const displayName = user?.name || t('profile.guestUser');
  const displayBio = user?.bio || (user ? t('profile.bioDefault') : t('profile.guestSubtitle'));
  if (authLoading) {
    return (
      <IonPage>
        <IonContent className="profile-content" fullscreen>
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <IonSpinner name="crescent" color="primary" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const displayAvatar = user?.name ? user.name.charAt(0).toUpperCase() : 'G';

  return (
    <IonPage>
      <IonContent className="profile-content" fullscreen>
        <div className="profile-container">
          <div className={user ? "profile-header" : "profile-header-guest"}>
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                <span className="profile-avatar-text">{displayAvatar}</span>
              </div>
            </div>
            <h1 className="profile-name">{displayName}</h1>
            <p className={user ? "profile-handle" : "profile-handle-guest"}>{user ? handleHandle(displayName) : displayBio}</p>

            {!user ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 20px', maxWidth: '300px', margin: '16px auto 0' }}>
                <IonButton expand="block" fill="solid" onClick={() => navigate('/login')}>
                  <IonIcon icon={logInOutline} slot="start" />
                  {t('auth.loginBtn')}
                </IonButton>
                <IonButton expand="block" fill="outline" onClick={() => navigate('/register')}>
                  <IonIcon icon={personAddOutline} slot="start" />
                  {t('auth.registerBtn')}
                </IonButton>
              </div>
            ) : (
              <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>{user.email}</p>
            )}

            {user && (
              <div className="profile-stats">
                <div className="profile-stat">
                  <span className="profile-stat-number">{promptsCount}</span>
                  <span className="profile-stat-label">{t('profile.prompts')}</span>
                </div>
                <div className="profile-stat-divider" />
                <div className="profile-stat">
                  <span className="profile-stat-number">{publishedCount}</span>
                  <span className="profile-stat-label">{t('profile.published')}</span>
                </div>
                <div className="profile-stat-divider" />
                <div className="profile-stat">
                  <span className="profile-stat-number">{(favourites || []).length}</span>
                  <span className="profile-stat-label">{t('profile.saved')}</span>
                </div>
              </div>
            )}
          </div>

          <div className="profile-section">
            <h3 className="profile-section-title">{t('profile.quickActions')}</h3>
            <IonList className="profile-list">
              {user ? (
                <IonItem button onClick={() => navigate('/edit-profile')} className="profile-list-item">
                  <IonIcon icon={personOutline} slot="start" />
                  <IonLabel>{t('settings.editProfile')}</IonLabel>
                </IonItem>
              ) : (
                <IonItem button onClick={() => navigate('/login')} className="profile-list-item">
                  <IonIcon icon={logInOutline} slot="start" />
                  <IonLabel>{t('profile.loginRegister')}</IonLabel>
                </IonItem>
              )}
              <IonItem button onClick={() => navigate('/submit')} className="profile-list-item">
                <IonIcon icon={createOutline} slot="start" />
                <IonLabel>{t('profile.submitPrompt')}</IonLabel>
              </IonItem>
              <IonItem button onClick={() => navigate(user ? '/my-prompts' : '/login')} className="profile-list-item">
                <IonIcon icon={documentTextOutline} slot="start" />
                <IonLabel>{t('profile.myPrompts')}</IonLabel>
                {user && <IonNote slot="end">{promptsCount}</IonNote>}
              </IonItem>
              <IonItem button onClick={() => navigate('/favourites')} className="profile-list-item">
                <IonIcon icon={heartOutline} slot="start" />
                <IonLabel>{t('profile.savedPrompts')}</IonLabel>
                <IonNote slot="end">{(favourites || []).length}</IonNote>
              </IonItem>
            </IonList>
          </div>

          <div className="profile-section">
            <h3 className="profile-section-title">{t('profile.settings')}</h3>
            <IonList className="profile-list">
              <IonItem button onClick={() => navigate('/settings')} className="profile-list-item">
                <IonIcon icon={settingsOutline} slot="start" />
                <IonLabel>{t('profile.settings')}</IonLabel>
              </IonItem>
              <IonItem className="profile-list-item">
                <IonIcon icon={colorPaletteOutline} slot="start" />
                <IonLabel>{t('profile.defaultAiTool')}</IonLabel>
                <IonNote slot="end">{getToolName(selectedTool)}</IonNote>
              </IonItem>
              <IonItem className="profile-list-item">
                <IonIcon icon={notificationsOutline} slot="start" />
                <IonLabel>{t('profile.notifications')}</IonLabel>
                <IonToggle slot="end" checked={false} />
              </IonItem>
              <IonItem button onClick={() => navigate('/settings')} className="profile-list-item">
                <IonIcon icon={languageOutline} slot="start" />
                <IonLabel>{t('profile.language')}</IonLabel>
                <IonNote slot="end">{currentLangName}</IonNote>
              </IonItem>
            </IonList>
          </div>

          <div className="profile-section">
            <h3 className="profile-section-title">{t('profile.about')}</h3>
            <IonList className="profile-list">
              <IonItem button className="profile-list-item" onClick={() => navigate('/about')}>
                <IonIcon icon={informationCircleOutline} slot="start" />
                <IonLabel>{t('profile.aboutPrompteo')}</IonLabel>
              </IonItem>
              <IonItem button className="profile-list-item" onClick={() => navigate('/privacy')}>
                <IonIcon icon={shieldCheckmarkOutline} slot="start" />
                <IonLabel>{t('profile.privacyPolicy')}</IonLabel>
              </IonItem>
              <IonItem button className="profile-list-item" onClick={() => navigate('/terms')}>
                <IonIcon icon={documentTextOutline} slot="start" />
                <IonLabel>{t('profile.termsOfService')}</IonLabel>
              </IonItem>
            </IonList>
          </div>

          {user && (
            <div className="profile-section">
              <IonList className="profile-list">
                <IonItem button className="profile-list-item" onClick={() => logout()}>
                  <IonIcon icon={logOutOutline} slot="start" />
                  <IonLabel>{t('profile.logOut')}</IonLabel>
                </IonItem>
                <IonItem button className="profile-list-item profile-danger" onClick={() => setShowDeleteAlert(true)}>
                  <IonIcon icon={trashOutline} slot="start" color="danger" />
                  <IonLabel color="danger">{t('profile.deleteAccount')}</IonLabel>
                </IonItem>
              </IonList>
            </div>
          )}

          <p className="profile-version">{t('profile.version')}</p>

          <Footer />
          <div className="profile-bottom-spacer" />
        </div>

        <IonAlert
          isOpen={showDeleteAlert}
          header={t('profile.deleteAlertTitle')}
          message={t('profile.deleteAlertMessage')}
          buttons={[
            { text: t('common.cancel'), role: 'cancel' },
            {
              text: t('common.delete'),
              role: 'destructive',
              handler: handleDeleteAccount,
            },
          ]}
          onDidDismiss={() => setShowDeleteAlert(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Profile;