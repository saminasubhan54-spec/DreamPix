export function isValidUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed === '') return false;
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return true;
  }
  try {
    new URL(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function getValidImageUrl(url: string | undefined | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (trimmed === '') return null;
  if (!isValidUrl(trimmed)) return null;
  if (trimmed.startsWith('/uploads/')) {
    let backendHost = import.meta.env.VITE_API_URL || '';
    if (!backendHost || backendHost.startsWith('/')) {
      backendHost = 'http://localhost:8000';
    }
    const baseUrl = backendHost.replace(/\/api\/v1\/?$/, '');
    return `${baseUrl}${trimmed}`;
  }
  return trimmed;
}