import { apiClient, buildApiUrl } from './client';
import { ApiResponse } from '../types';

export type AiVideoModel =
  | 'lightricks/ltx-2.5-fast'
  | 'alibaba/wan-2.2-fast'
  | 'bytedance/seedance-2.0-mini'
  | 'kandinskylab/kandinsky-6.0-lite'
  | 'google/veo-3.1-fast'
  | 'kwaivgi/kling-v4.0-flash';

export interface AiVideoGenerateResponse {
  job_id: string;
  status: 'pending' | 'done';
}

export interface AiVideoStatusResponse {
  job_id: string;
  status: 'pending' | 'done' | 'failed';
  message?: string;
}

const buildFileUrl = (jobId: string): string =>
  buildApiUrl(`/ai-video/${encodeURIComponent(jobId)}/file`);

const downloadBlob = async (url: string, filename: string): Promise<void> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('The video could not be downloaded. Please try again.');
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
};

export const aiVideoApi = {
  generate(prompt: string, model: AiVideoModel, duration: number): Promise<ApiResponse<AiVideoGenerateResponse>> {
    return apiClient.post<AiVideoGenerateResponse>('/ai-video', { prompt, model, duration });
  },

  status(jobId: string): Promise<ApiResponse<AiVideoStatusResponse>> {
    return apiClient.get<AiVideoStatusResponse>(`/ai-video/${encodeURIComponent(jobId)}`);
  },

  fileUrl(jobId: string): string {
    return buildFileUrl(jobId);
  },

  async download(jobId: string): Promise<void> {
    await downloadBlob(buildFileUrl(jobId), `prompteo-ai-video-${jobId}.mp4`);
  },
};
