import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { patientCreateSchema, clinicalNoteSchema, paginationSchema } from '../validators/schemas.js';

const router = Router();

router.use(authMiddleware);

// ---- PATIENTS ----

router.post('/', rbac('doctor', 'admin'), validate(patientCreateSchema), async (req: Request, res: Response) => {
  try {
    const { patientCode, age, gender, medicalHistory, notes } = req.body;

    const { data, error } = await supabaseAdmin
      .from('patients')
      .insert({
        doctor_id: req.user!.id,
        patient_code: patientCode,
        age: age || null,
        gender: gender || null,
        medical_history: medicalHistory || [],
        notes: notes || '',
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ success: false, error: 'Patient code already exists' });
      }
      return res.status(500).json({ success: false, error: 'Failed to create patient' });
    }

    return res.status(201).json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.get('/', validate(paginationSchema, 'query'), async (req: Request, res: Response) => {
  try {
    const { page, limit } = req.query as any;
    const offset = ((page || 1) - 1) * (limit || 20);

    const { data, error, count } = await supabaseAdmin
      .from('patients')
      .select('*', { count: 'exact' })
      .eq('doctor_id', req.user!.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + (limit || 20) - 1);

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to fetch patients' });
    }

    return res.json({
      success: true,
      data,
      pagination: { page: page || 1, limit: limit || 20, total: count || 0 },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('patients')
      .select(`
        *,
        medical_images(id, image_type, status, created_at),
        diagnostic_reports(id, title, status, created_at)
      `)
      .eq('id', req.params.id)
      .eq('doctor_id', req.user!.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ---- CLINICAL NOTES ----

router.post('/:patientId/notes', validate(clinicalNoteSchema), async (req: Request, res: Response) => {
  try {
    const { content, noteType, reportId } = req.body;

    const { data, error } = await supabaseAdmin
      .from('clinical_notes')
      .insert({
        author_id: req.user!.id,
        patient_id: req.params.patientId,
        report_id: reportId || null,
        content,
        note_type: noteType || 'observation',
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to create note' });
    }

    return res.status(201).json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.get('/:patientId/notes', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('clinical_notes')
      .select('*')
      .eq('patient_id', req.params.patientId)
      .eq('author_id', req.user!.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to fetch notes' });
    }

    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
