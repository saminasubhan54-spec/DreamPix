import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { IonIcon } from '@ionic/react';
import {
  heart,
  heartOutline,
  search,
  closeCircle,
  closeOutline,
  checkmarkOutline,
  play,
  videocam,
  sparkles,
  personOutline,
  flame,
  copyOutline,
  sparklesOutline,
  eyeOutline,
  imageOutline,
  musicalNotesOutline,
  arrowForwardOutline,
} from 'ionicons/icons';
import './PrompteoHomeFeed.css';
import PrompteoPromptDetail from './PrompteoPromptDetail';
import { promptsApi, categoriesApi } from '../api';
import { Prompt, Category } from '../types';
import { getValidImageUrl } from '../utils/url';
import { getFallbackImageUrl, DEFAULT_FALLBACK_IMAGE } from '../utils/imageHelper';

// ============================================================================
// Types & Interfaces
// ============================================================================

export type PrompteoCategory = string;

export interface PrompteoPrompt {
  id: number;
  title: string;
  prompt: string;
  category: string;
  imageUrl: string;
  fallbackUrl?: string;
  isVideo?: boolean;
  videoDuration?: string;
  isTrending?: boolean;
  model: string;
  aspectRatio?: '4:5' | '9:16' | '16:9' | '1:1';
  likes: number;
  copies: number;
  tags: string[];
  negativePrompt?: string;
  // Video prompt attributes (PixPrompt & PromptPix Style)
  cameraMotion?: string;
  videoAspectRatio?: '9:16' | '16:9' | '1:1' | '4:5';
  seed?: string | number;
  fps?: string | number;
  style?: string;
}

export interface PrompteoHomeFeedProps {
  onPromptClick?: (prompt: PrompteoPrompt) => void;
  onFavoritesClick?: () => void;
  onProfileClick?: () => void;
  onStudioClick?: () => void;
  onSearchSubmit?: (query: string) => void;
  initialCategory?: string;
  savedPromptIds?: number[];
  onToggleSave?: (promptId: number) => void;
}

// ============================================================================
// Default Categories & Mock Fallbacks (for backward compatibility)
// ============================================================================

export const DEFAULT_CATEGORIES: string[] = [
  'Trending 🔥',
  'All',
  'Social Media Content',
  'Writing',
  'Coding',
  'Cinematic Photography',
  'Couple & Romantic',
  'Realistic Portraits',
  'Fashion & Editorial',
  'Product Photography',
  'Marketing',
  'Education',
  'Creative',
];

export const CATEGORIES: string[] = DEFAULT_CATEGORIES;

export const MOCK_PROMPTS: PrompteoPrompt[] = [];

// ============================================================================
// Mapping Helper: Backend Prompt -> PrompteoPrompt
// ============================================================================

export function mapBackendPromptToPrompteo(p: Prompt): PrompteoPrompt {
  const fallbackUrl = getFallbackImageUrl(p);
  const rawImageUrl = getValidImageUrl(p.image_url);
  const imageUrl = rawImageUrl || fallbackUrl;

  let tags: string[] = [];
  if (p.tags) {
    if (typeof p.tags === 'string') {
      const trimmed = p.tags.trim();
      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) tags = parsed.map(String);
        } catch {
          tags = trimmed.split(',').map((t) => t.trim()).filter(Boolean);
        }
      } else {
        tags = trimmed.split(',').map((t) => t.trim()).filter(Boolean);
      }
    } else if (Array.isArray(p.tags)) {
      tags = p.tags;
    }
  }

  if (tags.length === 0) {
    if (p.category_name) tags.push(p.category_name);
    if (p.difficulty) tags.push(p.difficulty);
  }

  const model = p.best_models ? p.best_models.split(',')[0].trim() : 'Midjourney v6';
  const catNameLower = (p.category_name || '').toLowerCase();
  const titleLower = (p.title || '').toLowerCase();
  const isVideo =
    Boolean(p.is_video) ||
    catNameLower.includes('video') ||
    titleLower.includes('video') ||
    tags.some((t) => t.toLowerCase().includes('video'));
  const isTrending = (p.favourite_count || 0) > 0 || (p.copy_count || 0) > 5;

  return {
    id: p.id,
    title: p.title || 'Untitled Prompt',
    prompt: p.prompt_body || '',
    category: p.category_name || 'General',
    imageUrl,
    fallbackUrl,
    isVideo,
    isTrending,
    model,
    aspectRatio: ((p as any).video_aspect_ratio as any) || (isVideo ? '9:16' : '4:5'),
    videoAspectRatio: ((p as any).video_aspect_ratio as any) || (isVideo ? '9:16' : undefined),
    videoDuration: (p as any).video_duration || (isVideo ? '0:12' : undefined),
    cameraMotion: (p as any).camera_motion || (isVideo ? 'Dynamic 24fps Tracking Motion' : undefined),
    seed: (p as any).seed || (isVideo ? '7492019' : undefined),
    fps: (p as any).framerate || (isVideo ? '24fps' : undefined),
    style: (p as any).style || (isVideo ? 'Cinematic Photorealism (Unreal 5)' : undefined),
    likes: p.favourite_count || 0,
    copies: p.copy_count || 0,
    tags,
    negativePrompt: p.negative_prompt || undefined,
  };
}

