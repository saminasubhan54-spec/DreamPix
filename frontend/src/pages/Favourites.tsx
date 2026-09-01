import React, { useState, useEffect, useCallback } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { useFavourites } from '../hooks/useFavourites';
import { promptsApi } from '../api';
import { MOCK_PROMPTS } from '../api/mockData';
import { Prompt } from '../types';
import { useTranslation } from '../i18n/context';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import Footer from '../components/Footer';
import './Favourites.css';

const Favourites: React.FC = () => {
  const navigate = useNavigate();
  const { favourites, toggleFavourite, isFavourited } = useFavourites();
  const { t } = useTranslation();

  const getInitialPrompts = (): Prompt[] => {
    if (favourites.length > 0) {
      return MOCK_PROMPTS.filter((p) => favourites.includes(p.id));
    }
    return MOCK_PROMPTS.slice(0, 3);
  };

  const [prompts, setPrompts] = useState<Prompt[]>(getInitialPrompts);

  const loadFavourites = useCallback(async () => {
    if (favourites.length === 0) return;
    try {
      const results = await Promise.allSettled(
        favourites.map((id) => promptsApi.getById(id))
      );
      const loaded = results
        .filter((r) => r.status === 'fulfilled')
        .map((r) => (r as PromiseFulfilledResult<Prompt>).value);
      if (loaded.length > 0) setPrompts(loaded);
    } catch {
      // silent
    }
  }, [favourites]);

  useEffect(() => {
    loadFavourites();
  }, [loadFavourites]);

  const displayCount = favourites.length > 0 ? favourites.length : prompts.length;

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

          {prompts.length > 0 ? (
            <div className="prompt-grid">
              {prompts.map((prompt) => (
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