import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { reportCreateSchema, reportUpdateSchema, paginationSchema } from '../validators/schemas.js';

const router = Router();

router.use(authMiddleware);

/**
 * POST /api/reports
 * Create a new diagnostic report
 */
router.post('/', rbac('doctor', 'researcher', 'admin'), validate(reportCreateSchema), async (req: Request, res: Response) => {
  try {
    const { analysisId, patientId, title, summary, findings, recommendations } = req.body;

    const { data, error } = await supabaseAdmin
      .from('diagnostic_reports')
      .insert({
        created_by: req.user!.id,
        analysis_id: analysisId,
        patient_id: patientId || null,
        title,
        summary: summary || '',
        findings: findings || [],
        recommendations: recommendations || [],
        status: 'draft',
      })
      .select()
      .single();

    if (error) {
      console.error('Create report error:', error);
      return res.status(500).json({ success: false, error: 'Failed to create report' });
    }

    await supabaseAdmin.from('activity_logs').insert({
      user_id: req.user!.id,
      action: 'report_created',
      resource_type: 'diagnostic_reports',
      resource_id: data.id,
    });

    return res.status(201).json({ success: true, data });
  } catch (err) {
    console.error('Create report error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/reports
 * List user's reports
 */
router.get('/', validate(paginationSchema, 'query'), async (req: Request, res: Response) => {
  try {
    const { page, limit, sortOrder } = req.query as any;
    const offset = ((page || 1) - 1) * (limit || 20);

    const { data, error, count } = await supabaseAdmin
      .from('diagnostic_reports')
      .select(`
        *,
        image_analysis(id, analysis_type, confidence_score),
        patients(id, patient_code, age, gender)
      `, { count: 'exact' })
      .eq('created_by', req.user!.id)
      .order('created_at', { ascending: sortOrder === 'asc' })
      .range(offset, offset + (limit || 20) - 1);

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to fetch reports' });
    }

    return res.json({
      success: true,
      data,
      pagination: {
        page: page || 1,
        limit: limit || 20,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / (limit || 20)),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/reports/:id
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('diagnostic_reports')
      .select(`
        *,
        image_analysis(*, medical_images(id, image_type, file_name, file_path)),
        patients(id, patient_code, age, gender),
        clinical_notes(*)
      `)
      .eq('id', req.params.id)
      .eq('created_by', req.user!.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * PATCH /api/reports/:id
 */
router.patch('/:id', validate(reportUpdateSchema), async (req: Request, res: Response) => {
  try {
    const updates: any = {};
    const body = req.body;

    if (body.title) updates.title = body.title;
    if (body.summary !== undefined) updates.summary = body.summary;
    if (body.findings) updates.findings = body.findings;
    if (body.riskAssessment) updates.risk_assessment = body.riskAssessment;
    if (body.recommendations) updates.recommendations = body.recommendations;
    if (body.aiExplanation) updates.ai_explanation = body.aiExplanation;
    if (body.status) updates.status = body.status;

    const { data, error } = await supabaseAdmin
      .from('diagnostic_reports')
      .update(updates)
      .eq('id', req.params.id)
      .eq('created_by', req.user!.id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * DELETE /api/reports/:id
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { error } = await supabaseAdmin
      .from('diagnostic_reports')
      .delete()
      .eq('id', req.params.id)
      .eq('created_by', req.user!.id)
      .eq('status', 'draft');

    if (error) {
      return res.status(400).json({ success: false, error: 'Cannot delete finalized reports' });
    }

    return res.json({ success: true, message: 'Report deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
