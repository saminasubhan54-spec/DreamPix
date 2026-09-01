import React from 'react';
import { IonIcon } from '@ionic/react';
import { heart, heartOutline } from 'ionicons/icons';
import './FavouriteButton.css';

interface FavouriteButtonProps {
  isFavourited: boolean;
  onClick: () => void;
  size?: 'small' | 'medium' | 'large';
}

const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  isFavourited,
  onClick,
  size = 'medium',
}) => {
  return (
    <button
      className={`favourite-button favourite-button--${size} ${isFavourited ? 'favourite-button--active' : ''}`}
      onClick={onClick}
      aria-label={isFavourited ? 'Remove from favourites' : 'Add to favourites'}
    >
      <IonIcon icon={isFavourited ? heart : heartOutline} />
    </button>
  );
};

export default FavouriteButton;
