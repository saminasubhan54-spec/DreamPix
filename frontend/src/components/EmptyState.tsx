import React from 'react';
import { IonIcon } from '@ionic/react';
import { searchOutline, heartOutline, warningOutline, imageOutline, addOutline } from 'ionicons/icons';
import { useTranslation } from '../i18n/context';
import './EmptyState.css';

interface EmptyStateProps {
  type?: 'no-results' | 'no-data' | 'error' | 'no-favourites' | 'no-prompts' | 'no-image';
  title?: string;
  message?: string;
  onAction?: () => void;
  actionLabel?: string;
}

const ICON_MAP = {
  'no-results': searchOutline,
  'no-data': imageOutline,
  error: warningOutline,
  'no-favourites': heartOutline,
  'no-prompts': addOutline,
  'no-image': imageOutline,
} as const;

type EmptyStateType = keyof typeof ICON_MAP;

const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'no-data',
  title,
  message,
  onAction,
  actionLabel,
}) => {
  const { t } = useTranslation();

  const defaults: Record<EmptyStateType, { title: string; message: string }> = {
    'no-results': {
      title: t('emptyState.noResultsTitle'),
      message: t('emptyState.noResultsMessage'),
    },
    'no-data': {
      title: t('emptyState.noDataTitle'),
      message: t('emptyState.noDataMessage'),
    },
    error: {
      title: t('emptyState.errorTitle'),
      message: t('emptyState.errorMessage'),
    },
    'no-favourites': {
      title: t('emptyState.noFavouritesTitle'),
      message: t('emptyState.noFavouritesMessage'),
    },
    'no-prompts': {
      title: t('emptyState.noPromptsTitle'),
      message: t('emptyState.noPromptsMessage'),
    },
    'no-image': {
      title: t('emptyState.noImageTitle'),
      message: t('emptyState.noImageMessage'),
    },
  };

  const config = defaults[type];
  const icon = ICON_MAP[type];

  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <IonIcon className="empty-state-icon-svg" icon={icon} />
      </div>
      <h3 className="empty-state-title">{title || config.title}</h3>
      <p className="empty-state-message">{message || config.message}</p>
      {onAction && actionLabel && (
        <button className="empty-state-action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;