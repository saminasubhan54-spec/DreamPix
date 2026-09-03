import React, { useState, useEffect } from 'react';
import {
  IonPage, IonContent, IonList, IonItem, IonLabel, IonIcon,
  IonNote, IonToggle, IonAlert, IonButton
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
import { useTranslation, LANGUAGES } from '../i18n/context';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import './Profile.css';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { favourites } = useFavourites();
  const { t, language } = useTranslation();
  const { user, logout } = useAuth();
  const [selectedTool, setSelectedTool] = useState('chatgpt');
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);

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

  const displayName = user?.name || 'Guest User';
  const displayBio = user?.bio || (user ? 'AI Prompt Enthusiast' : 'Log in to save and manage your prompts');
  const displayAvatar = user?.name ? user.name.charAt(0).toUpperCase() : 'G';

  return (
    <IonPage>
      <IonContent className="profile-content" fullscreen>
        <div className="profile-container">
          <div className="profile-header">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                <span className="profile-avatar-text">{displayAvatar}</span>
              </div>
            </div>
            <h1 className="profile-name">{displayName}</h1>
            <p className="profile-handle">{user ? handleHandle(displayName) : displayBio}</p>

            {!user ? (
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
                <IonButton fill="solid" onClick={() => navigate('/login')} size="small">
                  <IonIcon icon={logInOutline} slot="start" />
                  Log In
                </IonButton>
                <IonButton fill="outline" onClick={() => navigate('/register')} size="small">
                  <IonIcon icon={personAddOutline} slot="start" />
                  Register
                </IonButton>
              </div>
            ) : (
              <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>{user.email}</p>
            )}

            <div className="profile-stats">
              <div className="profile-stat">
                <span className="profile-stat-number">0</span>
                <span className="profile-stat-label">{t('profile.prompts')}</span>
              </div>
              <div className="profile-stat-divider" />
              <div className="profile-stat">
                <span className="profile-stat-number">0</span>
                <span className="profile-stat-label">{t('profile.published')}</span>
              </div>
              <div className="profile-stat-divider" />
              <div className="profile-stat">
                <span className="profile-stat-number">{(favourites || []).length}</span>
                <span className="profile-stat-label">{t('profile.saved')}</span>
              </div>
            </div>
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
                  <IonLabel>Log In / Register</IonLabel>
                </IonItem>
              )}
              <IonItem button onClick={() => navigate('/submit')} className="profile-list-item">
                <IonIcon icon={createOutline} slot="start" />
                <IonLabel>{t('profile.submitPrompt')}</IonLabel>
              </IonItem>
              <IonItem button onClick={() => navigate(user ? '/my-prompts' : '/login')} className="profile-list-item">
                <IonIcon icon={documentTextOutline} slot="start" />
                <IonLabel>{t('profile.myPrompts')}</IonLabel>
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
                <IonLabel>{t('profile.aboutPromptDeck')}</IonLabel>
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
                  <IonLabel>Log Out</IonLabel>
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