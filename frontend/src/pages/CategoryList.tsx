import React, { useState, useEffect, useCallback } from 'react';
import {
  IonPage, IonContent, IonSegment, IonSegmentButton, IonLabel,
  IonRefresher, IonRefresherContent
} from '@ionic/react';
import { useNavigate, useParams } from 'react-router-dom';
import { categoriesApi, promptsApi } from '../api';
import { MOCK_CATEGORIES, MOCK_PROMPTS } from '../api/mockData';
import { Category, Prompt } from '../types';
import { useFavourites } from '../hooks/useFavourites';
import { useTranslation } from '../i18n/context';
import { getTranslatedCategory, getTranslatedCategoryDescription } from '../utils/category';
import PromptCard from '../components/PromptCard';
import Footer from '../components/Footer';
import './CategoryList.css';

const sortPrompts = (items: Prompt[], sortFilter: string): Prompt[] => {
  const list = [...items];
  if (sortFilter === 'popular') {
    return list.sort((a, b) => (b.copy_count || 0) - (a.copy_count || 0) || (b.favourite_count || 0) - (a.favourite_count || 0));
  }
  if (sortFilter === 'trending') {
    return list.sort((a, b) => (b.favourite_count || 0) - (a.favourite_count || 0) || (b.copy_count || 0) - (a.copy_count || 0));
  }
  // 'new' -> sort by created_at DESC or id DESC
  return list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime() || b.id - a.id);
};

const CategoryList: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toggleFavourite, isFavourited } = useFavourites();
  const { t } = useTranslation();
  const categoryId = parseInt(id || '1', 10);

  const initialCat = MOCK_CATEGORIES.find((c) => c.id === categoryId) || MOCK_CATEGORIES[0];
  const catPrompts = MOCK_PROMPTS.filter((p) => p.category_id === categoryId);
  const displayPrompts = catPrompts.length > 0 ? catPrompts : MOCK_PROMPTS;

  const [category, setCategory] = useState<Category>(initialCat);
  const [prompts, setPrompts] = useState<Prompt[]>(() => sortPrompts(displayPrompts, 'new'));
  const [filter, setFilter] = useState<string>('new');

  const loadData = useCallback(async () => {
    try {
      const [catData, promptsData] = await Promise.allSettled([
        categoriesApi.getById(categoryId),
        promptsApi.getAll({ category_id: categoryId, page: 1, perPage: 20, sort: filter }),
      ]);

      if (catData.status === 'fulfilled') setCategory(catData.value);
      if (promptsData.status === 'fulfilled' && promptsData.value.items.length > 0) {
        const publicItems = promptsData.value.items.filter((p) => !p.user_id);
        setPrompts(sortPrompts(publicItems, filter));
      } else {
        const cPrompts = MOCK_PROMPTS.filter((p) => p.category_id === categoryId);
        const base = cPrompts.length > 0 ? cPrompts : MOCK_PROMPTS;
        setPrompts(sortPrompts(base, filter));
      }
    } catch {
      const cPrompts = MOCK_PROMPTS.filter((p) => p.category_id === categoryId);
      const base = cPrompts.length > 0 ? cPrompts : MOCK_PROMPTS;
      setPrompts(sortPrompts(base, filter));
    }
  }, [categoryId, filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilterChange = (newFilter: string) => {
    if (!newFilter) return;
    setFilter(newFilter);
    setPrompts((current) => sortPrompts(current, newFilter));
  };

  const handleRefresh = async (e: CustomEvent) => {
    await loadData();
    (e.target as HTMLIonRefresherElement).complete();
  };

  return (
    <IonPage>
      <IonContent className="category-list-content" fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="category-list-container">
          <div className="category-list-header">
            <button className="category-list-back" onClick={() => navigate(-1)} aria-label={t('common.back')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <div className="category-list-header-text">
              <h1 className="category-list-title">{getTranslatedCategory(category.slug || category.name, t)}</h1>
              {category.description && (
                <p className="category-list-description">{getTranslatedCategoryDescription(category.description, category.slug || category.name, t)}</p>
              )}
              {category.prompt_count !== undefined && (
                <span className="category-list-count">{category.prompt_count.toLocaleString()} {t('common.prompts')}</span>
              )}
            </div>
          </div>

          <IonSegment value={filter} onIonChange={(e) => handleFilterChange(e.detail.value as string)} className="category-filter">
            <IonSegmentButton value="new">
              <IonLabel>{t('categoryList.new')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="popular">
              <IonLabel>{t('categoryList.popular')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="trending">
              <IonLabel>{t('categoryList.trending')}</IonLabel>
            </IonSegmentButton>
          </IonSegment>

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

          <Footer />
          <div className="category-list-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default CategoryList;