// ============================================================================
// Subcomponent: Header / Top Bar
// ============================================================================

export interface PrompteoHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit?: () => void;
  savedCount?: number;
  onFavoritesClick?: () => void;
  onProfileClick?: () => void;
  onStudioClick?: () => void;
}

export const PrompteoHeader: React.FC<PrompteoHeaderProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onStudioClick,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearchSubmit?.();
    }
  };

  return (
    <header className="prompteo-header">
      {/* Top Row: Brand Lockup */}
      <div className="prompteo-header-row">
        <div className="prompteo-brand">
          <div className="prompteo-brand-icon">
            <IonIcon icon={sparkles} />
          </div>
          <div className="prompteo-brand-text">
            <h1 className="prompteo-brand-title">DreamPix</h1>
            <p className="prompteo-brand-subtitle">AI Photo Prompts</p>
          </div>
        </div>
        <button type="button" className="prompteo-studio-button" onClick={onStudioClick} aria-label="Open Media Studio">
          <IonIcon icon={sparkles} />
          <span>Studio</span>
        </button>
      </div>

      {/* Compact Search Input Field */}
      <div className="prompteo-search-box">
        <IonIcon icon={search} className="prompteo-search-icon" />
        <input
          type="text"
          className="prompteo-search-input"
          placeholder="Search prompts, titles, models, tags..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search Prompts"
        />
        {searchQuery.length > 0 && (
          <button
            className="prompteo-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search input"
          >
            <IonIcon icon={closeCircle} />
          </button>
        )}
      </div>
    </header>
  );
};

// ============================================================================
// Subcomponent: Horizontal Category Pills
// ============================================================================

export interface PrompteoCategoryPillsProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export const PrompteoCategoryPills: React.FC<PrompteoCategoryPillsProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <section className="prompteo-categories-section" aria-label="Prompt Categories">
      <div className="prompteo-categories-scroll">
        {categories.map((cat) => {
          const isActive = cat === activeCategory;
          return (
            <button
              key={cat}
              className={`prompteo-pill ${isActive ? 'prompteo-pill--active' : ''}`}
              onClick={() => onSelectCategory(cat)}
              aria-pressed={isActive}
            >
              <span>{cat}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

// ============================================================================
// Subcomponent: Vertical Prompt Card (4:5 / 9:16)
// ============================================================================

export interface PrompteoPromptCardProps {
  prompt: PrompteoPrompt;
  isSaved?: boolean;
  onToggleSave?: (id: number) => void;
  onClick?: (prompt: PrompteoPrompt) => void;
}

export const PrompteoPromptCard: React.FC<PrompteoPromptCardProps> = ({
  prompt,
  isSaved = false,
  onToggleSave,
  onClick,
}) => {
  const [imgSrc, setImgSrc] = useState<string>(
    prompt.imageUrl || prompt.fallbackUrl || DEFAULT_FALLBACK_IMAGE
  );
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(prompt.imageUrl || prompt.fallbackUrl || DEFAULT_FALLBACK_IMAGE);
    setHasLoaded(false);
  }, [prompt.imageUrl, prompt.fallbackUrl]);

  const handleImageError = () => {
    if (prompt.fallbackUrl && imgSrc !== prompt.fallbackUrl) {
      setImgSrc(prompt.fallbackUrl);
    } else if (imgSrc !== DEFAULT_FALLBACK_IMAGE) {
      setImgSrc(DEFAULT_FALLBACK_IMAGE);
    }
  };

  const handleCardClick = () => {
    onClick?.(prompt);
  };

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSave?.(prompt.id);
  };

  return (
    <article
      className="prompteo-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
    >
      {/* Background Thumbnail Image */}
      <div className="prompteo-card-img-wrap">
        <img
          src={imgSrc}
          alt={prompt.title}
          className={`prompteo-card-img ${hasLoaded ? 'loaded' : 'loading'}`}
          loading="lazy"
          onLoad={() => setHasLoaded(true)}
          onError={handleImageError}
        />
      </div>

      {/* Top Floating Action & Badges */}
      <div className="prompteo-card-top-bar">
        <div className="prompteo-card-badges-group">
          {prompt.isVideo ? (
            <>
              <span className="prompteo-play-badge prompteo-play-badge--animated" title="AI Video Prompt">
                <span className="prompteo-play-icon-circle prompteo-play-pulse">
                  <IonIcon icon={play} />
                </span>
                <span>{prompt.videoDuration || '0:12'}</span>
              </span>
              <span
                className="prompteo-aspect-badge"
                title={`Video Aspect: ${prompt.videoAspectRatio || prompt.aspectRatio || '9:16'}`}
              >
                {prompt.videoAspectRatio || prompt.aspectRatio || '9:16'} Video
              </span>
            </>
          ) : prompt.isTrending ? (
            <span className="prompteo-trending-chip">
              <IonIcon icon={flame} />
              <span>Hot</span>
            </span>
          ) : (
            <span />
          )}
        </div>

        {/* Heart icon button for quick saving */}
        <button
          className={`prompteo-heart-btn ${isSaved ? 'prompteo-heart-btn--active' : ''}`}
          onClick={handleHeartClick}
          aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
          title={isSaved ? 'Saved' : 'Save'}
        >
          <IonIcon icon={isSaved ? heart : heartOutline} />
        </button>
      </div>

      {/* Bottom Gradient Scrim Overlay */}
      <div className="prompteo-card-scrim" />

      {/* Bottom Content: Category Tag Badge & Clamped Title */}
      <div className="prompteo-card-bottom">
        <span className="prompteo-card-cat-tag">
          {prompt.category.replace(/[🔥🎬]/g, '').trim()}
        </span>

        <h3 className="prompteo-card-title">{prompt.title}</h3>

        <div className="prompteo-card-meta">
          <span className="prompteo-card-model">{prompt.model}</span>
          <span className="prompteo-card-stats">
            <IonIcon icon={copyOutline} />
            {prompt.copies.toLocaleString()}
          </span>
        </div>
      </div>
    </article>
  );
};

// ============================================================================
// Subcomponent: Skeleton Card Placeholder
// ============================================================================

export const PrompteoCardSkeleton: React.FC = () => {
  return (
    <div className="prompteo-skeleton-card" aria-hidden="true">
      <div className="prompteo-skeleton-shimmer" />
      <div className="prompteo-skeleton-badge" />
      <div className="prompteo-skeleton-title-1" />
      <div className="prompteo-skeleton-title-2" />
      <div className="prompteo-skeleton-meta" />
    </div>
  );
};

// ============================================================================
// Subcomponent: 2-Column Grid
// ============================================================================

export interface PrompteoPromptGridProps {
  prompts: PrompteoPrompt[];
  savedIds: Set<number>;
  onToggleSave: (id: number) => void;
  onPromptClick?: (prompt: PrompteoPrompt) => void;
  isLoadingMore?: boolean;
}

export const PrompteoPromptGrid: React.FC<PrompteoPromptGridProps> = ({
  prompts,
  savedIds,
  onToggleSave,
  onPromptClick,
  isLoadingMore = false,
}) => {
  return (
    <div className="prompteo-grid-wrapper">
      <div className="prompteo-grid">
        {prompts.map((prompt) => (
          <PrompteoPromptCard
            key={prompt.id}
            prompt={prompt}
            isSaved={savedIds.has(prompt.id)}
            onToggleSave={onToggleSave}
            onClick={onPromptClick}
          />
        ))}

        {/* Skeleton Placeholders shown during fetch */}
        {isLoadingMore && (
          <>
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// Main Feed Screen Component (Connected to Live API)
// ============================================================================

export const PrompteoHomeFeed: React.FC<PrompteoHomeFeedProps> = ({
  onPromptClick,
  onFavoritesClick,
  onProfileClick,
  onStudioClick,
  onSearchSubmit,
  initialCategory = 'Trending 🔥',
  savedPromptIds,
  onToggleSave: externalToggleSave,
}) => {
  // State
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [categoriesMap, setCategoriesMap] = useState<Record<string, number>>({});
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [localSavedIds, setLocalSavedIds] = useState<Set<number>>(
    new Set(savedPromptIds || [])
  );
  const [page, setPage] = useState<number>(1);
  const [items, setItems] = useState<PrompteoPrompt[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [selectedPrompt, setSelectedPrompt] = useState<PrompteoPrompt | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const currentFetchIdRef = useRef<number>(0);

  // Sync external savedPromptIds if provided
  useEffect(() => {
    if (savedPromptIds) {
      setLocalSavedIds(new Set(savedPromptIds));
    }
  }, [savedPromptIds]);

  // Load live categories from backend API
  useEffect(() => {
    let isMounted = true;
    categoriesApi
      .getAll(1, 50)
      .then((res) => {
        if (!isMounted || !res?.items || res.items.length === 0) return;
        const map: Record<string, number> = {};
        const catNames: string[] = [];
        res.items.forEach((c) => {
          map[c.name] = c.id;
          map[c.slug] = c.id;
          catNames.push(c.name);
        });
        setCategoriesMap(map);
        setCategories(['Trending 🔥', 'All', ...catNames]);
      })
      .catch((err) => {
        console.warn('[PrompteoHomeFeed] Error fetching categories from API:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // 300ms Debounce for live search & skeleton display
  useEffect(() => {
    if (searchInput !== debouncedSearchQuery) {
      setIsSearching(true);
    }
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchInput);
      if (searchInput === '') {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearchQuery]);

  // Live backend data fetcher
  const fetchPrompts = useCallback(
    async (targetPage: number, cat: string, search: string, append = false) => {
      const fetchId = ++currentFetchIdRef.current;

      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsInitialLoading(true);
      }

      try {
        const isTrending = cat.includes('Trending') || cat.toLowerCase() === 'trending';
        const isAll = cat.toLowerCase() === 'all';
        const categoryParam = isTrending || isAll ? undefined : cat;
        const categoryId = categoryParam ? categoriesMap[categoryParam] : undefined;
        const sort = isTrending ? 'trending' : 'new';
        const searchQuery = search.trim() || undefined;

        const result = await promptsApi.getAll({
          page: targetPage,
          perPage: 20,
          category: categoryParam,
          category_id: categoryId,
          search: searchQuery,
          sort,
        });

        if (fetchId !== currentFetchIdRef.current) {
          return;
        }

        const newPrompts = (result?.items || []).map(mapBackendPromptToPrompteo);
        const pagination = result?.pagination;
        const total = pagination?.total ?? newPrompts.length;
        const totalPages = pagination?.total_pages ?? Math.ceil(total / 20);

        setTotalCount(total);
        if (append) {
          setItems((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const uniqueNew = newPrompts.filter((p) => !existingIds.has(p.id));
            return [...prev, ...uniqueNew];
          });
        } else {
          setItems(newPrompts);
        }

        setPage(targetPage);
        setHasMore(targetPage < totalPages && newPrompts.length > 0);
      } catch (error) {
        if (fetchId === currentFetchIdRef.current) {
          console.error('[PrompteoHomeFeed] Error fetching live prompts:', error);
          if (!append) {
            setItems([]);
            setTotalCount(0);
            setHasMore(false);
          }
        }
      } finally {
        if (fetchId === currentFetchIdRef.current) {
          setIsInitialLoading(false);
          setIsLoadingMore(false);
          setIsSearching(false);
        }
      }
    },
    [categoriesMap]
  );

  // Trigger fetch when category or search changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchPrompts(1, activeCategory, debouncedSearchQuery, false);
  }, [activeCategory, debouncedSearchQuery, fetchPrompts]);

  // Handle category change
  const handleSelectCategory = (cat: string) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    setPage(1);
    setHasMore(true);
  };

  // Clear Search action
  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedSearchQuery('');
    setIsSearching(false);
  };

  // Handle saving / favoriting with dynamic like count update
  const handleToggleSave = useCallback(
    (id: number) => {
      let isNowSaved = false;
      setLocalSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
          isNowSaved = false;
        } else {
          next.add(id);
          isNowSaved = true;
        }
        return next;
      });

      setItems((prevItems) =>
        prevItems.map((item) => {
          if (item.id === id) {
            const currentLikes = item.likes || 0;
            const newLikes = isNowSaved ? currentLikes + 1 : Math.max(0, currentLikes - 1);
            return {
              ...item,
              likes: newLikes,
            };
          }
          return item;
        })
      );

      setSelectedPrompt((prev) => {
        if (!prev || prev.id !== id) return prev;
        const currentLikes = prev.likes || 0;
        return {
          ...prev,
          likes: isNowSaved ? currentLikes + 1 : Math.max(0, currentLikes - 1),
        };
      });

      externalToggleSave?.(id);
    },
    [externalToggleSave]
  );

  // Handle prompt copied event to update real-time copy count in feed cards
  const handlePromptCopied = useCallback((id: number) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            copies: (item.copies || 0) + 1,
          };
        }
        return item;
      })
    );

    setSelectedPrompt((prev) => {
      if (!prev || prev.id !== id) return prev;
      return {
        ...prev,
        copies: (prev.copies || 0) + 1,
      };
    });
  }, []);

  // Infinite Scroll Trigger (Intersection Observer on sentinel)
  const loadMoreItems = useCallback(() => {
    if (isLoadingMore || !hasMore || isInitialLoading) return;
    const nextPage = page + 1;
    fetchPrompts(nextPage, activeCategory, debouncedSearchQuery, true);
  }, [isLoadingMore, hasMore, isInitialLoading, page, activeCategory, debouncedSearchQuery, fetchPrompts]);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore && hasMore && !isInitialLoading) {
          loadMoreItems();
        }
      },
      {
        root: null,
        rootMargin: '300px',
        threshold: 0.1,
      }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [loadMoreItems, isLoadingMore, hasMore, isInitialLoading]);

  return (
    <div className="prompteo-feed-container">
      {/* 1. Header / Top Bar */}
      <PrompteoHeader
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => onSearchSubmit?.(debouncedSearchQuery || searchInput)}
        savedCount={localSavedIds.size}
        onFavoritesClick={onFavoritesClick}
        onProfileClick={onProfileClick}
        onStudioClick={onStudioClick}
      />

      <section className="prompteo-studio-promo" aria-label="Photo and video editing studio">
        <div className="prompteo-studio-promo-copy">
          <div className="prompteo-studio-promo-icon">
            <IonIcon icon={sparkles} />
          </div>
          <div>
            <span className="prompteo-studio-promo-eyebrow">CREATIVE STUDIO</span>
            <h2>Edit photos &amp; videos</h2>
            <p>Templates, filters, text and your own music.</p>
          </div>
        </div>
        <div className="prompteo-studio-promo-features" aria-hidden="true">
          <span><IonIcon icon={imageOutline} /> Photo</span>
          <span><IonIcon icon={videocam} /> Video</span>
          <span><IonIcon icon={musicalNotesOutline} /> Music</span>
        </div>
        <button type="button" className="prompteo-studio-promo-button" onClick={onStudioClick}>
          Start editing <IonIcon icon={arrowForwardOutline} />
        </button>
      </section>

      {/* 2. Horizontal Category Pills */}
      <PrompteoCategoryPills
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
      />

      {/* Feed Status Meta */}
      <div className="prompteo-feed-meta">
        <span className="prompteo-feed-count">
          {debouncedSearchQuery.trim() ? (
            <>
              Found <strong>{totalCount}</strong> result{totalCount !== 1 ? 's' : ''} for &ldquo;{debouncedSearchQuery}&rdquo;
            </>
          ) : (
            <>
              Showing <strong>{items.length}</strong> of <strong>{totalCount}</strong> prompts
            </>
          )}
        </span>
        <span className="prompteo-view-filter">
          <IonIcon icon={sparklesOutline} />
          {activeCategory}
        </span>
      </div>

      {/* 3. 2-Column Prompt Grid, Live Search Skeletons, or Clean Empty State */}
      {isInitialLoading || isSearching ? (
        <div className="prompteo-grid-wrapper animate-fade-in" aria-busy="true" aria-label="Loading prompts">
          {isSearching && (
            <div className="prompteo-search-status-bar">
              <div className="prompteo-spinner prompteo-spinner--sm" />
              <span>Searching prompts for &ldquo;{searchInput}&rdquo;...</span>
            </div>
          )}
          <div className="prompteo-grid">
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
            <PrompteoCardSkeleton />
          </div>
        </div>
      ) : items.length > 0 ? (
        <PrompteoPromptGrid
          prompts={items}
          savedIds={localSavedIds}
          onToggleSave={handleToggleSave}
          onPromptClick={(prompt) => {
            setSelectedPrompt(prompt);
            onPromptClick?.(prompt);
          }}
          isLoadingMore={isLoadingMore}
        />
      ) : (
        <div className="prompteo-empty-state animate-fade-in" role="region" aria-label="No prompts found">
          <div className="prompteo-empty-icon">
            <IonIcon icon={search} />
          </div>
          <h4 className="prompteo-empty-title">
            {debouncedSearchQuery.trim()
              ? `No prompts found for \u2018${debouncedSearchQuery}\u2019`
              : `No prompts found in ${activeCategory}`}
          </h4>
          <p className="prompteo-empty-desc">
            {debouncedSearchQuery.trim() ? (
              <>
                We couldn&apos;t find any prompts matching your search in{' '}
                <strong className="prompteo-empty-cat-name">{activeCategory}</strong>. Try keywords like <em>education</em>, <em>writing</em>, <em>cinematic</em>, or <em>coding</em>.
              </>
            ) : (
              <>No prompts available in this category yet. Explore trending or another category.</>
            )}
          </p>
          <div className="prompteo-empty-actions">
            {debouncedSearchQuery.trim() && (
              <button
                type="button"
                className="prompteo-empty-btn prompteo-empty-btn--clear"
                onClick={handleClearSearch}
              >
                <IonIcon icon={closeCircle} />
                <span>Clear Search</span>
              </button>
            )}
            {activeCategory !== 'Trending 🔥' && (
              <button
                type="button"
                className="prompteo-empty-btn prompteo-empty-btn--secondary"
                onClick={() => handleSelectCategory('Trending 🔥')}
              >
                <span>Browse Trending</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Infinite Scroll Trigger Sentinel */}
      <div ref={sentinelRef} className="prompteo-infinite-sentinel" style={{ minHeight: '1px' }}>
        {isLoadingMore && (
          <div className="prompteo-infinite-status">
            <div className="prompteo-spinner" />
            <span>Discovering more prompts...</span>
          </div>
        )}

        {!hasMore && items.length > 0 && !isLoadingMore && !isInitialLoading && (
          <div className="prompteo-end-message">
            <IonIcon icon={sparkles} />
            <span>You&apos;ve reached the end of the discover feed</span>
          </div>
        )}
      </div>

      {/* Interactive Prompt Detail Modal Screen (Portaled to body so IonContent/IonRefresher never trap scroll) */}
      {selectedPrompt && typeof document !== 'undefined' && createPortal(
        <div
          className="prompteo-modal-overlay"
          onClick={() => setSelectedPrompt(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="prompteo-detail-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            <PrompteoPromptDetail
              prompt={selectedPrompt}
              isSaved={localSavedIds.has(selectedPrompt.id)}
              onToggleSave={handleToggleSave}
              onPromptCopied={handlePromptCopied}
              onBack={() => setSelectedPrompt(null)}
              isModal={true}
            />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default PrompteoHomeFeed;
