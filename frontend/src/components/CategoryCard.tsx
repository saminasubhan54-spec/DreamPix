import React from 'react';
import { IonIcon } from '@ionic/react';
import {
  person, videocam, heart, personCircle, briefcase,
  shirt, cube, calendar, gameController, construct,
  compass, paw, home, image, shareSocial, sparkles,
  create, codeSlash, megaphone, book, colorPalette,
  carSport,
} from 'ionicons/icons';
import { Category } from '../types';
import { useTranslation } from '../i18n/context';
import { getTranslatedCategory } from '../utils/category';
import './CategoryCard.css';

interface CategoryCardProps {
  category: Category;
  onClick?: () => void;
  variant?: 'grid' | 'scroll';
}

const CATEGORY_ICONS: Record<string, string> = {
  'love-couple': heart,
  'girls': person,
  'boys': person,
  'cars': carSport,
  'video-prompts': videocam,
  'cinematic-photography': videocam,
  'realistic-portraits': person,
  'couple-romantic': heart,
  'profile-pictures': personCircle,
  'professional-headshots': briefcase,
  'fashion-editorial': shirt,
  'product-photography': cube,
  'festival-seasonal': calendar,
  'anime-cartoon': gameController,
  '3d-characters': construct,
  'travel-outdoor': compass,
  'pets-animals': paw,
  'interior-architecture': home,
  'wallpapers': image,
  'social-media-content': shareSocial,
  'logos-branding': sparkles,
  'writing': create,
  'coding': codeSlash,
  'marketing': megaphone,
  'education': book,
  'business': briefcase,
  'creative': colorPalette,
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  'love-couple': 'linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%)',
  'girls': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'boys': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'cars': 'linear-gradient(135deg, #ff0844 0%, #ffb199 100%)',
  'video-prompts': 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'cinematic-photography': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'realistic-portraits': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'couple-romantic': 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  'profile-pictures': 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'professional-headshots': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'fashion-editorial': 'linear-gradient(135deg, #f5576c 0%, #ff6a88 100%)',
  'product-photography': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'festival-seasonal': 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'anime-cartoon': 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
  '3d-characters': 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)',
  'travel-outdoor': 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'pets-animals': 'linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)',
  'interior-architecture': 'linear-gradient(135deg, #96fbc4 0%, #f9f586 100%)',
  'wallpapers': 'linear-gradient(135deg, #cd9cf2 0%, #f6f3ff 100%)',
  'social-media-content': 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
  'logos-branding': 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  'writing': 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'coding': 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
  'marketing': 'linear-gradient(135deg, #ff6a88 0%, #ff99ac 100%)',
  'education': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'business': 'linear-gradient(135deg, #c3cfe2 0%, #f5f7fa 100%)',
  'creative': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
};

const DEFAULT_GRADIENT = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
const DEFAULT_ICON = image;

function getCategoryStyle(slug: string) {
  const lower = slug.toLowerCase().replace(/\s+/g, '-');
  for (const [key, val] of Object.entries(CATEGORY_GRADIENTS)) {
    if (lower.includes(key) || key.includes(lower)) return { gradient: val, icon: CATEGORY_ICONS[key] };
  }
  for (const [key, icon] of Object.entries(CATEGORY_ICONS)) {
    if (lower.includes(key) || key.includes(lower)) return { gradient: CATEGORY_GRADIENTS[key], icon };
  }
  return { gradient: DEFAULT_GRADIENT, icon: DEFAULT_ICON };
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onClick, variant = 'grid' }) => {
  const { t } = useTranslation();
  const style = getCategoryStyle(category.slug);
  const cardClassName = variant === 'scroll' ? 'category-card category-card--scroll' : 'category-card';

  return (
    <div
      className={cardClassName}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}
    >
      <div className="category-card-icon" style={{ background: style.gradient }}>
        <IonIcon className="category-card-icon-svg" icon={style.icon} />
      </div>
      <div className="category-card-content">
        <h3 className="category-card-title">{getTranslatedCategory(category.slug || category.name, t)}</h3>
        {category.prompt_count !== undefined && (
          <span className="category-card-count">{category.prompt_count.toLocaleString()} {t('common.prompts')}</span>
        )}
      </div>
    </div>
  );
};

export default CategoryCard;