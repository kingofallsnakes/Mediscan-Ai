-- ============================================
-- MediScan AI — Row Level Security Policies
-- Migration 002: RLS Policies
-- ============================================

-- ============================================
-- Helper: Get current user role
-- ============================================
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
    SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================
-- PROFILES RLS
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
    ON profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles"
    ON profiles FOR SELECT
    TO authenticated
    USING (get_user_role() = 'admin');

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Admins can update any profile
CREATE POLICY "Admins can update any profile"
    ON profiles FOR UPDATE
    TO authenticated
    USING (get_user_role() = 'admin');

-- Service role can insert (for trigger)
CREATE POLICY "Service role can insert profiles"
    ON profiles FOR INSERT
    WITH CHECK (true);

-- ============================================
-- PATIENTS RLS
-- ============================================
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Doctors can manage their own patients
CREATE POLICY "Doctors can read own patients"
    ON patients FOR SELECT
    TO authenticated
    USING (auth.uid() = doctor_id);

CREATE POLICY "Doctors can insert patients"
    ON patients FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = doctor_id AND get_user_role() IN ('doctor', 'admin'));

CREATE POLICY "Doctors can update own patients"
    ON patients FOR UPDATE
    TO authenticated
    USING (auth.uid() = doctor_id)
    WITH CHECK (auth.uid() = doctor_id);

CREATE POLICY "Doctors can delete own patients"
    ON patients FOR DELETE
    TO authenticated
    USING (auth.uid() = doctor_id);

-- Admins can read all patients
CREATE POLICY "Admins can read all patients"
    ON patients FOR SELECT
    TO authenticated
    USING (get_user_role() = 'admin');

-- ============================================
-- MEDICAL_IMAGES RLS
-- ============================================
ALTER TABLE medical_images ENABLE ROW LEVEL SECURITY;

-- Users can read their own images
CREATE POLICY "Users can read own images"
    ON medical_images FOR SELECT
    TO authenticated
    USING (auth.uid() = uploaded_by);

-- Users can upload images
CREATE POLICY "Users can insert images"
    ON medical_images FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = uploaded_by);

-- Users can update their own images
CREATE POLICY "Users can update own images"
    ON medical_images FOR UPDATE
    TO authenticated
    USING (auth.uid() = uploaded_by)
    WITH CHECK (auth.uid() = uploaded_by);

-- Users can delete their own images
CREATE POLICY "Users can delete own images"
    ON medical_images FOR DELETE
    TO authenticated
    USING (auth.uid() = uploaded_by);

-- Admins can read all images
CREATE POLICY "Admins can read all images"
    ON medical_images FOR SELECT
    TO authenticated
    USING (get_user_role() = 'admin');

-- ============================================
-- IMAGE_ANALYSIS RLS
-- ============================================
ALTER TABLE image_analysis ENABLE ROW LEVEL SECURITY;

-- Users can read analysis for their own images
CREATE POLICY "Users can read own analysis"
    ON image_analysis FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM medical_images
            WHERE medical_images.id = image_analysis.image_id
            AND medical_images.uploaded_by = auth.uid()
        )
    );

-- Service can insert analysis results
CREATE POLICY "Service can insert analysis"
    ON image_analysis FOR INSERT
    WITH CHECK (true);

-- Admins can read all analyses
CREATE POLICY "Admins can read all analyses"
    ON image_analysis FOR SELECT
    TO authenticated
    USING (get_user_role() = 'admin');

-- ============================================
-- DIAGNOSTIC_REPORTS RLS
-- ============================================
ALTER TABLE diagnostic_reports ENABLE ROW LEVEL SECURITY;

-- Users can read their own reports
CREATE POLICY "Users can read own reports"
    ON diagnostic_reports FOR SELECT
    TO authenticated
    USING (auth.uid() = created_by);

-- Users can create reports
CREATE POLICY "Users can insert reports"
    ON diagnostic_reports FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = created_by AND get_user_role() IN ('doctor', 'researcher', 'admin'));

