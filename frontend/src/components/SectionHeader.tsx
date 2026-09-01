import React from 'react';
import { IonIcon } from '@ionic/react';
import { chevronForward } from 'ionicons/icons';
import './SectionHeader.css';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="section-header">
      <div className="section-header-text">
        <h2 className="section-header-title">{title}</h2>
        {subtitle && <p className="section-header-subtitle">{subtitle}</p>}
      </div>
      {actionLabel && onAction && (
        <button className="section-header-action" onClick={onAction} aria-label={`View all ${title.toLowerCase()}`}>
          <span>{actionLabel}</span>
          <IonIcon icon={chevronForward} className="section-header-arrow" />
        </button>
      )}
    </div>
  );
};

export default SectionHeader;