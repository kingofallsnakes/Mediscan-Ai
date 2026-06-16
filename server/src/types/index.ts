export interface UserPayload {
  id: string;
  email: string;
  role: 'doctor' | 'researcher' | 'student' | 'admin';
}

export type UserRole = UserPayload['role'];

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ImageUploadMeta {
  imageType: 'xray' | 'skin' | 'ct' | 'mri';
  patientId?: string;
  metadata?: Record<string, unknown>;
}

export interface AnalysisResult {
  id: string;
  imageId: string;
  analysisType: string;
  predictions: Array<{ class: string; confidence: number }>;
  confidenceScore: number;
  heatmapData?: string;
  attentionMap?: string;
  regionsOfInterest?: Array<{ x: number; y: number; width: number; height: number; label: string }>;
  modelUsed: string;
  modelVersion: string;
  processingTimeMs: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIExplainRequest {
  analysisId: string;
  question?: string;
  model?: string;
}

export interface AIChatRequest {
  messages: ChatMessage[];
  model?: string;
  context?: string;
}
