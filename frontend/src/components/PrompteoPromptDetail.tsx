import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { IonIcon } from '@ionic/react';
import {
  arrowBackOutline,
  bookmark,
  bookmarkOutline,
  copyOutline,
  checkmarkOutline,
  chevronDownOutline,
  chevronUpOutline,
  sparkles,
  play,
  openOutline,
  shieldCheckmarkOutline,
  informationCircleOutline,
  star,
  videocam,
  videocamOutline,
  filmOutline,
  thumbsUpOutline,
  flagOutline,
  cloudUploadOutline,
  closeOutline,
  imagesOutline,
} from 'ionicons/icons';
import { resultsApi } from '../api';
import { promptApi } from '../api/prompts';
import { PromptResult } from '../types';
import { useAuth } from '../context/AuthContext';
import { compressImage } from '../utils/imageHelper';
import { getValidImageUrl } from '../utils/url';
import { appStorage } from '../utils/storage';
import { PrompteoPrompt } from './PrompteoHomeFeed';
import './PrompteoPromptDetail.css';

// ============================================================================
// Brand SVG Icons for Quick-Launch Action Row
// ============================================================================

export const ChatGptIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M20.5 10.15c-.2-.9-.67-1.7-1.34-2.31-.38-.34-.84-.6-1.33-.76-.04-.5-.19-1-.44-1.45-.48-.87-1.24-1.54-2.16-1.9-.92-.37-1.94-.4-2.88-.1-.36-.45-.82-.8-1.35-1.04-.97-.44-2.07-.51-3.09-.2-.98.3-1.83.91-2.43 1.74-.82.1-1.6.45-2.25 1-.89.75-1.46 1.8-1.63 2.95-.5.18-.96.46-1.35.83-.8.76-1.29 1.79-1.38 2.89-.09 1.1.23 2.19.89 3.07.2.9.67 1.7 1.34 2.31.38.34.84.6 1.33.76.04.5.19 1 .44 1.45.48.87 1.24 1.54 2.16 1.9.92.37 1.94.4 2.88.1.36.45.82.8 1.35 1.04.97.44 2.07.51 3.09.2.98-.3 1.83-.91 2.43-1.74.82-.1 1.6-.45 2.25-1 .89-.75 1.46-1.8 1.63-2.95.5-.18.96-.46 1.35-.83.8-.76 1.29-1.79 1.38-2.89.09-1.1-.23-2.19-.89-3.07zm-8.5 10.6c-1.3 0-2.52-.5-3.44-1.42l.96-.96c.67.67 1.56 1.03 2.48 1.03 1.93 0 3.5-1.57 3.5-3.5v-1.15l1.04-.6c.92-.53 1.46-1.5 1.46-2.55 0-.74-.27-1.44-.76-1.98l.96-.96c.74.82 1.15 1.88 1.15 2.94 0 1.58-.82 3.04-2.2 3.84l-.39.23v2.87c0 2.68-2.18 4.86-4.86 4.86zM4.65 13.9c-.27-.74-.27-1.56 0-2.3l.96.96c-.1.44-.07.9.09 1.3.38.98 1.2 1.69 2.22 1.93l.36.08v1.2l-1.04.6c-1.37.79-2.2 2.26-2.2 3.83v.8l-.96-.96c-.46-.86-.59-1.84-.36-2.79.23-.95.83-1.76 1.65-2.26l.39-.23-.11-.47zm1.6-6.1c.74-.82 1.8-1.32 2.9-1.4l-.15 1.35c-.75.05-1.47.4-1.98.96-.67.74-.94 1.76-.73 2.72l.1.46-1.04.6c-.73.42-1.3 1.05-1.63 1.82l-.96-.96c.45-1.05 1.22-1.9 2.21-2.45l.39-.23.1-.47c.23-.95.83-1.76 1.65-2.26zm8.85-2.55c1.3 0 2.52.5 3.44 1.42l-.96.96c-.67-.67-1.56-1.03-2.48-1.03-1.93 0-3.5 1.57-3.5 3.5v1.15l-1.04.6c-.92.53-1.46 1.5-1.46 2.55 0 .74.27 1.44.76 1.98l-.96.96c-.74-.82-1.15-1.88-1.15-2.94 0-1.58.82-3.04 2.2-3.84l.39-.23v-2.87c0-2.68 2.18-4.86 4.86-4.86z" />
  </svg>
);

export const GeminiIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C12 7.523 7.523 12 2 12C7.523 12 12 16.477 12 22C12 16.477 16.477 12 22 12C16.477 12 12 7.523 12 2Z" />
    <path
      d="M18.5 3.5C18.5 5.433 16.933 7 15 7C16.933 7 18.5 8.567 18.5 10.5C18.5 8.567 20.067 7 22 7C20.067 7 18.5 5.433 18.5 3.5Z"
      opacity="0.85"
    />
  </svg>
);

