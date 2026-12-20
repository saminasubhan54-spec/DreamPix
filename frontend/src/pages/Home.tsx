import React from 'react';
import {
  IonPage,
  IonContent,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import PrompteoHomeFeed, { PrompteoPrompt } from '../components/PrompteoHomeFeed';
import { useFavourites } from '../hooks/useFavourites';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { favourites, toggleFavourite } = useFavourites();

  const handleRefresh = (e: CustomEvent) => {
    // Artificial small delay for refresher UI completion
    setTimeout(() => {
      (e.target as HTMLIonRefresherElement).complete();
    }, 400);
  };

  const handlePromptClick = (_prompt: PrompteoPrompt) => {
    // Interactive detail modal is presented directly inside PrompteoHomeFeed
  };

  const handleSearchSubmit = (query: string) => {
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <IonPage className="prompteo-home-page">
      <IonContent fullscreen className="prompteo-home-content">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <PrompteoHomeFeed
          onPromptClick={handlePromptClick}
          onFavoritesClick={() => navigate('/favourites')}
          onProfileClick={() => navigate('/profile')}
          onStudioClick={() => navigate('/studio')}
          onSearchSubmit={handleSearchSubmit}
          savedPromptIds={favourites}
          onToggleSave={toggleFavourite}
        />
      </IonContent>
    </IonPage>
  );
};

export default Home;