import React, { useState, useEffect, useCallback } from 'react';
import { IonPage, IonContent, IonRefresher, IonRefresherContent } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { categoriesApi } from '../api';
import { MOCK_CATEGORIES } from '../api/mockData';
import { Category } from '../types';
import { useTranslation } from '../i18n/context';
import CategoryCard from '../components/CategoryCard';
import Footer from '../components/Footer';
import './Categories.css';

const Categories: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);

  const loadCategories = useCallback(async () => {
    try {
      const data = await categoriesApi.getAll(1, 50);
      if (data && data.items && data.items.length > 0) {
        setCategories(data.items);
      }
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleRefresh = async (e: CustomEvent) => {
    await loadCategories();
    (e.target as HTMLIonRefresherElement).complete();
  };

  const handleCategoryClick = (id: number) => {
    if (id) navigate(`/category/${id}`);
  };

  return (
    <IonPage>
      <IonContent className="categories-content">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="categories-container">
          <div className="categories-header">
            <h1 className="categories-title">{t('categories.title')}</h1>
            <p className="categories-subtitle">{t('categories.subtitle')}</p>
          </div>

          <div className="categories-grid">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onClick={() => handleCategoryClick(category.id)}
              />
            ))}
          </div>

          <Footer />
          <div className="categories-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Categories;