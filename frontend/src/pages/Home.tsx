import React, { useState, useEffect, useCallback } from 'react';
import {
  IonPage, IonContent, IonRefresher, IonRefresherContent,
  IonIcon
} from '@ionic/react';
import { search, personOutline, arrowForward } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { promptsApi, categoriesApi } from '../api';
import { MOCK_PROMPTS, MOCK_CATEGORIES } from '../api/mockData';
import { Prompt, Category } from '../types';
import { useFavourites } from '../hooks/useFavourites';
import { useTranslation } from '../i18n/context';
import PromptCard from '../components/PromptCard';
import CategoryCard from '../components/CategoryCard';
import SectionHeader from '../components/SectionHeader';
import Footer from '../components/Footer';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { toggleFavourite, isFavourited } = useFavourites();
  const { t } = useTranslation();
  const [trending, setTrending] = useState<Prompt[]>(MOCK_PROMPTS);
  const [featured, setFeatured] = useState<Prompt[]>(MOCK_PROMPTS.slice(0, 6));
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [newPrompts, setNewPrompts] = useState<Prompt[]>(MOCK_PROMPTS.slice(0, 8));

  const loadData = useCallback(async () => {
    try {
      const [trendingData, promptsData, categoriesData] = await Promise.allSettled([
        promptsApi.getTrending(),
        promptsApi.getAll({ page: 1, perPage: 10 }),
        categoriesApi.getAll(1, 20),
      ]);

      if (trendingData.status === 'fulfilled' && trendingData.value.length > 0) {
        const publicTrending = trendingData.value.filter((p) => !p.user_id);
        setTrending(publicTrending);
      }
      if (promptsData.status === 'fulfilled' && promptsData.value.items.length > 0) {
        const publicPrompts = promptsData.value.items.filter((p) => !p.user_id);
        setFeatured(publicPrompts.slice(0, 6));
        setNewPrompts(publicPrompts.slice(0, 8));
      }
      if (categoriesData.status === 'fulfilled' && categoriesData.value.items.length > 0) {
        setCategories(categoriesData.value.items);
      }
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async (e: CustomEvent) => {
    await loadData();
    (e.target as HTMLIonRefresherElement).complete();
  };

  const handlePromptClick = (id: number) => {
    if (id) navigate(`/prompt/${id}`);
  };

  const handleCategoryClick = (id: number) => {
    if (id) navigate(`/category/${id}`);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('home.greetingMorning');
    if (hour < 17) return t('home.greetingAfternoon');
    return t('home.greetingEvening');
  };

  return (
    <IonPage>
      <IonContent className="home-content" fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="home-container">
          {/* Header */}
          <div className="home-header">
            <div className="home-header-left">
              <p className="home-greeting">{getGreeting()} ✨</p>
              <h1 className="home-title">{t('home.title')}</h1>
            </div>
            <div className="home-header-right">
              <button className="home-icon-btn" onClick={() => navigate('/search')} aria-label={t('home.searchPlaceholder')}>
                <IonIcon icon={search} />
              </button>
              <button className="home-icon-btn" onClick={() => navigate('/profile')} aria-label={t('nav.profile')}>
                <IonIcon icon={personOutline} />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="home-search-wrapper">
            <button className="home-search" onClick={() => navigate('/search')} aria-label={t('home.searchPlaceholder')}>
              <IonIcon icon={search} className="home-search-icon" />
              <span className="home-search-placeholder">{t('home.searchPlaceholder')}</span>
              <IonIcon icon={arrowForward} className="home-search-arrow" />
            </button>
          </div>

          {/* Trending This Week */}
          <div className="home-section">
            <SectionHeader
              title={t('home.trendingThisWeek')}
              subtitle={t('home.hotPromptsSubtitle')}
              actionLabel={t('common.seeAll')}
              onAction={() => navigate('/trending')}
            />
            <div className="trending-scroll">
              <div className="trending-scroll-inner">
                {trending.map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    isFavourited={isFavourited(prompt.id)}
                    onToggleFavourite={toggleFavourite}
                    onClick={() => handlePromptClick(prompt.id)}
                    variant="trending"
                    showTrendingBadge
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Featured Prompts */}
          <div className="home-section">
            <SectionHeader title={t('home.featuredPrompts')} subtitle={t('home.featuredSubtitle')} />
            <div className="prompt-grid">
              {featured.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  isFavourited={isFavourited(prompt.id)}
                  onToggleFavourite={toggleFavourite}
                  onClick={() => handlePromptClick(prompt.id)}
                />
              ))}
            </div>
          </div>

          {/* Popular Categories */}
          <div className="home-section">
            <SectionHeader
              title={t('home.categories')}
              actionLabel={t('common.seeAll')}
              onAction={() => navigate('/categories')}
            />
            <div className="home-categories-grid">
              {categories.slice(0, 3).map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onClick={() => handleCategoryClick(category.id)}
                  variant="grid"
                />
              ))}
            </div>
          </div>

          {/* New Prompts */}
          <div className="home-section">
            <SectionHeader
              title={t('home.newPrompts')}
              subtitle={t('home.newPromptsSubtitle')}
              actionLabel={t('common.seeAll')}
              onAction={() => navigate('/categories')}
            />
            <div className="prompt-grid">
              {newPrompts.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  isFavourited={isFavourited(prompt.id)}
                  onToggleFavourite={toggleFavourite}
                  onClick={() => handlePromptClick(prompt.id)}
                />
              ))}
            </div>
          </div>

          <Footer />
          <div className="home-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;