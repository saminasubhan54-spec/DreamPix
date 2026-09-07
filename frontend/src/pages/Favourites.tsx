import React, { useState, useEffect, useCallback } from 'react';
import { IonPage, IonContent, IonSpinner } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { useFavourites } from '../hooks/useFavourites';
import { promptsApi } from '../api';
import { Prompt } from '../types';
import { useTranslation } from '../i18n/context';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import Footer from '../components/Footer';
import './Favourites.css';

const Favourites: React.FC = () => {
  const navigate = useNavigate();
  const { favourites, toggleFavourite, isFavourited, removeFavourites } = useFavourites();
  const { t } = useTranslation();

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState<boolean>(() => favourites.length > 0);

  const loadFavourites = useCallback(async () => {
    if (favourites.length === 0) {
      setPrompts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const results = await Promise.allSettled(
        favourites.map((id) => promptsApi.getById(id))
      );

      const loaded: Prompt[] = [];
      const staleIds: number[] = [];

      results.forEach((res, index) => {
        const id = favourites[index];
        if (res.status === 'fulfilled' && res.value && typeof res.value === 'object' && res.value.id) {
          loaded.push(res.value);
        } else if (res.status === 'rejected') {
          if (res.reason?.status === 404) {
            staleIds.push(id);
          }
        }
      });

      if (staleIds.length > 0) {
        await removeFavourites(staleIds);
      }

      setPrompts(loaded);
    } catch {
      setPrompts([]);
    } finally {
      setLoading(false);
    }
  }, [favourites, removeFavourites]);

  useEffect(() => {
    loadFavourites();
  }, [loadFavourites]);

  const displayCount = loading ? favourites.length : prompts.length;

  return (
    <IonPage>
      <IonContent className="favourites-content" fullscreen>
        <div className="favourites-container">
          <div className="favourites-header">
            <h1 className="favourites-title">{t('favourites.title')}</h1>
            <p className="favourites-subtitle">
              {t(displayCount === 1 ? 'favourites.count' : 'favourites.countPlural', { count: displayCount })}
            </p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <IonSpinner name="crescent" color="primary" />
            </div>
          ) : prompts.length > 0 ? (
            <div className="prompt-grid">
              {prompts
                .filter((prompt): prompt is Prompt => Boolean(prompt && prompt.id))
                .map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    isFavourited={isFavourited(prompt.id)}
                    onToggleFavourite={toggleFavourite}
                    onClick={() => navigate(`/prompt/${prompt.id}`)}
                  />
                ))}
            </div>
          ) : (
            <EmptyState
              type="no-favourites"
              actionLabel={t('favourites.explorePrompts')}
              onAction={() => navigate('/home')}
            />
          )}

          <Footer />
          <div className="favourites-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Favourites;