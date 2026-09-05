import React, { useState, useEffect, useCallback } from 'react';
import {
  IonPage, IonContent, IonRefresher, IonRefresherContent,
  IonIcon, IonSpinner
} from '@ionic/react';
import { search, personOutline, arrowForward } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { promptsApi, categoriesApi } from '../api';
import { Prompt, Category } from '../types';
import { useFavourites } from '../hooks/useFavourites';
import { useTranslation } from '../i18n/context';
import PromptCard from '../components/PromptCard';
import CategoryCard from '../components/CategoryCard';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import Footer from '../components/Footer';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { toggleFavourite, isFavourited } = useFavourites();
  const { t } = useTranslation();
  const [trending, setTrending] = useState<Prompt[]>([]);
  const [featured, setFeatured] = useState<Prompt[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newPrompts, setNewPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const [trendingData, promptsData, categoriesData] = await Promise.allSettled([
        promptsApi.getTrending(),
        promptsApi.getAll({ page: 1, perPage: 10 }),
        categoriesApi.getAll(1, 20),
      ]);

      if (trendingData.status === 'fulfilled' && trendingData.value.length > 0) {
        setTrending(trendingData.value);
      } else {
        setTrending([]);
      }
      if (promptsData.status === 'fulfilled' && promptsData.value.items.length > 0) {
        setFeatured(promptsData.value.items.slice(0, 6));
        setNewPrompts(promptsData.value.items.slice(0, 8));
      } else {
        setFeatured([]);
        setNewPrompts([]);
      }
      if (categoriesData.status === 'fulfilled' && categoriesData.value.items.length > 0) {
        setCategories(categoriesData.value.items);
      } else {
        setCategories([]);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async (e: CustomEvent) => {
    await loadData(true);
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

          {/* Loading / Sections */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <IonSpinner name="crescent" color="primary" />
            </div>
          ) : (
            <>
              {/* Trending This Week */}
              {trending.length > 0 && (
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
              )}

              {/* Featured Prompts */}
              {featured.length > 0 && (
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
              )}

              {/* Popular Categories */}
              {categories.length > 0 && (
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
              )}

              {/* New Prompts */}
              {newPrompts.length > 0 && (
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
              )}

              {trending.length === 0 && featured.length === 0 && newPrompts.length === 0 && categories.length === 0 && (
                <EmptyState
                  type="no-data"
                  actionLabel={t('common.refresh') || 'Refresh'}
                  onAction={() => loadData()}
                />
              )}
            </>
          )}

          <Footer />
          <div className="home-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;