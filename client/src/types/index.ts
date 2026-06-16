// ============================================
// MediScan AI — TypeScript Types
// ============================================

export type UserRole = 'doctor' | 'researcher' | 'student' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  email: string;
  institution: string;
  specialization: string;
  avatar_url: string;
  bio: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  doctor_id: string;
  patient_code: string;
  age: number | null;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  medical_history: Record<string, unknown>[];
  notes: string;
  created_at: string;
  updated_at: string;
  medical_images?: MedicalImage[];
  diagnostic_reports?: DiagnosticReport[];
}

export type ImageType = 'xray' | 'skin' | 'ct' | 'mri';
export type ImageStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type AnalysisType = 'tb_screening' | 'skin_condition' | 'general_xray';

export interface MedicalImage {
  id: string;
  uploaded_by: string;
  patient_id: string | null;
  image_type: ImageType;
  file_path: string;
  file_name: string;
  file_format: string;
  file_size: number;
  storage_bucket: string;
  metadata: Record<string, unknown>;
  status: ImageStatus;
  created_at: string;
  signedUrl?: string;
  image_analysis?: ImageAnalysis[];
}

export interface Prediction {
  class: string;
  confidence: number;
  rank: number;
}

export interface ImageAnalysis {
  id: string;
  image_id: string;
  analysis_type: AnalysisType;
  predictions: Prediction[];
  confidence_score: number;
  heatmap_data: string | null;
  attention_map: string | null;
  regions_of_interest: RegionOfInterest[];
  model_used: string;
  model_version: string;
  processing_time_ms: number;
  created_at: string;
  imageUrl?: string;
  medical_images?: MedicalImage;
}

export interface RegionOfInterest {
  x: number;
  y: number;
  width: number;
  height: number;
  area?: number;
  attention_score?: number;
  label?: string;
}

export interface DiagnosticReport {
  id: string;
  created_by: string;
  patient_id: string | null;
  analysis_id: string | null;
  title: string;
  summary: string;
  findings: Record<string, unknown>[];
  risk_assessment: Record<string, unknown>;
  recommendations: Record<string, unknown>[];
  ai_explanation: string;
  status: 'draft' | 'finalized';
  created_at: string;
  updated_at: string;
  image_analysis?: ImageAnalysis;
  patients?: Patient;
  clinical_notes?: ClinicalNote[];
}

export interface ClinicalNote {
  id: string;
  author_id: string;
  patient_id: string | null;
  report_id: string | null;
  content: string;
  note_type: 'observation' | 'follow_up' | 'referral';
  created_at: string;
  updated_at: string;
}

export interface ResearchDataset {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  dataset_type: string;
  total_samples: number;
  class_distribution: Record<string, number>;
  metadata: Record<string, unknown>;
  is_public: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
  profiles?: { full_name: string; email: string };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminAnalytics {
  usersByRole: Record<string, number>;
  totalImages: number;
  totalAnalyses: number;
  totalReports: number;
  imagesByType: Record<string, number>;
  recentActivity: ActivityLog[];
}

export interface ResearchMetrics {
  totalPredictions: number;
  models: {
    name: string;
    totalPredictions: number;
    averageConfidence: number;
    averageInferenceTimeMs: number;
    classDistribution: Record<string, number>;
  }[];
  averageConfidence: number;
  averageInferenceTime: number;
  classDistribution: Record<string, number>;
}
