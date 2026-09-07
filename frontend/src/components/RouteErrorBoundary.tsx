import React from 'react';
import { useRouteError, useNavigate } from 'react-router-dom';
import { IonPage, IonContent, IonButton, IonIcon } from '@ionic/react';
import { alertCircleOutline, homeOutline, refreshOutline } from 'ionicons/icons';

const RouteErrorBoundary: React.FC = () => {
  const error = useRouteError() as any;
  const navigate = useNavigate();

  const errorMessage =
    error?.statusText ||
    error?.message ||
    (typeof error === 'string' ? error : 'An unexpected error occurred.');

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding" style={{ '--background': '#0b0f19' } as React.CSSProperties}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '80vh',
            textAlign: 'center',
            padding: '24px',
            color: '#f8fafc',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}
          >
            <IonIcon icon={alertCircleOutline} style={{ fontSize: '32px', color: '#ef4444' }} />
          </div>

          <h2 style={{ fontSize: '20px', fontWeight: 600, margin: '0 0 8px', color: '#f1f5f9' }}>
            Something went wrong
          </h2>
          <p
            style={{
              fontSize: '14px',
              color: '#94a3b8',
              maxWidth: '420px',
              margin: '0 0 28px',
              lineHeight: 1.5,
            }}
          >
            {errorMessage}
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <IonButton
              fill="solid"
              color="primary"
              onClick={() => navigate('/home', { replace: true })}
              style={{
                '--border-radius': '10px',
                fontWeight: 500,
              } as React.CSSProperties}
            >
              <IonIcon slot="start" icon={homeOutline} />
              Return Home
            </IonButton>

            <IonButton
              fill="outline"
              color="medium"
              onClick={() => window.location.reload()}
              style={{
                '--border-radius': '10px',
                fontWeight: 500,
              } as React.CSSProperties}
            >
              <IonIcon slot="start" icon={refreshOutline} />
              Reload App
            </IonButton>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default RouteErrorBoundary;
