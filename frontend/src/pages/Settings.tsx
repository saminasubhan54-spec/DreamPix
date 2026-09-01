import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IonPage, IonContent, IonList, IonItem, IonLabel, IonIcon,
  IonNote, IonToggle, IonButtons, IonHeader, IonToolbar,
  IonSelect, IonSelectOption, IonAlert
} from '@ionic/react';
import {
  arrowBackOutline, personOutline, trashOutline, colorPaletteOutline,
  notificationsOutline, languageOutline, informationCircleOutline,
  shieldCheckmarkOutline, documentTextOutline
} from 'ionicons/icons';
import { appStorage } from '../utils/storage';
import { useTranslation, LANGUAGES, Language } from '../i18n/context';
import Footer from '../components/Footer';
import './Settings.css';

const AI_TOOLS = [
  { id: 'chatgpt', name: 'ChatGPT' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'grok', name: 'Grok' },
  { id: 'midjourney', name: 'Midjourney' },
  { id: 'flux', name: 'Flux' },
  { id: 'other', name: 'Other' },
];

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useTranslation();
  const [selectedTool, setSelectedTool] = useState('chatgpt');
  const [notifications, setNotifications] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    appStorage.getSelectedTool().then(setSelectedTool);
  }, []);

  const handleToolChange = async (value: string) => {
    setSelectedTool(value);
    await appStorage.setSelectedTool(value);
  };

  const handleLanguageChange = async (value: Language) => {
    await setLanguage(value);
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await appStorage.clearAll();
      setDeleteLoading(false);
      navigate('/home');
    } catch {
      setDeleteLoading(false);
      navigate('/home');
    }
  };

  return (
    <IonPage>
      <IonHeader className="settings-header">
        <IonToolbar className="settings-toolbar">
          <IonButtons slot="start">
            <button type="button" className="detail-back-btn" onClick={() => navigate('/profile')} aria-label="Go back" style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '8px' }}>
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonLabel className="settings-title">{t('settings.title')}</IonLabel>
        </IonToolbar>
      </IonHeader>

      <IonContent className="settings-content">
        
        <div className="settings-container">
          <div className="settings-section">
            <h3 className="settings-section-title">{t('settings.account')}</h3>
            <IonList className="settings-list">
              <IonItem button className="settings-item" onClick={() => navigate('/edit-profile')}>
                <IonIcon icon={personOutline} slot="start" />
                <IonLabel>{t('settings.editProfile')}</IonLabel>
              </IonItem>
              <IonItem button className="settings-item" onClick={() => setShowDeleteAlert(true)}>
                <IonIcon icon={trashOutline} slot="start" color="danger" />
                <IonLabel color="danger">{t('settings.deleteAccount')}</IonLabel>
              </IonItem>
            </IonList>
          </div>

          <div className="settings-section">
            <h3 className="settings-section-title">{t('settings.preferences')}</h3>
            <IonList className="settings-list">
              <IonItem className="settings-item">
                <IonIcon icon={languageOutline} slot="start" />
                <IonLabel>{t('settings.language')}</IonLabel>
                <IonSelect value={language} onIonChange={(e) => handleLanguageChange(e.detail.value)} interface="popover">
                  {LANGUAGES.map((lang) => (
                    <IonSelectOption key={lang.code} value={lang.code}>
                      {lang.nativeName} ({lang.name})
                    </IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
              <IonItem className="settings-item">
                <IonIcon icon={colorPaletteOutline} slot="start" />
                <IonLabel>{t('settings.defaultAiTool')}</IonLabel>
                <IonSelect value={selectedTool} onIonChange={(e) => handleToolChange(e.detail.value)} interface="popover">
                  {AI_TOOLS.map((tool) => (
                    <IonSelectOption key={tool.id} value={tool.id}>{tool.name}</IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
              <IonItem className="settings-item">
                <IonIcon icon={notificationsOutline} slot="start" />
                <IonLabel>{t('settings.notifications')}</IonLabel>
                <IonToggle slot="end" checked={notifications} onIonChange={(e) => setNotifications(e.detail.checked)} />
              </IonItem>
            </IonList>
          </div>

          <div className="settings-section">
            <h3 className="settings-section-title">{t('settings.app')}</h3>
            <IonList className="settings-list">
              <IonItem button className="settings-item" onClick={() => navigate('/about')}>
                <IonIcon icon={informationCircleOutline} slot="start" />
                <IonLabel>{t('settings.aboutPromptDeck')}</IonLabel>
                <IonNote slot="end">v1.0.0</IonNote>
              </IonItem>
              <IonItem button className="settings-item" onClick={() => navigate('/privacy')}>
                <IonIcon icon={shieldCheckmarkOutline} slot="start" />
                <IonLabel>{t('settings.privacyPolicy')}</IonLabel>
              </IonItem>
              <IonItem button className="settings-item" onClick={() => navigate('/terms')}>
                <IonIcon icon={documentTextOutline} slot="start" />
                <IonLabel>{t('settings.termsOfService')}</IonLabel>
              </IonItem>
            </IonList>
          </div>

          <IonAlert
            isOpen={showDeleteAlert}
            onDidDismiss={() => {
              setShowDeleteAlert(false);
              setDeleteError('');
            }}
            header={t('settings.deleteAlertTitle')}
            message={t('settings.deleteAlertMessage')}
            buttons={[
              {
                text: t('common.cancel'),
                role: 'cancel',
                handler: () => {
                  setDeleteError('');
                },
              },
              {
                text: t('settings.deleteAccount'),
                role: 'destructive',
                handler: handleDeleteAccount,
              },
            ]}
            cssClass="delete-account-alert"
          />

          {deleteError && (
            <IonAlert
              isOpen={!!deleteError}
              onDidDismiss={() => setDeleteError('')}
              header={t('emptyState.errorTitle')}
              message={deleteError}
              buttons={[{ text: 'OK', role: 'cancel' }]}
              cssClass="error-alert"
            />
          )}

          <Footer />
          <div className="settings-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Settings;
