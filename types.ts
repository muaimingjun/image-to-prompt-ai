
export type ModelType = 'general' | 'flux' | 'midjourney' | 'sd' | 'douyin';

export type LLMModel = 'gemini-2.5-flash' | 'gemini-3-pro-preview';
export type ImageGenModel = 'gemini-3-pro-image-preview' | 'gemini-2.5-flash-image' | 'imagen-4.0-generate-001';

export interface PromptResult {
  prompt: string;
  negative_prompt?: string;
  tags: string[];
  description: string;
  description_zh: string;
  art_style: string;
  medium: string;
}

export interface AnalysisState {
  isLoading: boolean;
  error: string | null;
  result: PromptResult | null;
}

export type HistoryType = 'image' | 'video' | 'text' | 'douyin_plan';

export interface HistoryItem {
  id: string;
  timestamp: number;
  type: HistoryType;
  inputPreview: string; // Base64 (truncated or full) or text input
  fullInputData?: string; // Full Base64 for restoration
  mimeType?: string;
  result: PromptResult | string; // PromptResult for image/video, string for text
  model?: ModelType; // For image restoration
  language?: string;
}