import React, { useState, useEffect, useRef } from 'react';
import {
  IonPage, IonContent, IonButton, IonIcon, IonInput, IonTextarea,
  IonSelect, IonSelectOption, IonToast, IonSpinner
} from '@ionic/react';
import { sendOutline, createOutline, closeOutline, cloudUploadOutline, personOutline, logInOutline, personAddOutline } from 'ionicons/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { categoriesApi, submissionsApi, promptsApi } from '../api';
import { Category, Prompt } from '../types';
import { useTranslation } from '../i18n/context';
import { useAuth } from '../context/AuthContext';
import { getTranslatedCategory } from '../utils/category';
import { getValidImageUrl } from '../utils/url';
import Footer from '../components/Footer';
import './SubmitPrompt.css';

const SubmitPrompt: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadedPrompt, setLoadedPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState('success');
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '',
    prompt_body: '',
    negative_prompt: '',
    category_id: '',
    tags: '',
    input_requirement: 'none',
    best_models: '',
    difficulty: 'beginner',
    image_url: '',
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    categoriesApi.getAll(1, 50).then((data) => setCategories(data.items));
  }, []);

  useEffect(() => {
    if (id) {
      const promptId = parseInt(id, 10);
      if (promptId) {
        setInitialLoading(true);
        promptsApi.getById(promptId)
          .then((prompt) => {
            if (prompt) {
              setLoadedPrompt(prompt);
              setForm({
                title: prompt.title || '',
                prompt_body: prompt.prompt_body || '',
                negative_prompt: prompt.negative_prompt || '',
                category_id: prompt.category_id ? String(prompt.category_id) : '',
                tags: prompt.tags || '',
                input_requirement: prompt.input_requirement || 'none',
                best_models: prompt.best_models || '',
                difficulty: prompt.difficulty || 'beginner',
                image_url: prompt.image_url || '',
              });
              if (prompt.image_url) {
                setImagePreview(getValidImageUrl(prompt.image_url) || prompt.image_url);
              }
            }
          })
          .catch(() => {
            setToastMessage('Failed to load prompt for editing');
            setToastColor('danger');
            setShowToast(true);
          })
          .finally(() => setInitialLoading(false));
      }
    }
  }, [id]);

  useEffect(() => {
    if (isEditMode && !initialLoading && !authLoading && loadedPrompt) {
      const isOwner = Boolean(
        (loadedPrompt as any).is_owner ||
        (user?.id && loadedPrompt.user_id && Number(user.id) === Number(loadedPrompt.user_id))
      );
      if (!isOwner) {
        setToastMessage('You can only edit prompts that you created.');
        setToastColor('danger');
        setShowToast(true);
        setTimeout(() => {
          navigate(id ? `/prompt/${id}` : '/', { replace: true });
        }, 1200);
      }
    }
  }, [isEditMode, initialLoading, authLoading, loadedPrompt, user, id, navigate]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) newErrors.title = t('submitPrompt.titleRequired');
    if (!form.prompt_body.trim()) newErrors.prompt_body = t('submitPrompt.bodyRequired');
    if (!form.category_id) newErrors.category_id = t('submitPrompt.categoryRequired');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setToastMessage(t('imageToPrompt.selectImageFile') || 'Please select an image file');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToastMessage('Image size should be less than 5MB');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setImagePreview(result);
      updateField('image_url', result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageUrlChange = (url: string) => {
    updateField('image_url', url);
    setImagePreview(url.trim() ? url.trim() : null);
  };

  const handleRemoveImage = () => {
    updateField('image_url', '');
    setImagePreview(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: form.title.trim(),
        prompt_body: form.prompt_body.trim(),
        negative_prompt: form.negative_prompt.trim() || undefined,
        category_id: parseInt(form.category_id, 10),
        tags: form.tags.trim() || undefined,
        input_requirement: form.input_requirement,
        best_models: form.best_models.trim() || undefined,
        difficulty: form.difficulty,
        image_url: form.image_url.trim() || undefined,
      };

      if (isEditMode && loadedPrompt) {
        const isOwner = Boolean(
          (loadedPrompt as any).is_owner ||
          (user?.id && loadedPrompt.user_id && Number(user.id) === Number(loadedPrompt.user_id))
        );
        if (!isOwner) {
          setToastMessage('You can only edit prompts that you created.');
          setToastColor('danger');
          setShowToast(true);
          setLoading(false);
          return;
        }
      }

      if (isEditMode && id) {
        await promptsApi.updateUserPrompt(parseInt(id, 10), payload);
        setToastMessage('Prompt updated successfully');
      } else {
        await submissionsApi.submit(payload);
        setToastMessage(t('submitPrompt.submittedSuccess'));
      }

      setToastColor('success');
      setShowToast(true);

      setTimeout(() => navigate('/my-prompts'), 1500);
    } catch (err) {
      setToastMessage(err instanceof Error ? err.message : t('submitPrompt.submissionFailed'));
      setToastColor('danger');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  if (initialLoading) {
    return (
      <IonPage>
        <IonContent className="submit-content" fullscreen>
          <div className="text-center py-5" style={{ textAlign: 'center', padding: '100px 0' }}>
            <IonSpinner name="crescent" color="primary" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (!authLoading && !user) {
    return (
      <IonPage>
        <IonContent className="submit-content" fullscreen>
          <div className="submit-container">
            <div className="submit-header">
              <button className="submit-back" onClick={() => navigate(-1)} aria-label={t('common.back')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <div className="submit-header-text">
                <h1 className="submit-page-title">{t('submitPrompt.title')}</h1>
                <p className="submit-page-subtitle">{t('submitPrompt.subtitle')}</p>
              </div>
            </div>

            <div className="submit-hero">
              <div className="submit-hero-icon">
                <IonIcon icon={personOutline} />
              </div>
              <h2 className="submit-title">{t('submitPrompt.guestTitle')}</h2>
              <p className="submit-subtitle">{t('submitPrompt.guestMessage')}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 20px', maxWidth: '300px', margin: '0 auto' }}>
              <IonButton expand="block" fill="solid" onClick={() => navigate('/login')}>
                <IonIcon icon={logInOutline} slot="start" />
                {t('auth.loginBtn')}
              </IonButton>
              <IonButton expand="block" fill="outline" onClick={() => navigate('/register')}>
                <IonIcon icon={personAddOutline} slot="start" />
                {t('auth.registerBtn')}
              </IonButton>
            </div>

            <Footer />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent className="submit-content" fullscreen>
        <div className="submit-container">
          <div className="submit-header">
            <button className="submit-back" onClick={() => navigate(-1)} aria-label={t('common.back')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <div className="submit-header-text">
              <h1 className="submit-page-title">{isEditMode ? 'Edit Prompt' : t('submitPrompt.title')}</h1>
              <p className="submit-page-subtitle">{isEditMode ? 'Update prompt details' : t('submitPrompt.subtitle')}</p>
            </div>
          </div>

          <div className="submit-hero">
            <div className="submit-hero-icon">
              <IonIcon icon={isEditMode ? createOutline : sendOutline} />
            </div>
            <h2 className="submit-title">{isEditMode ? 'Edit Your Prompt' : t('submitPrompt.heroTitle')}</h2>
            <p className="submit-subtitle">{isEditMode ? 'Make changes to your prompt and save updates.' : t('submitPrompt.heroSubtitle')}</p>
          </div>

          <div className="submit-form">
            <div className="form-field">
              <label className="form-label">{t('submitPrompt.titleLabel')}</label>
              <IonInput
                value={form.title}
                onIonInput={(e) => updateField('title', e.detail.value || '')}
                placeholder={t('submitPrompt.titlePlaceholder')}
                className={errors.title ? 'form-input-error' : ''}
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('submitPrompt.bodyLabel')}</label>
              <IonTextarea
                value={form.prompt_body}
                onIonInput={(e) => updateField('prompt_body', e.detail.value || '')}
                placeholder={t('submitPrompt.bodyPlaceholder')}
                rows={5}
                className={errors.prompt_body ? 'form-input-error' : ''}
              />
              {errors.prompt_body && <span className="form-error">{errors.prompt_body}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('submitPrompt.negativeLabel')}</label>
              <IonTextarea
                value={form.negative_prompt}
                onIonInput={(e) => updateField('negative_prompt', e.detail.value || '')}
                placeholder={t('submitPrompt.negativePlaceholder')}
                rows={3}
              />
            </div>

            <div className="form-field">
              <label className="form-label">{t('submitPrompt.imageLabel') || 'COVER IMAGE (OPTIONAL)'}</label>
              {imagePreview ? (
                <div className="submit-image-preview-card">
                  <img src={imagePreview} alt="Cover Preview" className="submit-image-preview" />
                  <div className="submit-image-preview-actions">
                    <button
                      type="button"
                      className="submit-image-change-btn"
                      onClick={() => imageInputRef.current?.click()}
                    >
                      <IonIcon icon={cloudUploadOutline} />
                      <span>Change Image</span>
                    </button>
                    <button
                      type="button"
                      className="submit-image-remove-btn"
                      onClick={handleRemoveImage}
                      aria-label="Remove image"
                    >
                      <IonIcon icon={closeOutline} />
                    </button>
                  </div>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageFileSelect}
                  />
                </div>
              ) : (
                <div className="submit-image-upload-container">
                  <div className="submit-image-dropzone" onClick={() => imageInputRef.current?.click()}>
                    <IonIcon icon={cloudUploadOutline} className="submit-image-icon" />
                    <span className="submit-image-text">{t('submitPrompt.uploadImage') || 'Tap to upload cover image'}</span>
                    <span className="submit-image-subtext">JPG, PNG, WEBP up to 5MB</span>
                  </div>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageFileSelect}
                  />
                  <div className="submit-image-or">
                    <span>OR</span>
                  </div>
                  <IonInput
                    value={form.image_url}
                    onIonInput={(e) => handleImageUrlChange(e.detail.value || '')}
                    placeholder={t('submitPrompt.imageUrlPlaceholder') || 'Paste image URL (https://...)'}
                  />
                </div>
              )}
            </div>

            <div className="form-field">
              <label className="form-label">{t('submitPrompt.categoryLabel')}</label>
              <IonSelect
                value={form.category_id}
                onIonChange={(e) => updateField('category_id', e.detail.value)}
                placeholder={t('submitPrompt.categoryPlaceholder')}
                interface="popover"
                className={errors.category_id ? 'form-input-error' : ''}
              >
                {categories.map((cat) => (
                  <IonSelectOption key={cat.id} value={String(cat.id)}>{getTranslatedCategory(cat.name, t)}</IonSelectOption>
                ))}
              </IonSelect>
              {errors.category_id && <span className="form-error">{errors.category_id}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('submitPrompt.tagsLabel')}</label>
              <IonInput
                value={form.tags}
                onIonInput={(e) => updateField('tags', e.detail.value || '')}
                placeholder={t('submitPrompt.tagsPlaceholder')}
              />
            </div>

            <div className="form-row">
              <div className="form-field form-field-half">
                <label className="form-label">{t('submitPrompt.inputRequirementLabel')}</label>
                <IonSelect value={form.input_requirement} onIonChange={(e) => updateField('input_requirement', e.detail.value)} interface="popover">
                  <IonSelectOption value="none">{t('submitPrompt.textOnly')}</IonSelectOption>
                  <IonSelectOption value="image">{t('submitPrompt.onePhoto')}</IonSelectOption>
                  <IonSelectOption value="both">{t('submitPrompt.twoPhotos')}</IonSelectOption>
                </IonSelect>
              </div>

              <div className="form-field form-field-half">
                <label className="form-label">{t('submitPrompt.difficultyLabel')}</label>
                <IonSelect value={form.difficulty} onIonChange={(e) => updateField('difficulty', e.detail.value)} interface="popover">
                  <IonSelectOption value="beginner">{t('submitPrompt.beginner')}</IonSelectOption>
                  <IonSelectOption value="intermediate">{t('submitPrompt.intermediate')}</IonSelectOption>
                  <IonSelectOption value="advanced">{t('submitPrompt.advanced')}</IonSelectOption>
                </IonSelect>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">{t('submitPrompt.bestModelsLabel')}</label>
              <IonInput
                value={form.best_models}
                onIonInput={(e) => updateField('best_models', e.detail.value || '')}
                placeholder={t('submitPrompt.bestModelsPlaceholder')}
              />
            </div>

            <IonButton
              expand="block"
              className="submit-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              <IonIcon icon={isEditMode ? createOutline : sendOutline} slot="start" />
              {loading
                ? (isEditMode ? 'Updating...' : t('submitPrompt.submitting'))
                : (isEditMode ? 'Update Prompt' : t('submitPrompt.submitForReview'))}
            </IonButton>

            <p className="submit-note">{t('submitPrompt.reviewNote')}</p>
          </div>

          <Footer />
          <div className="submit-bottom-spacer" />
        </div>

        <IonToast isOpen={showToast} message={toastMessage} color={toastColor} duration={3000} onDidDismiss={() => setShowToast(false)} />
      </IonContent>
    </IonPage>
  );
};

export default SubmitPrompt;