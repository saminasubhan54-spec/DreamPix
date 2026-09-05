import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  IonPage, IonContent, IonIcon, IonSpinner
} from '@ionic/react';
import {
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  alertCircleOutline
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/context';
import Footer from '../components/Footer';
import './Auth.css';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { login, error, clearError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!email.trim() || !password.trim()) {
      setLocalError(t('auth.fillEmailPassword'));
      return;
    }

    setSubmitting(true);
    const success = await login(email.trim(), password.trim());
    setSubmitting(false);

    if (success) {
      navigate('/profile');
    }
  };

  return (
    <IonPage>
      <IonContent className="auth-content" fullscreen>
        <div className="auth-page-wrapper">
          <div className="auth-container">
          <div className="auth-hero">
            <div className="auth-brand-logo">
              <div className="auth-logo-glow" />
              <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="auth-logo-svg">
                <rect width="60" height="60" rx="16" fill="url(#login-brand-grad)" />
                <path d="M18 20h24v4H18zM18 28h18v4H18zM18 36h22v4H18z" fill="white" opacity="0.95" />
                <circle cx="42" cy="38" r="8" fill="white" opacity="0.25" />
                <path d="M40 38l2 2 4-4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
                <defs>
                  <linearGradient id="login-brand-grad" x1="0" y1="0" x2="60" y2="60" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6366f1" />
                    <stop offset="1" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h1 className="auth-hero-title">{t('auth.welcomeBack')}</h1>
            <p className="auth-hero-subtitle">{t('auth.welcomeBackSubtitle')}</p>
          </div>

          <div className="auth-card">
            {(localError || error) && (
              <div className="auth-error-banner">
                <IonIcon icon={alertCircleOutline} />
                <span>{localError || error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="auth-field-group">
                <label className="auth-field-label">{t('auth.email')} *</label>
                <div
                  className="auth-input-wrapper"
                  onClick={() => emailInputRef.current?.focus()}
                >
                  <IonIcon icon={mailOutline} className="auth-input-icon" />
                  <input
                    ref={emailInputRef}
                    type="email"
                    className="auth-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('auth.emailPlaceholder')}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="auth-field-group">
                <label className="auth-field-label">{t('auth.password')} *</label>
                <div
                  className="auth-input-wrapper"
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest('.auth-input-toggle')) return;
                    passwordInputRef.current?.focus();
                  }}
                >
                  <IonIcon icon={lockClosedOutline} className="auth-input-icon" />
                  <input
                    ref={passwordInputRef}
                    type={showPassword ? 'text' : 'password'}
                    className="auth-input auth-input-has-toggle"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.passwordPlaceholder')}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="auth-input-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <IonIcon icon={showPassword ? eyeOffOutline : eyeOutline} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={submitting}
              >
                {submitting ? <IonSpinner name="crescent" color="light" /> : t('auth.loginBtn')}
              </button>
            </form>

            <div className="auth-footer-link">
              {t('auth.dontHaveAccount')}
              <Link to="/register">{t('auth.registerBtn')}</Link>
            </div>
          </div>

          <Footer />
        </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
