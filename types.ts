export type ModelType = 'general' | 'flux' | 'midjourney' | 'sd';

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
