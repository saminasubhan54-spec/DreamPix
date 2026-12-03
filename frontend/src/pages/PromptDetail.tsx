import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  IonPage, IonContent, IonButton, IonIcon,
  IonButtons, IonHeader, IonToolbar, IonToast, IonInput, IonSpinner,
  IonFooter, IonTitle
} from '@ionic/react';
import {
  copyOutline, shareOutline, heartOutline, heart,
  arrowBackOutline, checkmarkOutline, chevronDownOutline, chevronUpOutline,
  cloudUploadOutline, closeOutline, thumbsUpOutline, flagOutline,
  home, apps, createOutline, cameraOutline, person, bookmark, alertCircleOutline
} from 'ionicons/icons';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { promptsApi, resultsApi } from '../api';
import { Prompt, PromptResult } from '../types';
import { useFavourites } from '../hooks/useFavourites';
import { useAuth } from '../context/AuthContext';
import { appStorage } from '../utils/storage';
import { getValidImageUrl } from '../utils/url';
import { getGradientForPrompt, getFallbackImageUrl, getIconForPrompt, DEFAULT_FALLBACK_IMAGE, compressImage } from '../utils/imageHelper';
import { useTranslation } from '../i18n/context';
import { getTranslatedCategory } from '../utils/category';
import { translatePrompt, translateResult, translateTag, getLocale } from '../utils/promptTranslator';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import Footer from '../components/Footer';
import PrompteoPromptDetail from '../components/PrompteoPromptDetail';
import { MOCK_PROMPTS, PrompteoPrompt, mapBackendPromptToPrompteo } from '../components/PrompteoHomeFeed';
import './PromptDetail.css';

const PromptDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { toggleFavourite, isFavourited } = useFavourites();
  const { user } = useAuth();
  const { t, language } = useTranslation();

  const promptId = parseInt(id || '1', 10);

  const [rawPrompt, setPrompt] = useState<Prompt | null>(null);
  const prompt = useMemo(() => rawPrompt ? translatePrompt(rawPrompt, language, t) : null, [rawPrompt, language, t]);

  const isOwner = Boolean(
    (prompt as any)?.is_owner ||
    (rawPrompt as any)?.is_owner ||
    (user?.id && (prompt?.user_id || rawPrompt?.user_id) && Number(user.id) === Number(prompt?.user_id || rawPrompt?.user_id))
  );
  const [copied, setCopied] = useState(false);
  const [copiedNegative, setCopiedNegative] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [promptExpanded, setPromptExpanded] = useState(false);
  const [promptNeedsExpand, setPromptNeedsExpand] = useState(false);
  const promptTextRef = useRef<HTMLDivElement>(null);

  const [negativeExpanded, setNegativeExpanded] = useState(false);
  const [negativeNeedsExpand, setNegativeNeedsExpand] = useState(false);
  const negativeTextRef = useRef<HTMLDivElement>(null);

  const isValidNegativePrompt = (text: string | null | undefined): boolean => {
    if (!text) return false;
    const clean = text.trim().toLowerCase();
    return clean !== '' && clean !== 'null' && clean !== 'nill' && clean !== 'nil' && clean !== 'none' && clean !== 'n/a' && clean !== 'undefined';
  };

  const [heroImageStage, setHeroImageStage] = useState<'primary' | 'fallback' | 'gradient'>('primary');

  useEffect(() => {
    setHeroImageStage('primary');
  }, [prompt?.image_url, prompt?.id]);

  const promptImageUrl = getValidImageUrl(prompt?.image_url);
  const fallbackUrl = prompt ? getFallbackImageUrl(prompt) : '';
  const displayImageUrl = heroImageStage === 'primary'
    ? (promptImageUrl || fallbackUrl)
    : (heroImageStage === 'fallback' ? DEFAULT_FALLBACK_IMAGE : fallbackUrl);
  const showFallbackGradient = heroImageStage === 'gradient';
  const gradient = prompt ? getGradientForPrompt(prompt) : '';
  const iconName = prompt ? getIconForPrompt(prompt) : 'camera';

  const handleHeroImageError = () => {
    if (heroImageStage === 'primary') {
      setHeroImageStage('fallback');
    } else {
      setHeroImageStage('gradient');
    }
  };

  const [results, setResults] = useState<PromptResult[]>([]);
  const [resultsLoading, setResultsLoading] = useState(true);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loadingPrompt, setLoadingPrompt] = useState(true);
  const [promptNotFound, setPromptNotFound] = useState(false);

  const loadPrompt = useCallback(async () => {
    setLoadingPrompt(true);
    setPromptNotFound(false);
    try {
      const data = await promptsApi.getById(promptId);
      if (data) {
        setPrompt(data);
        await appStorage.addRecentlyViewed(data.id);
      } else {
        setPromptNotFound(true);
      }
    } catch {
      setPromptNotFound(true);
    } finally {
      setLoadingPrompt(false);
    }
  }, [promptId]);

  const loadResults = useCallback(async () => {
    setResultsLoading(true);
    try {
      const data = await resultsApi.getByPromptId(promptId);
      setResults(Array.isArray(data) ? data : []);
    } catch {
      setResults([]);
    } finally {
      setResultsLoading(false);
    }
  }, [promptId]);

  useEffect(() => {
    setResults([]);
    loadPrompt();
    loadResults();
  }, [loadPrompt, loadResults]);

  useEffect(() => {
    if (prompt && promptTextRef.current) {
      const el = promptTextRef.current;
      if (el.scrollHeight > 160) {
        setPromptNeedsExpand(true);
      }
    }
    if (prompt?.negative_prompt && negativeTextRef.current) {
      const el = negativeTextRef.current;
      if (el.scrollHeight > 160) {
        setNegativeNeedsExpand(true);
      }
    }
  }, [prompt]);

  const handleBack = useCallback(() => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/home', { replace: true });
    }
  }, [navigate]);

  const copyToClipboard = useCallback(async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textArea);
      return success;
    }
  }, []);

  const handleCopyPrompt = useCallback(async () => {
    if (!prompt) return;
    const success = await copyToClipboard(prompt.prompt_body);
    if (success) {
      setCopied(true);
      setToastMessage(t('promptDetail.copiedToClipboard'));
      setShowToast(true);
      setTimeout(() => setCopied(false), 2000);
      promptsApi.copy(prompt.id).catch(() => {});
      setPrompt((prev) => (prev ? { ...prev, copy_count: (prev.copy_count || 0) + 1 } : null));
    }
  }, [prompt, copyToClipboard, t]);

  const handleCopyNegative = useCallback(async () => {
    if (!prompt?.negative_prompt) return;
    const success = await copyToClipboard(prompt.negative_prompt);
    if (success) {
      setCopiedNegative(true);
      setToastMessage(t('promptDetail.negativeCopied'));
      setShowToast(true);
      setTimeout(() => setCopiedNegative(false), 2000);
    }
  }, [prompt, copyToClipboard, t]);

  const handleShare = useCallback(async () => {
    if (!prompt) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: prompt.title,
          text: prompt.prompt_body,
        });
      } catch {
        // User cancelled share
      }
    } else {
      const success = await copyToClipboard(prompt.prompt_body);
      if (success) {
        setToastMessage(t('promptDetail.copiedToClipboard'));
        setShowToast(true);
      }
    }
  }, [prompt, copyToClipboard, t]);

  const handleFavourite = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!prompt) return;
    const isNowFav = await toggleFavourite(prompt.id);
    setToastMessage(isNowFav ? t('promptDetail.addedToFavourites') : t('promptDetail.removedFromFavourites'));
    setShowToast(true);
  }, [prompt, toggleFavourite, t]);

  const handleUpvoteResult = useCallback(async (e: React.MouseEvent, resultId: number) => {
    e.stopPropagation();
    try {
      await resultsApi.upvote(resultId);
      setResults((prev) =>
        prev.map((r) =>
          r.id === resultId
            ? { ...r, upvotes: r.upvotes + 1, has_upvoted: true }
            : r
        )
      );
    } catch {
      setToastMessage(t('promptDetail.failedToUpvote'));
      setShowToast(true);
    }
  }, [t]);

  const handleReportResult = useCallback(async (e: React.MouseEvent, resultId: number) => {
    e.stopPropagation();
    try {
      await resultsApi.report(resultId, 'inappropriate');
      setToastMessage(t('promptDetail.resultReported'));
      setShowToast(true);
    } catch {
      setToastMessage(t('promptDetail.failedToReport'));
      setShowToast(true);
    }
  }, [t]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setToastMessage('Please select a valid image file (JPG, PNG, WEBP, GIF).');
      setShowToast(true);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToastMessage('Image file size exceeds the 5MB limit. Please choose a smaller image.');
      setShowToast(true);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploadFile(file);
    const reader = new FileReader();
    reader.onload = () => setUploadPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async () => {
    if (!uploadFile || !prompt) return;
    if (!user) {
      setToastMessage('Please log in to upload a result');
      setShowToast(true);
      navigate('/login');
      return;
    }
    setUploading(true);
    try {
      const processedFile = await compressImage(uploadFile);
      const creatorHandle = user?.name ? `@${user.name.replace(/^@/, '')}` : undefined;
      const uploadedResult = await resultsApi.upload({
        prompt_id: prompt.id,
        image: processedFile,
        caption: uploadCaption ? uploadCaption.trim() : undefined,
        creator_handle: creatorHandle,
      });

      setToastMessage(t('promptDetail.resultUploadedPending') || 'Result uploaded and pending admin approval');
      setShowToast(true);

      // Optimistically add the uploaded result with pending status so the user sees their submission
      if (uploadedResult && uploadedResult.id) {
        const newResult: PromptResult = {
          id: uploadedResult.id,
          prompt_id: prompt.id,
          user_id: user?.id ? Number(user.id) : null,
          image_url: uploadedResult.image_url || uploadPreview || '',
          caption: uploadCaption ? uploadCaption.trim() : null,
          creator_handle: creatorHandle ? creatorHandle.replace(/^@/, '') : 'Anonymous',
          upvotes: 0,
          has_upvoted: false,
          status: 'pending',
          created_at: new Date().toISOString(),
        };
        setResults((prev) => [newResult, ...prev.filter((r) => r.id !== uploadedResult.id)]);
      }

      setUploadFile(null);
      setUploadPreview(null);
      setUploadCaption('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadResults();
    } catch (err: any) {
      console.error('[PromptDetail] Upload result error:', err);
      const rawMsg = err?.message || '';
      const userMessage = (rawMsg && rawMsg !== 'Failed to fetch')
        ? rawMsg
        : (t('promptDetail.failedToUpload') || 'Failed to upload result. Please check your network and try again.');
      setToastMessage(userMessage);
      setShowToast(true);
    } finally {
      setUploading(false);
    }
  };

  const parseModels = (models: string | null): string[] => {
    if (!models) return [];
    return models.split(',').map((m) => m.trim()).filter(Boolean);
  };

  const parseTags = (tags: string | null): string[] => {
    if (!tags) return [];
    return tags.split(',').map((t) => t.trim()).filter(Boolean);
  };

  const activeTab = (() => {
    const path = location.pathname;
    if (path.startsWith('/home')) return 'home';
    if (path.startsWith('/categories') || path.startsWith('/category')) return 'explore';
    if (path.startsWith('/submit')) return 'create';
    if (path.startsWith('/favourites')) return 'saved';
    if (path.startsWith('/profile') || path.startsWith('/settings') || path.startsWith('/my-prompts')) return 'profile';
  })();

  const mockPrompteoPrompt = useMemo(() => {
    return MOCK_PROMPTS.find((p) => p.id === promptId);
  }, [promptId]);

  const prompteoPrompt = useMemo(() => {
    if (mockPrompteoPrompt) return mockPrompteoPrompt;
    if (rawPrompt) return mapBackendPromptToPrompteo(rawPrompt);
    return null;
  }, [mockPrompteoPrompt, rawPrompt]);

  if (prompteoPrompt) {
    return (
      <IonPage>
        <IonContent className="prompt-detail-content" fullscreen>
          <PrompteoPromptDetail
            prompt={prompteoPrompt}
            isSaved={isFavourited(prompteoPrompt.id)}
            onToggleSave={(pid) => toggleFavourite(pid)}
            onBack={handleBack}
          />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader translucent={false} className="detail-ion-header">
        <IonToolbar className="detail-toolbar" style={({ '--background': 'var(--pd-bg, #0a0e1a)', boxShadow: 'none' } as Record<string, string>)}>
          <IonButtons slot="start">
            <button type="button" className="detail-back-btn" onClick={handleBack} aria-label={t('common.back')} style={{ color: '#94a3b8' }}>
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonButtons slot="end">
            {isOwner && prompt && (
              <button
                type="button"
                className="detail-header-btn detail-header-btn--edit"
                onClick={() => navigate(`/edit-prompt/${prompt.id}`)}
                aria-label="Edit prompt"
                title="Edit prompt"
              >
                <IonIcon icon={createOutline} />
              </button>
            )}
            <button
              type="button"
              className={`detail-header-btn ${isFavourited(prompt?.id || 0) ? 'detail-header-btn--active' : ''}`}
              onClick={handleFavourite}
              aria-label={isFavourited(prompt?.id || 0) ? t('promptDetail.removedFromFavourites') : t('promptDetail.addedToFavourites')}
              style={isFavourited(prompt?.id || 0) ? { color: '#f43f5e' } : { color: '#94a3b8' }}
            >
              <IonIcon icon={isFavourited(prompt?.id || 0) ? heart : heartOutline} />
            </button>
            <button type="button" className="detail-header-btn" onClick={handleShare} aria-label="Share prompt" style={{ color: '#94a3b8' }}>
              <IonIcon icon={shareOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="prompt-detail-content">
        {loadingPrompt ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <IonSpinner name="crescent" color="primary" />
          </div>
        ) : promptNotFound || !prompt ? (
          <div style={{ padding: '80px 20px', textAlign: 'center' }}>
            <EmptyState
              type="error"
              title="Prompt Not Found"
              message="The prompt you are looking for does not exist or has been removed."
              actionLabel="Explore Prompts"
              onAction={() => navigate('/home')}
            />
          </div>
        ) : (
        <div className="prompt-detail-container">
            <h1 className="prompt-detail-top-title">{prompt.title}</h1>
            <div className="prompt-detail-hero">
              {!showFallbackGradient ? (
                <img
                  src={displayImageUrl}
                  alt={prompt.title}
                  onError={handleHeroImageError}
                />
              ) : (
                <div
                  className="prompt-detail-hero-fallback"
                  style={{
                    background: gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IonIcon icon={iconName} style={{ fontSize: '48px', color: '#ffffff' }} />
                </div>
              )}
              {isOwner && (
                <button
                  type="button"
                  className="detail-hero-edit-btn"
                  onClick={() => navigate(`/edit-prompt/${prompt.id}`)}
                  title="Edit Prompt & Change Cover Image"
                >
                  <IonIcon icon={cameraOutline} />
                  <span>Edit / Change Image</span>
                </button>
              )}
            </div>


            <div className="prompt-detail-body">
              {isOwner && (
                <button
                  type="button"
                  className="detail-edit-banner-btn"
                  onClick={() => navigate(`/edit-prompt/${prompt.id}`)}
                >
                  <IonIcon icon={createOutline} />
                  <span>Edit Prompt & Change Cover Image</span>
                </button>
              )}
              <div className="prompt-detail-badges">
                {prompt.category_name && prompt.category_id && (
                  <button
                    type="button"
                    className="detail-badge detail-badge--category"
                    onClick={() => navigate(`/category/${prompt.category_id}`)}
                  >
                    {getTranslatedCategory(prompt.category_name, t)}
                  </button>
                )}
                {prompt.category_name && !prompt.category_id && (
                  <span className="detail-badge detail-badge--category">{getTranslatedCategory(prompt.category_name, t)}</span>
                )}
                {prompt.difficulty && (
                  <span className={`detail-badge detail-badge--difficulty detail-badge--${prompt.difficulty}`}>
                    {t(`submitPrompt.${prompt.difficulty}`)}
                  </span>
                )}
                {prompt.input_requirement && prompt.input_requirement !== 'none' && (
                  <span className="detail-badge detail-badge--input">
                    {t(`inputRequirement.${prompt.input_requirement}`) || t(`submitPrompt.${prompt.input_requirement}`) || prompt.input_requirement}
                  </span>
                )}
              </div>

              {parseModels(prompt.best_models).length > 0 && (
                <div className="prompt-detail-models">
                  <span className="prompt-detail-label">{t('promptDetail.bestFor')}</span>
                  <div className="prompt-detail-model-tags">
                    {parseModels(prompt.best_models).map((model, i) => (
                      <button
                        type="button"
                        key={i}
                        className="model-tag"
                        onClick={() => navigate(`/search?q=${encodeURIComponent(model)}`)}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="prompt-detail-text-section">
                <div className="prompt-detail-section-header">
                  <h3 className="prompt-detail-section-title">{t('promptDetail.prompt')}</h3>
                  <button
                    type="button"
                    className={`copy-inline-btn ${copied ? 'copy-inline-btn--copied' : ''}`}
                    onClick={handleCopyPrompt}
                    aria-label={t('promptDetail.copy')}
                  >
                    <IonIcon icon={copied ? checkmarkOutline : copyOutline} />
                    {copied ? t('promptDetail.copied') : t('promptDetail.copy')}
                  </button>
                </div>
                <div className="prompt-detail-text-wrapper">
                  <div
                    ref={promptTextRef}
                    className={`prompt-detail-text ${promptNeedsExpand && !promptExpanded ? 'prompt-detail-text--collapsed' : ''}`}
                    role="textbox"
                    aria-label="Prompt text"
                  >
                    {prompt.prompt_body}
                  </div>
                  {promptNeedsExpand && !promptExpanded && (
                    <div className="prompt-detail-text-gradient" />
                  )}
                </div>
                {promptNeedsExpand && (
                  <button
                    type="button"
                    className="show-more-btn"
                    onClick={() => setPromptExpanded(!promptExpanded)}
                    aria-label={promptExpanded ? t('promptDetail.showLess') : t('promptDetail.showMore')}
                  >
                    <IonIcon icon={promptExpanded ? chevronUpOutline : chevronDownOutline} />
                    {promptExpanded ? t('promptDetail.showLess') : t('promptDetail.showMore')}
                  </button>
                )}
              </div>

              {isValidNegativePrompt(prompt.negative_prompt) && (
                <div className="prompt-detail-text-section">
                  <div className="prompt-detail-section-header">
                    <h3 className="prompt-detail-section-title prompt-detail-section-title--negative">
                      {t('promptDetail.negativePrompt')}
                    </h3>
                    <button
                      type="button"
                      className={`copy-inline-btn copy-inline-btn--negative ${copiedNegative ? 'copy-inline-btn--copied' : ''}`}
                      onClick={handleCopyNegative}
                      aria-label={t('promptDetail.copy')}
                    >
                      <IonIcon icon={copiedNegative ? checkmarkOutline : copyOutline} />
                      {copiedNegative ? t('promptDetail.copied') : t('promptDetail.copy')}
                    </button>
                  </div>
                  <div className="prompt-detail-text-wrapper">
                    <div
                      ref={negativeTextRef}
                      className={`prompt-detail-text prompt-detail-text--negative ${negativeNeedsExpand && !negativeExpanded ? 'prompt-detail-text--collapsed' : ''}`}
                      role="textbox"
                      aria-label="Negative prompt text"
                    >
                      {prompt.negative_prompt}
                    </div>
                    {negativeNeedsExpand && !negativeExpanded && (
                      <div className="prompt-detail-text-gradient prompt-detail-text-gradient--negative" />
                    )}
                  </div>
                  {negativeNeedsExpand && (
                    <button
                      type="button"
                      className="show-more-btn"
                      onClick={() => setNegativeExpanded(!negativeExpanded)}
                      aria-label={negativeExpanded ? t('promptDetail.showLess') : t('promptDetail.showMore')}
                    >
                      <IonIcon icon={negativeExpanded ? chevronUpOutline : chevronDownOutline} />
                      {negativeExpanded ? t('promptDetail.showLess') : t('promptDetail.showMore')}
                    </button>
                  )}
                </div>
              )}

              {parseTags(prompt.tags).length > 0 && (
                <div className="prompt-detail-tags">
                  {parseTags(prompt.tags).map((tag, i) => (
                    <button
                      key={i}
                      type="button"
                      className="prompt-tag prompt-tag--interactive"
                      onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}
                      title={`Filter by #${tag}`}
                      style={{ cursor: 'pointer' }}
                    >
                      #{translateTag(tag, language)}
                    </button>
                  ))}
                </div>
              )}

              <div className="prompt-detail-meta">
                <span>{t('promptDetail.created')} {new Date(prompt.created_at).toLocaleDateString(getLocale(language))}</span>
                {prompt.copy_count !== undefined && prompt.copy_count > 0 && (
                  <>
                    <span className="meta-separator" aria-hidden="true">&middot;</span>
                    <span>{prompt.copy_count.toLocaleString()} {t('common.copies')}</span>
                  </>
                )}
              </div>
            </div>

            {/* Result Gallery */}
            <div className="result-gallery-section">
              <div className="result-gallery-header">
                <h3 className="result-gallery-title">{t('common.results')}</h3>
                {results.length > 0 && (
                  <span className="result-gallery-count">{results.length} {t(results.length === 1 ? 'common.result' : 'common.results')}</span>
                )}
              </div>

              {resultsLoading ? (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <IonSpinner name="crescent" color="primary" />
                </div>
              ) : results.length > 0 ? (
                <div className="result-gallery-grid">
                  {results.map((rawResult) => {
                    const result = translateResult(rawResult, language, t);
                    return (
                      <div key={result.id} className="result-gallery-item">
                        <img
                          src={getValidImageUrl(result.image_url) || result.image_url || fallbackUrl}
                          alt={result.caption || `Result by ${result.creator_handle}`}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = fallbackUrl;
                          }}
                        />
                        <div className="result-gallery-item-info">
                          <div className="result-gallery-item-handle" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span>@{result.creator_handle}</span>
                            {result.status === 'pending' && (
                              <span style={{ fontSize: '10px', background: 'rgba(234, 179, 8, 0.15)', color: '#facc15', border: '1px solid rgba(234, 179, 8, 0.35)', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>
                                Pending Approval
                              </span>
                            )}
                          </div>
                          {result.caption && (
                            <div className="result-gallery-item-caption" style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '4px', textAlign: 'start' }}>
                              {result.caption}
                            </div>
                          )}
                          <div className="result-gallery-item-actions">
                            <button
                              type="button"
                              className={`result-upvote-btn ${result.has_upvoted ? 'result-upvote-btn--upvoted' : ''}`}
                              onClick={(e) => handleUpvoteResult(e, result.id)}
                              disabled={result.has_upvoted}
                            >
                              <IonIcon icon={thumbsUpOutline} /> {result.upvotes}
                            </button>
                            <button
                              type="button"
                              className="result-report-btn"
                              onClick={(e) => handleReportResult(e, result.id)}
                            >
                              <IonIcon icon={flagOutline} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="result-gallery-empty">
                  {t('promptDetail.noResultsYet')}
                </div>
              )}
            </div>

            {/* Upload Result */}
            <div className="upload-result-section">
              {uploadPreview ? (
                <>
                  <div className="upload-result-preview">
                    <img src={uploadPreview} alt="Upload preview" />
                    <div className="upload-result-preview-info">
                      <div className="upload-result-preview-name">{uploadFile?.name}</div>
                      <div className="upload-result-preview-size">
                        {uploadFile ? `${(uploadFile.size / 1024).toFixed(1)} KB` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="upload-result-remove-btn"
                      onClick={() => {
                        setUploadFile(null);
                        setUploadPreview(null);
                        setUploadCaption('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                    >
                      <IonIcon icon={closeOutline} />
                    </button>
                  </div>
                  <div className="upload-result-caption">
                    <IonInput
                      value={uploadCaption}
                      onIonInput={(e) => setUploadCaption(e.detail.value || '')}
                      placeholder={t('promptDetail.addCaption')}
                      maxlength={200}
                    />
                  </div>
                  <IonButton
                    expand="block"
                    className="upload-result-submit-btn"
                    onClick={handleUploadSubmit}
                    disabled={uploading}
                  >
                    {uploading ? <IonSpinner name="crescent" slot="start" /> : null}
                    {uploading ? t('promptDetail.uploading') : t('promptDetail.postResult')}
                  </IonButton>
                </>
              ) : (
                <IonButton
                  expand="block"
                  fill="outline"
                  className="upload-result-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <IonIcon icon={cloudUploadOutline} slot="start" />
                  {t('promptDetail.uploadResult')}
                </IonButton>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />
            </div>
          </div>
        )}

        <IonToast
          isOpen={showToast}
          message={toastMessage}
          duration={3000}
          onDidDismiss={() => setShowToast(false)}
        />

        <Footer />
      </IonContent>

      <IonFooter className="prompt-detail-footer">
        <div className="prompt-detail-bottom-nav">
          <button
            type="button"
            onClick={() => navigate('/home')}
            className={`bottom-nav-btn ${activeTab === 'home' ? 'bottom-nav-btn--active' : ''}`}
          >
            <IonIcon icon={home} />
            <span>{t('nav.home')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className={`bottom-nav-btn ${activeTab === 'explore' ? 'bottom-nav-btn--active' : ''}`}
          >
            <IonIcon icon={apps} />
            <span>{t('nav.explore')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/submit')}
            className={`bottom-nav-btn ${activeTab === 'create' ? 'bottom-nav-btn--active' : ''}`}
          >
            <IonIcon icon={createOutline} />
            <span>{t('nav.create')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/favourites')}
            className={`bottom-nav-btn ${activeTab === 'saved' ? 'bottom-nav-btn--active' : ''}`}
          >
            <IonIcon icon={bookmark} />
            <span>{t('nav.saved')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className={`bottom-nav-btn ${activeTab === 'profile' ? 'bottom-nav-btn--active' : ''}`}
          >
            <IonIcon icon={person} />
            <span>{t('nav.profile')}</span>
          </button>
        </div>
      </IonFooter>
    </IonPage>
  );
};

export default PromptDetail;
