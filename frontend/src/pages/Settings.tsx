import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IonPage, IonContent, IonList, IonItem, IonLabel, IonIcon,
  IonNote, IonToggle, IonButtons, IonHeader, IonToolbar,
  IonAlert
} from '@ionic/react';
import {
  arrowBackOutline, personOutline, trashOutline, colorPaletteOutline,
  notificationsOutline, languageOutline, informationCircleOutline,
  shieldCheckmarkOutline, documentTextOutline, chevronForwardOutline,
  closeOutline, checkmarkCircle
} from 'ionicons/icons';
import { appStorage } from '../utils/storage';
import { deleteAccountApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useTranslation, LANGUAGES, Language } from '../i18n/context';
import { ChatGptIcon, GeminiIcon, ClaudeIcon, GrokIcon } from '../components/PrompteoPromptDetail';
import Footer from '../components/Footer';
import './Settings.css';

export interface AiToolOption {
  id: 'chatgpt' | 'gemini' | 'claude' | 'grok';
  name: string;
  provider: string;
  description: string;
  accentColor: string;
  icon: React.FC<{ size?: number; className?: string }>;
}

export const AI_TOOLS: AiToolOption[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    provider: 'OpenAI',
    description: 'Advanced conversational reasoning & creativity',
    accentColor: '#10B981',
    icon: ChatGptIcon,
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    provider: 'Google DeepMind',
    description: 'Multimodal intelligence & web citations',
    accentColor: '#60A5FA',
    icon: GeminiIcon,
  },
  {
    id: 'claude',
    name: 'Claude',
    provider: 'Anthropic',
    description: 'Nuanced writing, long-form depth & coding',
    accentColor: '#FB923C',
    icon: ClaudeIcon,
  },
  {
    id: 'grok',
    name: 'Grok',
    provider: 'xAI',
    description: 'Real-time knowledge & direct personality',
    accentColor: '#F8FAFC',
    icon: GrokIcon,
  },
];

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useTranslation();
  const { logout } = useAuth();
  
  const [selectedTool, setSelectedTool] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('prompteo_default_ai') || localStorage.getItem('prompteo_selected_tool');
      if (saved && ['chatgpt', 'gemini', 'claude', 'grok'].includes(saved)) {
        return saved;
      }
    } catch {}
    return 'chatgpt';
  });

  const [notifications, setNotifications] = useState<boolean>(() => {
    try {
      return localStorage.getItem('prompteo_notifications') === 'true';
    } catch {
      return false;
    }
  });

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showAiToolModal, setShowAiToolModal] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    appStorage.getSelectedTool().then((tool) => {
      if (tool && ['chatgpt', 'gemini', 'claude', 'grok'].includes(tool)) {
        setSelectedTool(tool);
      }
    });
  }, []);

  const handleToolSelect = async (toolId: string) => {
    setSelectedTool(toolId);
    try {
      localStorage.setItem('prompteo_default_ai', toolId);
      localStorage.setItem('prompteo_selected_tool', toolId);
    } catch {}
    await appStorage.setSelectedTool(toolId);
    setShowAiToolModal(false);
  };

  const handleLanguageSelect = async (val: Language) => {
    try {
      localStorage.setItem('prompteo_lang', val);
      localStorage.setItem('prompteo_language', val);
    } catch {}
    await setLanguage(val);
    setShowLanguageModal(false);
  };

  const handleNotificationToggle = (checked: boolean) => {
    setNotifications(checked);
    try {
      localStorage.setItem('prompteo_notifications', String(checked));
    } catch {}
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      const response = await deleteAccountApi();
      if (!response.success) {
        throw new Error(response.message || 'Unable to delete your account');
      }
      logout();
      await appStorage.clearAll();
      navigate('/home');
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to delete your account');
    } finally {
      setDeleteLoading(false);
    }
  };

  const activeLanguageObj = useMemo(() => {
    return LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  }, [language]);

  const activeToolObj = useMemo(() => {
    return AI_TOOLS.find((t) => t.id === selectedTool) || AI_TOOLS[0];
  }, [selectedTool]);

  return (
    <IonPage>
      <IonHeader className="settings-header">
        <IonToolbar className="settings-toolbar">
          <IonButtons slot="start">
            <button
              type="button"
              className="detail-back-btn"
              onClick={() => navigate('/profile')}
              aria-label="Go back"
              style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '8px' }}
            >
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
              <IonItem button detail={false} className="settings-item" onClick={() => navigate('/edit-profile')}>
                <IonIcon icon={personOutline} slot="start" />
                <IonLabel>{t('settings.editProfile')}</IonLabel>
                <IonIcon icon={chevronForwardOutline} slot="end" className="settings-chevron" />
              </IonItem>
              <IonItem button detail={false} className="settings-item" onClick={() => setShowDeleteAlert(true)}>
                <IonIcon icon={trashOutline} slot="start" color="danger" />
                <IonLabel color="danger">{t('settings.deleteAccount')}</IonLabel>
                <IonIcon icon={chevronForwardOutline} slot="end" className="settings-chevron-danger" />
              </IonItem>
            </IonList>
          </div>

          <div className="settings-section">
            <h3 className="settings-section-title">{t('settings.preferences')}</h3>
            <IonList className="settings-list">
              {/* Language Selector */}
              <IonItem
                button
                detail={false}
                className="settings-item settings-item--clickable"
                onClick={() => setShowLanguageModal(true)}
              >
                <IonIcon icon={languageOutline} slot="start" />
                <IonLabel className="settings-item-label-group">
                  <div className="settings-item-main-title">{t('settings.language')}</div>
                  <div className="settings-item-subtitle">
                    {activeLanguageObj.nativeName} ({activeLanguageObj.name})
                  </div>
                </IonLabel>
                <div slot="end" className="settings-end-slot">
                  <span className="settings-value-preview">{activeLanguageObj.nativeName}</span>
                  <IonIcon icon={chevronForwardOutline} className="settings-chevron" />
                </div>
              </IonItem>

              {/* Default AI Tool Selector */}
              <IonItem
                button
                detail={false}
                className="settings-item settings-item--clickable"
                onClick={() => setShowAiToolModal(true)}
              >
                <IonIcon icon={colorPaletteOutline} slot="start" />
                <IonLabel className="settings-item-label-group">
                  <div className="settings-item-main-title">{t('settings.defaultAiTool')}</div>
                  <div className="settings-item-subtitle">{activeToolObj.name}</div>
                </IonLabel>
                <div slot="end" className="settings-end-slot">
                  <span className="settings-value-preview">{activeToolObj.name}</span>
                  <IonIcon icon={chevronForwardOutline} className="settings-chevron" />
                </div>
              </IonItem>

              {/* Notifications Toggle */}
              <IonItem className="settings-item">
                <IonIcon icon={notificationsOutline} slot="start" />
                <IonLabel className="settings-item-label-group">
                  <div className="settings-item-main-title">{t('settings.notifications')}</div>
                  <div className="settings-item-subtitle">
                    {notifications ? 'Push alerts enabled' : 'Push alerts disabled'}
                  </div>
                </IonLabel>
                <IonToggle
                  slot="end"
                  checked={notifications}
                  onIonChange={(e) => handleNotificationToggle(e.detail.checked)}
                />
              </IonItem>
            </IonList>
          </div>

          <div className="settings-section">
            <h3 className="settings-section-title">{t('settings.app')}</h3>
            <IonList className="settings-list">
              <IonItem button detail={false} className="settings-item" onClick={() => navigate('/about')}>
                <IonIcon icon={informationCircleOutline} slot="start" />
                <IonLabel>{t('settings.aboutPrompteo')}</IonLabel>
                <IonNote slot="end">v1.0.0</IonNote>
                <IonIcon icon={chevronForwardOutline} slot="end" className="settings-chevron" />
              </IonItem>
              <IonItem button detail={false} className="settings-item" onClick={() => navigate('/privacy')}>
                <IonIcon icon={shieldCheckmarkOutline} slot="start" />
                <IonLabel>{t('settings.privacyPolicy')}</IonLabel>
                <IonIcon icon={chevronForwardOutline} slot="end" className="settings-chevron" />
              </IonItem>
              <IonItem button detail={false} className="settings-item" onClick={() => navigate('/terms')}>
                <IonIcon icon={documentTextOutline} slot="start" />
                <IonLabel>{t('settings.termsOfService')}</IonLabel>
                <IonIcon icon={chevronForwardOutline} slot="end" className="settings-chevron" />
              </IonItem>
            </IonList>
          </div>

          {/* Language Selection Bottom Sheet / Modal */}
          {showLanguageModal && (
            <div
              className="settings-modal-overlay"
              onClick={() => setShowLanguageModal(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Select Language"
            >
              <div
                className="settings-modal-sheet"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="settings-sheet-handle" />
                <div className="settings-sheet-header">
                  <div>
                    <h3 className="settings-sheet-title">{t('settings.language')}</h3>
                    <p className="settings-sheet-subtitle">Select your preferred language</p>
                  </div>
                  <button
                    type="button"
                    className="settings-sheet-close-btn"
                    onClick={() => setShowLanguageModal(false)}
                    aria-label="Close"
                  >
                    <IonIcon icon={closeOutline} />
                  </button>
                </div>

                <div className="settings-options-list">
                  {LANGUAGES.map((lang) => {
                    const isSelected = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        className={`settings-option-item ${isSelected ? 'active' : ''}`}
                        onClick={() => handleLanguageSelect(lang.code)}
                      >
                        <div className="settings-lang-badge">
                          {lang.code.toUpperCase()}
                        </div>
                        <div className="settings-option-text">
                          <span className="settings-option-title">{lang.nativeName}</span>
                          <span className="settings-option-subtitle">{lang.name}</span>
                        </div>
                        {isSelected && (
                          <IonIcon icon={checkmarkCircle} className="settings-option-check" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Default AI Tool Selection Modal / Bottom Sheet */}
          {showAiToolModal && (
            <div
              className="settings-modal-overlay"
              onClick={() => setShowAiToolModal(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Select Default AI Tool"
            >
              <div
                className="settings-modal-sheet"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="settings-sheet-handle" />
                <div className="settings-sheet-header">
                  <div>
                    <h3 className="settings-sheet-title">{t('settings.defaultAiTool')}</h3>
                    <p className="settings-sheet-subtitle">Select default model to prioritize when launching</p>
                  </div>
                  <button
                    type="button"
                    className="settings-sheet-close-btn"
                    onClick={() => setShowAiToolModal(false)}
                    aria-label="Close"
                  >
                    <IonIcon icon={closeOutline} />
                  </button>
                </div>

                <div className="settings-options-list">
                  {AI_TOOLS.map((tool) => {
                    const isSelected = selectedTool === tool.id;
                    const ToolIcon = tool.icon;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        className={`settings-option-item settings-option-item--ai ${isSelected ? 'active' : ''}`}
                        onClick={() => handleToolSelect(tool.id)}
                      >
                        <div
                          className="settings-ai-icon-wrap"
                          style={{ color: tool.accentColor, background: `${tool.accentColor}1A` }}
                        >
                          <ToolIcon size={22} />
                        </div>
                        <div className="settings-option-text">
                          <div className="settings-option-title-row">
                            <span className="settings-option-title">{tool.name}</span>
                            <span className="settings-provider-tag">{tool.provider}</span>
                          </div>
                          <span className="settings-option-subtitle">{tool.description}</span>
                        </div>
                        {isSelected && (
                          <IonIcon icon={checkmarkCircle} className="settings-option-check" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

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
