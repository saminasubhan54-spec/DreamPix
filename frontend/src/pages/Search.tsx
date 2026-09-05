import React, { useState, useEffect, useCallback } from 'react';
import {
  IonPage, IonContent, IonSearchbar, IonList, IonItem, IonLabel,
  IonIcon, IonBackButton, IonButtons, IonHeader, IonToolbar, IonTitle,
  IonSpinner
} from '@ionic/react';
import { timeOutline, arrowBackOutline } from 'ionicons/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { promptsApi } from '../api';
import { Prompt } from '../types';
import { appStorage } from '../utils/storage';
import { useTranslation } from '../i18n/context';
import { getTranslatedCategory } from '../utils/category';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import Footer from '../components/Footer';
import './Search.css';

const Search: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Prompt[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);

    try {
      const data = await promptsApi.search(searchQuery.trim());
      if (data && data.items && data.items.length > 0) {
        setResults(data.items);
      } else {
        setResults([]);
      }
      setSearched(true);
      await appStorage.addRecentSearch(searchQuery.trim());
      const updated = await appStorage.getRecentSearches();
      setRecentSearches(updated);
    } catch {
      setResults([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    appStorage.getRecentSearches().then(setRecentSearches);
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q) {
      setQuery(q);
      performSearch(q);
    }
  }, [location.search, performSearch]);

  const handleSearch = () => {
    performSearch(query);
  };

  const handleRecentSearch = (term: string) => {
    setQuery(term);
    performSearch(term);
  };

  const clearRecentSearches = async () => {
    await appStorage.clearRecentSearches();
    setRecentSearches([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <button type="button" className="detail-back-btn" onClick={() => navigate('/home')} aria-label={t('common.back')} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '8px' }}>
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonTitle style={{ fontSize: '17px', fontWeight: 600, color: '#ffffff' }}>
            {t('common.search') || 'Search'}
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="search-content" fullscreen>
        <div className="search-container">
          <div className="search-bar-wrapper">
            <IonSearchbar
              value={query}
              onIonInput={(e) => setQuery(e.detail.value || '')}
              onKeyDown={handleKeyDown}
              placeholder={t('search.placeholder')}
              className="search-searchbar"
              debounce={100}
              showCancelButton="never"
            />
          </div>

          {!searched && recentSearches.length > 0 && (
            <div className="search-recent">
              <div className="search-recent-header">
                <h3>{t('search.recentSearches')}</h3>
                <button onClick={clearRecentSearches}>{t('search.clear')}</button>
              </div>
              <IonList className="search-recent-list">
                {recentSearches.map((term, i) => (
                  <IonItem key={i} button onClick={() => handleRecentSearch(term)} className="search-recent-item">
                    <IonIcon icon={timeOutline} slot="start" />
                    <IonLabel>{term}</IonLabel>
                  </IonItem>
                ))}
              </IonList>
            </div>
          )}

          {!searched && recentSearches.length === 0 && (
            <div className="search-suggestions">
              <h3>{t('search.popularSearches')}</h3>
              <div className="suggestion-chips">
                {['realistic-portraits', 'cinematic-photography', 'fashion-editorial', 'anime-cartoon', 'travel-outdoor', 'product-photography', 'couple-romantic', 'professional-headshots'].map((slug) => {
                  const label = getTranslatedCategory(slug, t);
                  return (
                    <button key={slug} className="suggestion-chip" onClick={() => handleRecentSearch(label)}>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <IonSpinner name="crescent" color="primary" />
            </div>
          ) : searched && results.length > 0 ? (
            <div className="search-results">
              <p className="search-results-count">
                {t(results.length === 1 ? 'search.resultCount' : 'search.resultCountPlural', { count: results.length })}
              </p>
              <div className="prompt-grid">
                {results.map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    onClick={() => navigate(`/prompt/${prompt.id}`)}
                  />
                ))}
              </div>
            </div>
          ) : searched ? (
            <EmptyState
              type="no-results"
              title={t('search.noResults')}
              message={t('search.noResultsMessage', { query })}
            />
          ) : null}

          <Footer />
          <div className="search-bottom-spacer" />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Search;