-- Users can update their own reports
CREATE POLICY "Users can update own reports"
    ON diagnostic_reports FOR UPDATE
    TO authenticated
    USING (auth.uid() = created_by)
    WITH CHECK (auth.uid() = created_by);

-- Users can delete their own draft reports
CREATE POLICY "Users can delete own draft reports"
    ON diagnostic_reports FOR DELETE
    TO authenticated
    USING (auth.uid() = created_by AND status = 'draft');

-- Admins can read all reports
CREATE POLICY "Admins can read all reports"
    ON diagnostic_reports FOR SELECT
    TO authenticated
    USING (get_user_role() = 'admin');

-- ============================================
-- CLINICAL_NOTES RLS
-- ============================================
ALTER TABLE clinical_notes ENABLE ROW LEVEL SECURITY;

-- Authors can manage their own notes
CREATE POLICY "Authors can read own notes"
    ON clinical_notes FOR SELECT
    TO authenticated
    USING (auth.uid() = author_id);

CREATE POLICY "Authors can insert notes"
    ON clinical_notes FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update own notes"
    ON clinical_notes FOR UPDATE
    TO authenticated
    USING (auth.uid() = author_id)
    WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can delete own notes"
    ON clinical_notes FOR DELETE
    TO authenticated
    USING (auth.uid() = author_id);

-- ============================================
-- RESEARCH_DATASETS RLS
-- ============================================
ALTER TABLE research_datasets ENABLE ROW LEVEL SECURITY;

-- Owners can manage their datasets
CREATE POLICY "Owners can read own datasets"
    ON research_datasets FOR SELECT
    TO authenticated
    USING (auth.uid() = owner_id OR is_public = true);

CREATE POLICY "Users can insert datasets"
    ON research_datasets FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update own datasets"
    ON research_datasets FOR UPDATE
    TO authenticated
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can delete own datasets"
    ON research_datasets FOR DELETE
    TO authenticated
    USING (auth.uid() = owner_id);

-- ============================================
-- MODEL_PREDICTIONS RLS
-- ============================================
ALTER TABLE model_predictions ENABLE ROW LEVEL SECURITY;

-- Users can read predictions for their images
CREATE POLICY "Users can read own predictions"
    ON model_predictions FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM medical_images
            WHERE medical_images.id = model_predictions.image_id
            AND medical_images.uploaded_by = auth.uid()
        )
    );

-- Service can insert predictions
CREATE POLICY "Service can insert predictions"
    ON model_predictions FOR INSERT
    WITH CHECK (true);

-- Admins can read all predictions
CREATE POLICY "Admins can read all predictions"
    ON model_predictions FOR SELECT
    TO authenticated
    USING (get_user_role() = 'admin');

-- ============================================
-- ACTIVITY_LOGS RLS
-- ============================================
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Users can read own logs
CREATE POLICY "Users can read own logs"
    ON activity_logs FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Service can insert logs
CREATE POLICY "Service can insert logs"
    ON activity_logs FOR INSERT
    WITH CHECK (true);

-- Admins can read all logs
CREATE POLICY "Admins can read all logs"
    ON activity_logs FOR SELECT
    TO authenticated
    USING (get_user_role() = 'admin');

-- ============================================
-- ANALYTICS RLS
-- ============================================
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read analytics
CREATE POLICY "Authenticated users can read analytics"
    ON analytics FOR SELECT
    TO authenticated
    USING (true);

-- Service can insert analytics
CREATE POLICY "Service can insert analytics"
    ON analytics FOR INSERT
    WITH CHECK (true);

-- ============================================
-- SETTINGS RLS
-- ============================================
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Users can manage their own settings
CREATE POLICY "Users can read own settings"
    ON settings FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert own settings"
    ON settings FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings"
    ON settings FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Admins can manage global settings (user_id IS NULL)
CREATE POLICY "Admins can manage global settings"
    ON settings FOR ALL
    TO authenticated
    USING (get_user_role() = 'admin' AND user_id IS NULL);
