import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IonPage, IonContent, IonHeader, IonToolbar, IonButtons,
  IonLabel, IonInput, IonButton, IonIcon,
  IonItem, IonList, IonSpinner
} from '@ionic/react';
import { arrowBackOutline, cameraOutline } from 'ionicons/icons';
import { useTranslation } from '../i18n/context';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import './EditProfile.css';

const EditProfile: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, updateProfile, error: authError } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('P');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (user) {
      setUsername(user.name || user.username || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      setAvatar(user.name ? user.name.charAt(0).toUpperCase() : 'P');
    } else {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleSave = async () => {
    setMessage(null);
    if (!username.trim()) {
      setMessage({ text: t('editProfile.usernameRequired'), type: 'error' });
      return;
    }

    setLoading(true);
    const success = await updateProfile({
      name: username.trim(),
      email: email.trim(),
      bio: bio.trim(),
    });
    setLoading(false);

    if (success) {
      setMessage({ text: t('editProfile.profileUpdated'), type: 'success' });
      setTimeout(() => {
        navigate('/profile');
      }, 1000);
    } else {
      setMessage({ text: authError || t('editProfile.updateFailed'), type: 'error' });
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const initial = username ? username.charAt(0).toUpperCase() : 'P';
    setAvatar(initial);
    setMessage({ text: t('editProfile.avatarUpdated'), type: 'success' });
  };

  return (
    <IonPage>
      <IonHeader className="edit-profile-header">
        <IonToolbar className="edit-profile-toolbar">
          <IonButtons slot="start">
            <button type="button" className="detail-back-btn" onClick={() => navigate('/profile')} aria-label={t('common.back')} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '8px' }}>
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonLabel className="edit-profile-title">{t('settings.editProfile')}</IonLabel>
        </IonToolbar>
      </IonHeader>

      <IonContent className="edit-profile-content">
        <div className="edit-profile-container">
          <div className="avatar-section">
            <div className="avatar-wrapper">
              <div className="profile-avatar">
                <span className="avatar-text">{avatar}</span>
              </div>
              <label htmlFor="avatar-input" className="avatar-upload-button" aria-label={t('editProfile.uploadAvatar')} title={t('editProfile.uploadAvatar')}>
                <IonIcon icon={cameraOutline} />
              </label>
              <input
                id="avatar-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleAvatarUpload}
              />
            </div>
          </div>

          {message && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          <IonList className="edit-profile-list">
            <IonItem>
              <IonLabel position="stacked">{t('editProfile.username')}</IonLabel>
              <IonInput
                type="text"
                value={username}
                onIonChange={(e) => setUsername(e.detail.value || '')}
                placeholder={t('editProfile.usernamePlaceholder')}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">{t('auth.email')}</IonLabel>
              <IonInput
                type="email"
                value={email}
                onIonChange={(e) => setEmail(e.detail.value || '')}
                placeholder={t('auth.emailPlaceholder')}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">{t('editProfile.bio')}</IonLabel>
              <IonInput
                type="text"
                value={bio}
                onIonChange={(e) => setBio(e.detail.value || '')}
                placeholder={t('auth.bioPlaceholder')}
              />
            </IonItem>
          </IonList>

          <div className="button-group">
            <IonButton expand="block" fill="solid" onClick={handleSave} disabled={loading} className="save-button">
              {loading ? <IonSpinner name="crescent" /> : t('common.save')}
            </IonButton>
            <IonButton expand="block" fill="outline" onClick={() => navigate('/profile')}>
              {t('common.cancel')}
            </IonButton>
          </div>
        </div>

        <Footer />
        <div className="edit-profile-bottom-spacer" />
      </IonContent>
    </IonPage>
  );
};

export default EditProfile;
