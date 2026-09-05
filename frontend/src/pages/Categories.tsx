import React, { useState, useEffect, useCallback } from 'react';
import { IonPage, IonContent, IonRefresher, IonRefresherContent, IonSpinner } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { categoriesApi } from '../api';
import { Category } from '../types';
import { useTranslation } from '../i18n/context';
import CategoryCard from '../components/CategoryCard';
import EmptyState from '../components/EmptyState';
import Footer from '../components/Footer';
import './Categories.css';

const Categories: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await categoriesApi.getAll(1, 50);
      if (data && data.items && data.items.length > 0) {
        setCategories(data.items);
      } else {
        setCategories([]);
      }
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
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

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <IonSpinner name="crescent" color="primary" />
            </div>
          ) : categories.length > 0 ? (
            <div className="categories-grid">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onClick={() => handleCategoryClick(category.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              type="no-data"
              actionLabel={t('common.seeAll')}
              onAction={() => navigate('/home')}
            />
          )}

          <Footer />
          <div className="categories-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Categories;