export const ClaudeIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.5a1.5 1.5 0 0 1 1.5 1.5v3.25a1.5 1.5 0 0 1-3 0V4A1.5 1.5 0 0 1 12 2.5ZM5.28 5.28a1.5 1.5 0 0 1 2.12 0l2.3 2.3a1.5 1.5 0 1 1-2.12 2.12l-2.3-2.3a1.5 1.5 0 0 1 0-2.12ZM18.72 5.28a1.5 1.5 0 0 1 0 2.12l-2.3 2.3a1.5 1.5 0 1 1-2.12-2.12l2.3-2.3a1.5 1.5 0 0 1 2.12 0ZM2.5 12a1.5 1.5 0 0 1 1.5-1.5h3.25a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1-1.5-1.5ZM16.75 10.5a1.5 1.5 0 0 1 0 3H20a1.5 1.5 0 0 1 0-3h-3.25ZM7.4 14.3a1.5 1.5 0 0 1 2.12 2.12l-2.3 2.3a1.5 1.5 0 0 1-2.12-2.12l2.3-2.3ZM16.6 14.3a1.5 1.5 0 0 1 2.12 0l2.3 2.3a1.5 1.5 0 1 1-2.12 2.12l-2.3-2.3a1.5 1.5 0 0 1 0-2.12ZM12 16.75a1.5 1.5 0 0 1 1.5 1.5V21.5a1.5 1.5 0 0 1-3 0v-3.25a1.5 1.5 0 0 1 1.5-1.5Z" />
  </svg>
);

export const GrokIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// ============================================================================
// Props & Interfaces
// ============================================================================

export interface PrompteoPromptDetailProps {
  prompt: PrompteoPrompt;
  isSaved?: boolean;
  onToggleSave?: (id: number) => void;
  onPromptCopied?: (id: number) => void;
  onBack?: () => void;
  isModal?: boolean;
}

export const DEFAULT_NEGATIVE_PROMPT =
  'blurry, low quality, distorted anatomy, extra limbs, watermark, oversaturated, pixelated, bad proportions, grain, artifacts, deformed, cropped, text, error';

// ============================================================================
// Main Component: PrompteoPromptDetail
// ============================================================================

