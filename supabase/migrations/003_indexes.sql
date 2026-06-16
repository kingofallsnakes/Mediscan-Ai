-- ============================================
-- MediScan AI — Performance Indexes
-- Migration 003: Indexes
-- ============================================

-- Profiles
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON profiles(is_active);

-- Patients
CREATE INDEX IF NOT EXISTS idx_patients_doctor_id ON patients(doctor_id);
CREATE INDEX IF NOT EXISTS idx_patients_patient_code ON patients(patient_code);
CREATE INDEX IF NOT EXISTS idx_patients_created_at ON patients(created_at DESC);

-- Medical Images
CREATE INDEX IF NOT EXISTS idx_medical_images_uploaded_by ON medical_images(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_medical_images_patient_id ON medical_images(patient_id);
CREATE INDEX IF NOT EXISTS idx_medical_images_image_type ON medical_images(image_type);
CREATE INDEX IF NOT EXISTS idx_medical_images_status ON medical_images(status);
CREATE INDEX IF NOT EXISTS idx_medical_images_created_at ON medical_images(created_at DESC);

-- Image Analysis
CREATE INDEX IF NOT EXISTS idx_image_analysis_image_id ON image_analysis(image_id);
CREATE INDEX IF NOT EXISTS idx_image_analysis_analysis_type ON image_analysis(analysis_type);
CREATE INDEX IF NOT EXISTS idx_image_analysis_model_used ON image_analysis(model_used);
CREATE INDEX IF NOT EXISTS idx_image_analysis_created_at ON image_analysis(created_at DESC);

-- Diagnostic Reports
CREATE INDEX IF NOT EXISTS idx_diagnostic_reports_created_by ON diagnostic_reports(created_by);
CREATE INDEX IF NOT EXISTS idx_diagnostic_reports_patient_id ON diagnostic_reports(patient_id);
CREATE INDEX IF NOT EXISTS idx_diagnostic_reports_analysis_id ON diagnostic_reports(analysis_id);
CREATE INDEX IF NOT EXISTS idx_diagnostic_reports_status ON diagnostic_reports(status);
CREATE INDEX IF NOT EXISTS idx_diagnostic_reports_created_at ON diagnostic_reports(created_at DESC);

-- Clinical Notes
CREATE INDEX IF NOT EXISTS idx_clinical_notes_author_id ON clinical_notes(author_id);
CREATE INDEX IF NOT EXISTS idx_clinical_notes_patient_id ON clinical_notes(patient_id);
CREATE INDEX IF NOT EXISTS idx_clinical_notes_report_id ON clinical_notes(report_id);
CREATE INDEX IF NOT EXISTS idx_clinical_notes_note_type ON clinical_notes(note_type);

-- Research Datasets
CREATE INDEX IF NOT EXISTS idx_research_datasets_owner_id ON research_datasets(owner_id);
CREATE INDEX IF NOT EXISTS idx_research_datasets_dataset_type ON research_datasets(dataset_type);
CREATE INDEX IF NOT EXISTS idx_research_datasets_is_public ON research_datasets(is_public);

-- Model Predictions
CREATE INDEX IF NOT EXISTS idx_model_predictions_image_id ON model_predictions(image_id);
CREATE INDEX IF NOT EXISTS idx_model_predictions_model_name ON model_predictions(model_name);
CREATE INDEX IF NOT EXISTS idx_model_predictions_predicted_class ON model_predictions(predicted_class);
CREATE INDEX IF NOT EXISTS idx_model_predictions_created_at ON model_predictions(created_at DESC);

-- Activity Logs
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_activity_logs_resource_type ON activity_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- Analytics
CREATE INDEX IF NOT EXISTS idx_analytics_metric_name ON analytics(metric_name);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON analytics(date DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_dimension ON analytics(dimension, dimension_value);

-- Settings
CREATE INDEX IF NOT EXISTS idx_settings_user_id ON settings(user_id);
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);
