import React, { useState, useEffect } from 'react';
import { IonIcon } from '@ionic/react';
import {
  heart, heartOutline, copyOutline, trendingUpOutline,
  trashOutline, createOutline,
} from 'ionicons/icons';
import { Prompt } from '../types';
import { getValidImageUrl } from '../utils/url';
import { getGradientForPrompt, getFallbackImageUrl, getIconForPrompt, DEFAULT_FALLBACK_IMAGE } from '../utils/imageHelper';
import { useTranslation } from '../i18n/context';
import { getTranslatedCategory } from '../utils/category';
import { translatePrompt } from '../utils/promptTranslator';
import './PromptCard.css';

interface PromptCardProps {
  prompt: Prompt;
  isFavourited?: boolean;
  onToggleFavourite?: (id: number) => void;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
  onClick?: () => void;
  variant?: 'default' | 'trending' | 'compact';
  showTrendingBadge?: boolean;
  showStatusBadge?: boolean;
}

const PromptCard: React.FC<PromptCardProps> = ({
  prompt: rawPrompt,
  isFavourited = false,
  onToggleFavourite,
  onEdit,
  onDelete,
  onClick,
  variant = 'default',
  showTrendingBadge = false,
  showStatusBadge = false,
}) => {
  const { t, language } = useTranslation();
  const [imageStage, setImageStage] = useState<'primary' | 'fallback' | 'gradient'>('primary');
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    setImageStage('primary');
  }, [rawPrompt?.image_url, rawPrompt?.id]);

  if (!rawPrompt || typeof rawPrompt !== 'object' || !rawPrompt.id) {
    return null;
  }

  const prompt = translatePrompt(rawPrompt, language, t);
  const gradient = getGradientForPrompt(prompt);
  const iconName = getIconForPrompt(prompt);
  const fallbackUrl = getFallbackImageUrl(prompt);
  const promptImageUrl = getValidImageUrl(prompt.image_url);

  const displayImageUrl = imageStage === 'primary'
    ? (promptImageUrl || fallbackUrl)
    : (imageStage === 'fallback' ? DEFAULT_FALLBACK_IMAGE : fallbackUrl);
  const hasDisplayImage = imageStage !== 'gradient';

  const handleImageError = () => {
    if (imageStage === 'primary') {
      setImageStage('fallback');
    } else {
      setImageStage('gradient');
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if ((onToggleFavourite || onDelete || onEdit) && e.target instanceof HTMLElement) {
      const favButton = e.target.closest('.prompt-card-fav');
      const deleteBtn = e.target.closest('.prompt-card-delete');
      const editBtn = e.target.closest('.prompt-card-edit');
      if (favButton || deleteBtn || editBtn) return;
    }
    onClick?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  };

  const handleMouseDown = () => setIsPressed(true);
  const handleMouseUp = () => setIsPressed(false);
  const handleMouseLeave = () => setIsPressed(false);

  const cardClass = `prompt-card prompt-card--${variant} ${isPressed ? 'prompt-card--pressed' : ''}`;

  const renderStatusBadge = () => {
    const status = prompt.status || 'pending';
    if (status === 'approved' || status === 'published') {
      return <span className="prompt-card-status prompt-card-status--approved">{t('myPrompts.approved')}</span>;
    }
    if (status === 'rejected') {
      return <span className="prompt-card-status prompt-card-status--rejected">{t('myPrompts.rejected')}</span>;
    }
    return <span className="prompt-card-status prompt-card-status--pending">{t('myPrompts.pending')}</span>;
  };

  return (
    <div
      className={cardClass}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
    >
      <div className="prompt-card-image">
        {hasDisplayImage ? (
          <img
            src={displayImageUrl}
            alt={prompt.title}
            onError={handleImageError}
          />
        ) : (
          <div
            className="prompt-card-fallback"
            style={{ background: gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          >
            <IonIcon className="prompt-card-fallback-icon" icon={iconName} />
          </div>
        )}
        <div className="prompt-card-actions">
          {onToggleFavourite && (
            <button
              className="prompt-card-fav"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavourite(prompt.id);
              }}
              aria-label={isFavourited ? t('promptDetail.removedFromFavourites') : t('promptDetail.addedToFavourites')}
            >
              <IonIcon icon={isFavourited ? heart : heartOutline} />
            </button>
          )}
          {onEdit && (
            <button
              className="prompt-card-edit"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(prompt.id);
              }}
              title={t('common.editPrompt')}
              aria-label={t('common.editPrompt')}
            >
              <IonIcon icon={createOutline} />
            </button>
          )}
          {onDelete && (
            <button
              className="prompt-card-delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(prompt.id);
              }}
              title={t('common.deletePrompt')}
              aria-label={t('common.deletePrompt')}
            >
              <IonIcon icon={trashOutline} />
            </button>
          )}
        </div>
        {showTrendingBadge && (
          <div className="prompt-card-trending-badge">
            <IonIcon icon={trendingUpOutline} />
            <span>{t('common.trending')}</span>
          </div>
        )}
        <div className="prompt-card-image-gradient" />
      </div>
      <div className="prompt-card-body">
        <div className="prompt-card-badges">
          {showStatusBadge && renderStatusBadge()}
          {prompt.category_name && (
            <span className="prompt-card-category">{getTranslatedCategory(prompt.category_name, t)}</span>
          )}
          {prompt.difficulty && (
            <span className={`prompt-card-difficulty prompt-card-difficulty--${prompt.difficulty}`}>
              {t(`submitPrompt.${prompt.difficulty}`)}
            </span>
          )}
        </div>
        <h3 className="prompt-card-title">{prompt.title}</h3>
        {variant !== 'compact' && (
          <p className="prompt-card-excerpt">
            {prompt.prompt_body.substring(0, 100)}{prompt.prompt_body.length > 100 ? '...' : ''}
          </p>
        )}
        {prompt.status === 'rejected' && prompt.rejection_reason && (
          <p className="prompt-card-rejection-reason" style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px' }}>
            {t('myPrompts.rejectionReason')}: {prompt.rejection_reason}
          </p>
        )}
        {(prompt.copy_count !== undefined && prompt.copy_count > 0) && (
          <div className="prompt-card-meta">
            <IonIcon icon={copyOutline} />
            <span>{prompt.copy_count.toLocaleString()} {t('common.copies')}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PromptCard;