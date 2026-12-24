import React, { useState } from 'react';
import { IonButton, IonContent, IonIcon, IonInput, IonPage, IonSpinner } from '@ionic/react';
import { arrowBackOutline, trashOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { deleteAccountApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { appStorage } from '../utils/storage';

const DeleteAccount: React.FC = () => {
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);

  const handleDelete = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (confirmation.trim() !== 'DELETE') {
      setError('Type DELETE to confirm account removal.');
      return;
    }

    setBusy(true);
    try {
      if (!user) {
        const authenticated = await login(email.trim(), password);
        if (!authenticated) {
          setError('Sign-in failed. Check your email and password, then try again.');
          return;
        }
      }
      const response = await deleteAccountApi();
      if (!response.success) throw new Error(response.message || 'Account deletion failed.');
      logout();
      await appStorage.clearAll();
      setComplete(true);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Account deletion failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="privacy-content" fullscreen>
        <main className="privacy-container" style={{ maxWidth: 640, margin: '0 auto' }}>
          <header className="privacy-header-bar">
            <button className="privacy-back" type="button" onClick={() => navigate(-1)} aria-label="Back">
              <IonIcon icon={arrowBackOutline} />
            </button>
            <h1 className="privacy-page-title">Delete your account</h1>
          </header>

          <section className="privacy-section">
            {complete ? (
              <div className="privacy-text" role="status">
                Your DreamPix account deletion request completed. Account data and associated content were removed from the app database.
              </div>
            ) : (
              <>
                <p className="privacy-text">
                  Deleting your account is permanent. It removes your account, submitted prompts, prompt results, saved server data, votes, reports, and associated uploaded files. Copies held by AI providers or infrastructure backups may follow their own retention schedules.
                </p>
                <form onSubmit={handleDelete} style={{ display: 'grid', gap: 14, marginTop: 16 }}>
                  {!user && <>
                    <label style={{ color: 'var(--pd-text-primary)' }}>
                      Email
                      <IonInput type="email" autocomplete="email" required value={email} onIonInput={(event) => setEmail(String(event.detail.value || ''))} />
                    </label>
                    <label style={{ color: 'var(--pd-text-primary)' }}>
                      Password
                      <IonInput type="password" autocomplete="current-password" required value={password} onIonInput={(event) => setPassword(String(event.detail.value || ''))} />
                    </label>
                  </>}
                  <label style={{ color: 'var(--pd-text-primary)' }}>
                    Type DELETE to confirm
                    <IonInput value={confirmation} onIonInput={(event) => setConfirmation(String(event.detail.value || ''))} />
                  </label>
                  {error && <p role="alert" style={{ color: '#f87171', margin: 0 }}>{error}</p>}
                  <IonButton type="submit" color="danger" expand="block" disabled={busy}>
                    {busy ? <IonSpinner name="crescent" /> : <><IonIcon icon={trashOutline} slot="start" />Delete account permanently</>}
                  </IonButton>
                </form>
              </>
            )}
            <p style={{ color: 'var(--pd-text-muted)', marginTop: 18 }}>
              Need help? <a href="mailto:technologiesapexora@gmail.com">technologiesapexora@gmail.com</a>
            </p>
            {complete && <IonButton expand="block" fill="outline" onClick={() => navigate('/login', { replace: true })}>Back to DreamPix</IonButton>}
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
};

export default DeleteAccount;