export const PrompteoPromptDetail: React.FC<PrompteoPromptDetailProps> = ({
  prompt,
  isSaved = false,
  onToggleSave,
  onPromptCopied,
  onBack,
  isModal = false,
}) => {
  // ── States ──
  const [copyCount, setCopyCount] = useState<number>(prompt.copies || 0);
  const [isGenerated, setIsGenerated] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [copiedNegative, setCopiedNegative] = useState<boolean>(false);
  const [showNegative, setShowNegative] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState<string>(prompt.imageUrl);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);

  // ── Prioritized Default AI Tool ──
  const [defaultAiTool, setDefaultAiTool] = useState<'chatgpt' | 'gemini' | 'claude' | 'grok'>(() => {
    try {
      const saved = localStorage.getItem('prompteo_default_ai') || localStorage.getItem('prompteo_selected_tool');
      if (saved === 'gemini' || saved === 'claude' || saved === 'grok' || saved === 'chatgpt') {
        return saved;
      }
    } catch {}
    return 'chatgpt';
  });

  useEffect(() => {
    appStorage.getSelectedTool().then((tool) => {
      if (tool === 'gemini' || tool === 'claude' || tool === 'grok' || tool === 'chatgpt') {
        setDefaultAiTool(tool);
      }
    });
  }, []);

  const aiLaunchTools = useMemo(() => {
    const list: {
      id: 'chatgpt' | 'gemini' | 'claude' | 'grok';
      name: string;
      label: string;
      className: string;
      icon: React.ReactNode;
    }[] = [
      {
        id: 'chatgpt',
        name: 'ChatGPT',
        label: 'Try ChatGPT',
        className: 'prompteo-brand-launcher--chatgpt',
        icon: <ChatGptIcon size={20} />,
      },
      {
        id: 'gemini',
        name: 'Google Gemini',
        label: 'Try Gemini',
        className: 'prompteo-brand-launcher--gemini',
        icon: <GeminiIcon size={20} />,
      },
      {
        id: 'claude',
        name: 'Claude',
        label: 'Claude',
        className: 'prompteo-brand-launcher--claude',
        icon: <ClaudeIcon size={20} />,
      },
      {
        id: 'grok',
        name: 'Grok',
        label: 'Grok',
        className: 'prompteo-brand-launcher--grok',
        icon: <GrokIcon size={18} />,
      },
    ];

    const defaultItem = list.find((item) => item.id === defaultAiTool) || list[0];
    const others = list.filter((item) => item.id !== defaultItem.id);
    return [defaultItem, ...others];
  }, [defaultAiTool]);

  const navigate = useNavigate();
  const { user } = useAuth();
  const [results, setResults] = useState<PromptResult[]>([]);
  const [resultsLoading, setResultsLoading] = useState<boolean>(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadCaption, setUploadCaption] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const timerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const postRevealRef = useRef<HTMLDivElement | null>(null);

  const loadResults = useCallback(async () => {
    if (!prompt?.id) return;
    setResultsLoading(true);
    try {
      const data = await resultsApi.getByPromptId(prompt.id);
      setResults(Array.isArray(data) ? data : []);
    } catch {
      setResults([]);
    } finally {
      setResultsLoading(false);
    }
  }, [prompt?.id]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image file size exceeds 5MB limit.');
      return;
    }

    setUploadFile(file);
    const reader = new FileReader();
    reader.onload = () => setUploadPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async () => {
    if (!uploadFile || !prompt?.id) return;
    if (!user) {
      showToast('Please log in to upload a result.');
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

      showToast('Result uploaded and pending admin approval');

      if (uploadedResult && uploadedResult.id) {
        const newResult: PromptResult = {
          id: uploadedResult.id,
          prompt_id: prompt.id,
          user_id: user?.id ? Number(user.id) : null,
          image_url: uploadedResult.image_url || uploadPreview || '',
          caption: uploadCaption ? uploadCaption.trim() : null,
          creator_handle: creatorHandle ? creatorHandle.replace(/^@/, '') : 'User',
          upvotes: 0,
          has_upvoted: false,
          status: uploadedResult.status || 'pending',
          created_at: new Date().toISOString(),
        };
        setResults((prev) => [newResult, ...prev.filter((r) => r.id !== uploadedResult.id)]);
      }

      setUploadFile(null);
      setUploadPreview(null);
      setUploadCaption('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      console.error('[PrompteoPromptDetail] Upload error:', err);
      const rawMsg = err?.message || '';
      const userMsg = (rawMsg && rawMsg !== 'Failed to fetch')
        ? rawMsg
        : 'Failed to upload result. Please check your network and try again.';
      showToast(userMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleUpvoteResult = async (e: React.MouseEvent, resultId: number) => {
    e.stopPropagation();
    try {
      await resultsApi.upvote(resultId);
      setResults((prev) =>
        prev.map((r) => (r.id === resultId ? { ...r, upvotes: r.upvotes + 1, has_upvoted: true } : r))
      );
      showToast('Upvoted result!');
    } catch {
      showToast('Failed to upvote result.');
    }
  };

  const handleReportResult = async (e: React.MouseEvent, resultId: number) => {
    e.stopPropagation();
    try {
      await resultsApi.report(resultId, 'inappropriate');
      showToast('Result reported for review.');
    } catch {
      showToast('Failed to report result.');
    }
  };

  // Sync image source if prompt changes
  useEffect(() => {
    setImgSrc(prompt.imageUrl);
    setImageLoaded(false);
    setIsGenerated(true);
    setIsGenerating(false);
    setGenerationProgress(0);
    setShowNegative(false);
    setCopiedPrompt(false);
    setUploadFile(null);
    setUploadPreview(null);
    setUploadCaption('');
    setCopyCount(prompt.copies || 0);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, [prompt.id, prompt.imageUrl, prompt.copies]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // ── Circular Loader Generation Handler (Smooth 0% to 100% over 2.5 seconds) ──
  const handleGenerateClick = () => {
    if (isGenerating || isGenerated) return;

    setIsGenerating(true);
    setIsGenerated(false);
    setGenerationProgress(0);

    const startTime = Date.now();
    const duration = 2500; // Exactly 2.5 seconds

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }

    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentPercent = Math.min(Math.floor(progress * 100), 100);
      setGenerationProgress(currentPercent);

      if (progress >= 1) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setGenerationProgress(100);

        // Smooth transition from circular loader to full prompt text
        revealTimerRef.current = window.setTimeout(() => {
          setIsGenerating(false);
          setIsGenerated(true);

          window.setTimeout(() => {
            postRevealRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 80);
        }, 150);
      }
    }, 16);
  };

  // ── Copy to Clipboard Functionality ──
  const copyText = useCallback(
    async (text: string, isNegative = false) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const textArea = document.createElement('textarea');
          textArea.value = text;
          textArea.style.position = 'fixed';
          textArea.style.left = '-9999px';
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }

        if (isNegative) {
          setCopiedNegative(true);
          showToast('Negative prompt copied to clipboard!');
          setTimeout(() => setCopiedNegative(false), 2400);
        } else {
          setCopiedPrompt(true);
          showToast('Copied to clipboard!');
          setTimeout(() => setCopiedPrompt(false), 2500);

          // Authentically record copy in backend & update local counters
          promptApi.copy(prompt.id).catch(() => {});
          setCopyCount((prev) => prev + 1);
          onPromptCopied?.(prompt.id);
        }
        return true;
      } catch {
        showToast('Failed to copy to clipboard.');
        return false;
      }
    },
    [showToast]
  );

  // ── Quick Launch Web Intents ──
  const handleLaunchAI = (platform: 'chatgpt' | 'gemini' | 'claude' | 'grok') => {
    // Copy prompt in parallel without delaying the user-gesture window.open
    copyText(prompt.prompt);

    const encodedPrompt = encodeURIComponent(
      `Please use this prompt to generate high-resolution creative media:\n\n${prompt.prompt}`
    );

    let targetUrl = '';
    let brandName = '';

    switch (platform) {
      case 'chatgpt':
        targetUrl = `https://chatgpt.com/?q=${encodedPrompt}`;
        brandName = 'ChatGPT';
        break;
      case 'gemini':
        targetUrl = `https://gemini.google.com/app`;
        brandName = 'Google Gemini';
        break;
      case 'claude':
        targetUrl = `https://claude.ai/new?q=${encodedPrompt}`;
        brandName = 'Claude';
        break;
      case 'grok':
        targetUrl = `https://x.com/i/grok`;
        brandName = 'Grok';
        break;
    }

    showToast(`Opening ${brandName}... (Prompt copied to clipboard)`);

    // Must open synchronously inside click handler so mobile WebView & browsers do not block it
    const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      const a = document.createElement('a');
      a.href = targetUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const negativePromptText = prompt.negativePrompt || DEFAULT_NEGATIVE_PROMPT;

  return (
    <div className={`prompteo-detail-screen ${isModal ? 'prompteo-detail-screen--modal' : ''}`}>
      {/* ─────────────────────────────────────────────────────────────────
          1. Top Navigation Bar
          Dark theme (#0B0F19), Back Button, Title ("Prompt Preview"),
          Top-right Bookmark/Favorite toggle button
      ────────────────────────────────────────────────────────────────── */}
      <header className="prompteo-detail-nav">
        <button
          type="button"
          className="prompteo-nav-btn prompteo-nav-btn--back"
          onClick={onBack}
          aria-label="Back to previous screen"
          title="Back"
        >
          <IonIcon icon={arrowBackOutline} />
        </button>

        <h1 className="prompteo-nav-title">Prompt Preview</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isModal && (
            <button
              type="button"
              className="prompteo-nav-btn"
              onClick={() => {
                onBack?.();
                navigate(`/prompt/${prompt.id}`);
              }}
              aria-label="Open full prompt page"
              title="Open full page"
            >
              <IonIcon icon={openOutline} />
            </button>
          )}

          <button
            type="button"
            className={`prompteo-nav-btn prompteo-nav-btn--fav ${isSaved ? 'prompteo-nav-btn--fav-active' : ''}`}
            onClick={() => {
              onToggleSave?.(prompt.id);
              showToast(isSaved ? 'Removed from saved collection' : 'Saved to favorites!');
            }}
            aria-label={isSaved ? 'Remove Bookmark' : 'Add Bookmark'}
            title={isSaved ? 'Saved' : 'Bookmark'}
          >
            <IonIcon icon={isSaved ? bookmark : bookmarkOutline} />
          </button>
        </div>
      </header>

      {/* Main Scrollable View */}
      <div className="prompteo-detail-scroll-content">
        <div className="prompteo-detail-inner">
          {/* ─────────────────────────────────────────────────────────────
              2. Media Preview: 9:16 Aspect Ratio with Rounded Corners
              High-res image or video player thumbnail
          ────────────────────────────────────────────────────────────── */}
          <section className="prompteo-media-section" aria-label="Media preview">
            <div className="prompteo-media-frame 9-16-aspect">
              <img
                src={imgSrc}
                alt={prompt.title}
                className={`prompteo-media-image ${imageLoaded ? 'loaded' : 'loading'}`}
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  if (prompt.fallbackUrl && imgSrc !== prompt.fallbackUrl) {
                    setImgSrc(prompt.fallbackUrl);
                  }
                }}
              />

              {/* Overlay Gradient Vignette */}
              <div className="prompteo-media-vignette" />

              {/* Video Player Thumbnail Features */}
              {prompt.isVideo && (
                <div className="prompteo-video-overlay-center">
                  <div className="prompteo-video-play-disc" aria-label="Video preview">
                    <IonIcon icon={play} className="prompteo-video-play-icon" />
                  </div>
                  <span className="prompteo-video-indicator-pill">
                    {prompt.videoDuration || '0:15'} &bull; AI Video
                  </span>
                </div>
              )}

              {/* Top Media Tags */}
              <div className="prompteo-media-top-chips">
                <span className="prompteo-media-chip prompteo-media-chip--cat">
                  {prompt.category.replace(/[🔥🎬]/g, '').trim()}
                </span>
                <span className="prompteo-media-chip prompteo-media-chip--model">
                  {prompt.model}
                </span>
              </div>

              {/* Bottom Details On Card */}
              <div className="prompteo-media-bottom-meta">
                <span className="prompteo-media-ratio-badge">
                  {prompt.videoAspectRatio || prompt.aspectRatio || '9:16'} {prompt.isVideo ? 'VIDEO' : 'HD'}
                </span>
                <span className="prompteo-media-copies-badge">
                  <IonIcon icon={sparkles} />
                  {copyCount.toLocaleString()} {copyCount === 1 ? 'use' : 'uses'}
                </span>
              </div>
            </div>

            {/* Prompt Title & Category Header */}
            <div className="prompteo-title-container">
              <h2 className="prompteo-main-title">{prompt.title}</h2>
              {prompt.tags && prompt.tags.length > 0 && (
                <div className="prompteo-tag-row">
                  {prompt.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="prompteo-meta-tag prompteo-meta-tag--interactive"
                      onClick={() => {
                        onBack?.();
                        navigate(`/search?q=${encodeURIComponent(tag)}`);
                      }}
                      title={`Filter by #${tag}`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Video-specific prompt attributes (PixPrompt & PromptPix Style) */}
          {prompt.isVideo && (
            <section className="prompteo-video-specs-card animate-fade-in" aria-label="AI Video Generation Specifications">
              <div className="prompteo-video-specs-header">
                <div className="prompteo-video-specs-title-row">
                  <div className="prompteo-video-spec-icon-badge">
                    <IonIcon icon={videocam} />
                  </div>
                  <div>
                    <h3 className="prompteo-video-specs-title">Video Generation Parameters</h3>
                    <span className="prompteo-video-specs-subtitle">PixPrompt AI video attributes</span>
                  </div>
                </div>
                <span className="prompteo-video-badge-pill">
                  <IonIcon icon={play} />
                  <span>{prompt.videoDuration || '0:12'}</span>
                </span>
              </div>

              <div className="prompteo-video-specs-grid">
                {/* 1. Camera Motion */}
                <div className="prompteo-video-spec-item">
                  <span className="prompteo-spec-label">
                    <IonIcon icon={videocamOutline} />
                    Camera Motion
                  </span>
                  <span className="prompteo-spec-value">
                    {prompt.cameraMotion || 'Dynamic 60fps Drone Motion'}
                  </span>
                </div>

                {/* 2. Aspect Ratio */}
                <div className="prompteo-video-spec-item">
                  <span className="prompteo-spec-label">
                    <IonIcon icon={filmOutline} />
                    Aspect Ratio
                  </span>
                  <span className="prompteo-spec-value">
                    <span className="prompteo-spec-ratio-tag">
                      {prompt.videoAspectRatio || prompt.aspectRatio || '9:16'}
                    </span>
                    {(prompt.videoAspectRatio || prompt.aspectRatio) === '16:9' ? 'Widescreen' : 'Vertical Video'}
                  </span>
                </div>

                {/* 3. Style / Engine */}
                <div className="prompteo-video-spec-item">
                  <span className="prompteo-spec-label">
                    <IonIcon icon={sparkles} />
                    Visual Style
                  </span>
                  <span className="prompteo-spec-value">
                    {prompt.style || 'Cinematic Photorealism (Unreal 5)'}
                  </span>
                </div>

                {/* 4. Generation Seed with 1-click copy */}
                <div className="prompteo-video-spec-item">
                  <span className="prompteo-spec-label">
                    <span>Seed Number</span>
                  </span>
                  <div className="prompteo-spec-seed-wrap">
                    <span className="prompteo-spec-seed-code">
                      {prompt.seed || '7492019'}
                    </span>
                    <button
                      type="button"
                      className="prompteo-spec-copy-btn"
                      onClick={() => copyText(String(prompt.seed || '7492019'))}
                      title="Copy Seed to clipboard"
                      aria-label="Copy Seed"
                    >
                      <IonIcon icon={copyOutline} />
                    </button>
                  </div>
                </div>

                {/* 5. Framerate */}
                <div className="prompteo-video-spec-item">
                  <span className="prompteo-spec-label">Framerate</span>
                  <span className="prompteo-spec-value">
                    {prompt.fps || '60 FPS'} Ultra-Smooth
                  </span>
                </div>

                {/* 6. Video Model */}
                <div className="prompteo-video-spec-item">
                  <span className="prompteo-spec-label">AI Video Engine</span>
                  <span className="prompteo-spec-value prompteo-spec-value--highlight">
                    {prompt.model}
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* ─────────────────────────────────────────────────────────────
              3. Interactive Generation Trigger & Circular Spinner Loader:
              - Pre-generation: Primary "Generate AI Prompt" button (prompt concealed)
              - Clicking replaces card content with centered circular progress spinner
              - Smooth 0% to 100% counter inside the circle over 2.5 seconds
              - Dynamic text beneath: "Synthesizing master prompt..."
              - Once loader hits 100%, smoothly transitions to reveal the full prompt,
                copy button, AI launchers, and native ad banner.
          ────────────────────────────────────────────────────────────── */}
          {!isGenerated && (
            <section className="prompteo-trigger-section" aria-label="Generate AI prompt">
              <div className={`prompteo-trigger-box ${isGenerating ? 'prompteo-trigger-box--loading' : ''}`}>
                <div className="prompteo-trigger-glow" />

                {!isGenerating ? (
                  <div className="prompteo-pre-gen-content">
                    <div className="prompteo-lock-badge">
                      <IonIcon icon={sparkles} />
                      <span>AI Synthesizer Ready</span>
                    </div>

                    <p className="prompteo-pre-gen-desc">
                      Extract composition weights, camera specifications, lighting nuances, and full token hierarchy.
                    </p>

                    <button
                      type="button"
                      className="prompteo-btn-generate"
                      onClick={handleGenerateClick}
                      aria-label="Generate AI Prompt"
                    >
                      <span className="prompteo-btn-generate-glow" />
                      <IonIcon icon={sparkles} className="prompteo-btn-sparkle-icon" />
                      <span className="prompteo-btn-text">Generate AI Prompt</span>
                    </button>
                  </div>
                ) : (
                  <div className="prompteo-circular-loader-wrap" role="status" aria-live="polite">
                    <div className="prompteo-spinner-container">
                      <svg className="prompteo-spinner-svg" width="120" height="120" viewBox="0 0 120 120">
                        <defs>
                          <linearGradient id="prompteoSpinnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#A855F7" />
                            <stop offset="50%" stopColor="#8B5CF6" />
                            <stop offset="100%" stopColor="#3B82F6" />
                          </linearGradient>
                        </defs>
                        {/* Single dynamic progress circle with purple-blue glow */}
                        <circle
                          className="prompteo-spinner-progress"
                          cx="60"
                          cy="60"
                          r="48"
                          fill="none"
                          stroke="url(#prompteoSpinnerGrad)"
                          strokeWidth="6"
                          strokeLinecap={generationProgress > 0 ? 'round' : 'butt'}
                          strokeDasharray={301.6}
                          strokeDashoffset={301.6 - (generationProgress / 100) * 301.6}
                          transform="rotate(-90 60 60)"
                        />
                      </svg>
                      {/* Smooth percentage counter inside circle */}
                      <div className="prompteo-spinner-counter-box">
                        <span className="prompteo-spinner-percent">{generationProgress}%</span>
                      </div>
                    </div>

                    {/* Dynamic text beneath */}
                    <p className="prompteo-spinner-status-text">
                      Synthesizing master prompt...
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          {isGenerated && (
            <section
              ref={postRevealRef}
              className="prompteo-post-generation-section animate-fade-in"
              aria-label="Generated AI Prompt Details"
            >
              {/* Success Badge */}
              <div className="prompteo-synthesis-success-badge animate-fade-in">
                <IonIcon icon={shieldCheckmarkOutline} />
                <span>Prompt Synthesized Successfully &bull; 8K Master Quality</span>
              </div>

              {/* Main Revealed Prompt Card Container */}
              <div className="prompteo-revealed-card">
                <div className="prompteo-revealed-header">
                  <span className="prompteo-revealed-label">
                    <IonIcon icon={sparkles} />
                    Complete AI Prompt
                  </span>
                  <span className="prompteo-revealed-meta">
                    {prompt.prompt.split(' ').length} words
                  </span>
                </div>

                {/* Full Prompt Text */}
                <div className="prompteo-revealed-text-box">
                  <p className="prompteo-revealed-text">
                    {prompt.prompt}
                  </p>
                </div>

                {/* Primary Copy Prompt Button with Clipboard Feedback */}
                <button
                  type="button"
                  className={`prompteo-btn-copy-primary animate-fade-in ${copiedPrompt ? 'prompteo-btn-copy-primary--copied' : ''}`}
                  onClick={() => copyText(prompt.prompt)}
                  aria-label={copiedPrompt ? 'Copied to clipboard!' : 'Copy Prompt'}
                >
                  <IonIcon icon={copiedPrompt ? checkmarkOutline : copyOutline} />
                  <span>{copiedPrompt ? 'Copied to clipboard!' : 'Copy Prompt'}</span>
                </button>
              </div>

              {/* ─────────────────────────────────────────────────────────
                  Revealed Action Group:
                  - Optional Negative Prompt collapsible box
                  - Quick-Launch Action Row (ChatGPT, Gemini, Claude, Grok)
                  - Native Monetization Banner Ad
              ────────────────────────────────────────────────────────── */}
              <div className="prompteo-revealed-actions-group animate-fade-in">
                  {/* Optional Negative Prompt Collapsible Box */}
                  <div className="prompteo-negative-accordion">
                    <button
                      type="button"
                      className="prompteo-negative-toggle-btn"
                      onClick={() => setShowNegative((prev) => !prev)}
                      aria-expanded={showNegative}
                      aria-controls="prompteo-negative-content"
                    >
                      <div className="prompteo-negative-toggle-title">
                        <span className="prompteo-negative-pill">Negative Prompt</span>
                        <span className="prompteo-negative-subtitle">What to exclude / avoid</span>
                      </div>
                      <IonIcon
                        icon={showNegative ? chevronUpOutline : chevronDownOutline}
                        className="prompteo-chevron-icon"
                      />
                    </button>

                    {showNegative && (
                      <div
                        id="prompteo-negative-content"
                        className="prompteo-negative-body animate-slide-down"
                      >
                        <p className="prompteo-negative-text">{negativePromptText}</p>
                        <button
                          type="button"
                          className={`prompteo-btn-copy-secondary ${copiedNegative ? 'prompteo-btn-copy-secondary--copied' : ''}`}
                          onClick={() => copyText(negativePromptText, true)}
                        >
                          <IonIcon icon={copiedNegative ? checkmarkOutline : copyOutline} />
                          <span>{copiedNegative ? 'Copied Negative Prompt!' : 'Copy Negative Prompt'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quick-Launch Action Row */}
                  <div className="prompteo-quick-launch-block">
                    <div className="prompteo-quick-launch-header">
                      <div className="prompteo-quick-launch-title-wrap">
                        <span className="prompteo-quick-launch-title">Quick Launch with Prompt</span>
                        <span className="prompteo-quick-launch-default-hint">
                          Default: <strong>{aiLaunchTools[0]?.name}</strong>
                        </span>
                      </div>
                      <span className="prompteo-quick-launch-hint">Copies &amp; opens model</span>
                    </div>

                    <div className="prompteo-action-row">
                      {aiLaunchTools.map((tool) => {
                        const isDefault = tool.id === defaultAiTool;
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            className={`prompteo-brand-launcher ${tool.className} ${isDefault ? 'prompteo-brand-launcher--default' : ''}`}
                            onClick={() => handleLaunchAI(tool.id)}
                            title={`Launch ${tool.name} with this prompt${isDefault ? ' (Default AI Tool)' : ''}`}
                          >
                            {isDefault && (
                              <span className="prompteo-brand-badge-default">Default</span>
                            )}
                            <div className="prompteo-brand-icon-wrap">
                              {tool.icon}
                            </div>
                            <span className="prompteo-brand-name">{tool.label}</span>
                            <IonIcon icon={openOutline} className="prompteo-brand-external" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Monetization Mockup: Native Banner Ad */}
                  <aside className="prompteo-native-ad-container" aria-label="Sponsored recommendation">
                    <div className="prompteo-native-ad-card">
                      <div className="prompteo-ad-header">
                        <span className="prompteo-ad-badge">Ad &bull; Sponsored</span>
                        <span className="prompteo-ad-info-icon" title="Promoted placement">
                          <IonIcon icon={informationCircleOutline} />
                        </span>
                      </div>

                      <div className="prompteo-ad-body">
                        <div className="prompteo-ad-creative-wrap">
                          <div className="prompteo-ad-icon-box">
                            <IonIcon icon={sparkles} />
                          </div>
                          <div className="prompteo-ad-text-group">
                            <div className="prompteo-ad-headline-row">
                              <h4 className="prompteo-ad-title">DreamPix Pro: Ultra AI Suite</h4>
                              <span className="prompteo-ad-verified-tag">PRO</span>
                            </div>
                            <p className="prompteo-ad-desc">
                              Generate unlimited Midjourney v6 &amp; Sora 4K prompt blueprints with 1-click cloud sync.
                            </p>
                            <div className="prompteo-ad-ratings">
                              <span className="prompteo-ad-stars">
                                <IonIcon icon={star} />
                                <IonIcon icon={star} />
                                <IonIcon icon={star} />
                                <IonIcon icon={star} />
                                <IonIcon icon={star} />
                              </span>
                              <span className="prompteo-ad-rating-num">4.9 &bull; 120k+ Creators</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="prompteo-ad-cta-btn"
                          onClick={() => showToast('DreamPix Pro: Trial unlocked!')}
                        >
                          <span>Upgrade Now</span>
                        </button>
                      </div>
                    </div>
                  </aside>

                  {/* ─────────────────────────────────────────────────────────────
                      Results Gallery Section
                  ────────────────────────────────────────────────────────────── */}
                  <section className="prompteo-results-section" aria-label="Community results">
                    <div className="prompteo-results-header">
                      <div className="prompteo-results-title-group">
                        <IonIcon icon={imagesOutline} className="prompteo-results-icon" />
                        <h3 className="prompteo-results-title">Community Results</h3>
                      </div>
                      {results.length > 0 && (
                        <span className="prompteo-results-badge">
                          {results.length} {results.length === 1 ? 'Result' : 'Results'}
                        </span>
                      )}
                    </div>

                    {resultsLoading ? (
                      <div className="prompteo-results-loading">Loading results...</div>
                    ) : results.length > 0 ? (
                      <div className="prompteo-results-grid">
                        {results.map((res) => (
                          <div key={res.id} className="prompteo-result-card">
                            <img
                              src={getValidImageUrl(res.image_url) || res.image_url}
                              alt={res.caption || `Result by ${res.creator_handle}`}
                              loading="lazy"
                            />
                            <div className="prompteo-result-card-info">
                              <div className="prompteo-result-card-handle" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                <span>@{res.creator_handle}</span>
                                {res.status === 'pending' && (
                                  <span style={{ fontSize: '10px', background: 'rgba(234, 179, 8, 0.15)', color: '#facc15', border: '1px solid rgba(234, 179, 8, 0.35)', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>
                                    Pending Approval
                                  </span>
                                )}
                              </div>
                              {res.caption && (
                                <div className="prompteo-result-card-caption">{res.caption}</div>
                              )}
                              <div className="prompteo-result-card-actions">
                                <button
                                  type="button"
                                  className={`prompteo-result-upvote-btn ${res.has_upvoted ? 'active' : ''}`}
                                  onClick={(e) => handleUpvoteResult(e, res.id)}
                                  disabled={res.has_upvoted}
                                >
                                  <IonIcon icon={thumbsUpOutline} />
                                  <span>{res.upvotes}</span>
                                </button>
                                <button
                                  type="button"
                                  className="prompteo-result-report-btn"
                                  onClick={(e) => handleReportResult(e, res.id)}
                                  title="Report result"
                                >
                                  <IonIcon icon={flagOutline} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="prompteo-results-empty">
                        <IonIcon icon={imagesOutline} />
                        <p>No results shared yet. Try this prompt and upload your output!</p>
                      </div>
                    )}

                    {/* Upload Result Box */}
                    <div className="prompteo-upload-result-box">
                      {uploadPreview ? (
                        <div className="prompteo-upload-preview-area">
                          <div className="prompteo-upload-preview-card">
                            <img src={uploadPreview} alt="Upload preview" />
                            <div className="prompteo-upload-preview-meta">
                              <span className="name">{uploadFile?.name}</span>
                              <span className="size">
                                {uploadFile ? `${(uploadFile.size / 1024).toFixed(1)} KB` : ''}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="prompteo-upload-remove-btn"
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

                          <input
                            type="text"
                            className="prompteo-upload-caption-input"
                            value={uploadCaption}
                            onChange={(e) => setUploadCaption(e.target.value)}
                            placeholder="Add a caption (optional)..."
                            maxLength={200}
                          />

                          <button
                            type="button"
                            className="prompteo-upload-submit-btn"
                            onClick={handleUploadSubmit}
                            disabled={uploading}
                          >
                            <IonIcon icon={cloudUploadOutline} />
                            <span>{uploading ? 'Uploading...' : 'Post Result'}</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="prompteo-upload-trigger-btn"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <IonIcon icon={cloudUploadOutline} />
                          <span>Upload Result</span>
                        </button>
                      )}

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleFileSelect}
                      />
                    </div>
                  </section>
                </div>
            </section>
          )}
        </div>
      </div>

      {/* Floating Feedback Notification Toast */}
      {toastMessage && (
        <div className="prompteo-feedback-toast" role="alert">
          <IonIcon icon={checkmarkOutline} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default PrompteoPromptDetail;
