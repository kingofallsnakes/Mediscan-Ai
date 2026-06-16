import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { uploadMiddleware } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { imageUploadSchema, paginationSchema } from '../validators/schemas.js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * POST /api/images/upload
 * Upload a medical image to Supabase Storage
 */
router.post('/upload', uploadMiddleware.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }

    // Validate metadata from body
    const parsed = imageUploadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: parsed.error.errors,
      });
    }

    const { imageType, patientId, metadata } = parsed.data;
    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const fileFormat = ext === 'dcm' ? 'dicom' : ext;
    const fileId = uuidv4();
    const filePath = `${req.user!.id}/${imageType}/${fileId}.${ext}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabaseAdmin.storage
      .from('medical-images')
      .upload(filePath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      return res.status(500).json({ success: false, error: 'Failed to upload image' });
    }

    // Create database record
    const { data: imageRecord, error: dbError } = await supabaseAdmin
      .from('medical_images')
      .insert({
        id: fileId,
        uploaded_by: req.user!.id,
        patient_id: patientId || null,
        image_type: imageType,
        file_path: filePath,
        file_name: req.file.originalname,
        file_format: fileFormat,
        file_size: req.file.size,
        storage_bucket: 'medical-images',
        metadata: metadata || {},
        status: 'pending',
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database insert error:', dbError);
      // Attempt to clean up the uploaded file
      await supabaseAdmin.storage.from('medical-images').remove([filePath]);
      return res.status(500).json({ success: false, error: 'Failed to save image record' });
    }

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: req.user!.id,
      action: 'image_upload',
      resource_type: 'medical_images',
      resource_id: fileId,
      details: { imageType, fileFormat, fileSize: req.file.size },
    });

    return res.status(201).json({
      success: true,
      data: imageRecord,
      message: 'Image uploaded successfully',
    });
  } catch (err) {
    console.error('Image upload error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/images
 * List user's uploaded images with pagination
 */
router.get('/', validate(paginationSchema, 'query'), async (req: Request, res: Response) => {
  try {
    const { page, limit, sortOrder } = req.query as any;
    const offset = ((page || 1) - 1) * (limit || 20);

    let query = supabaseAdmin
      .from('medical_images')
      .select('*, image_analysis(id, analysis_type, confidence_score, created_at)', { count: 'exact' })
      .eq('uploaded_by', req.user!.id)
      .order('created_at', { ascending: sortOrder === 'asc' })
      .range(offset, offset + (limit || 20) - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Fetch images error:', error);
      return res.status(500).json({ success: false, error: 'Failed to fetch images' });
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
    console.error('List images error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/images/:id
 * Get single image with analysis results
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('medical_images')
      .select(`
        *,
        image_analysis(*),
        model_predictions(*),
        patients(id, patient_code, age, gender)
      `)
      .eq('id', req.params.id)
      .eq('uploaded_by', req.user!.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    // Generate signed URL for the image
    const { data: signedUrl } = await supabaseAdmin.storage
      .from('medical-images')
      .createSignedUrl(data.file_path, 3600); // 1 hour expiry

    return res.json({
      success: true,
      data: {
        ...data,
        signedUrl: signedUrl?.signedUrl,
      },
    });
  } catch (err) {
    console.error('Get image error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * DELETE /api/images/:id
 * Delete an image and its associated data
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    // Get image to verify ownership and get file path
    const { data: image, error: fetchError } = await supabaseAdmin
      .from('medical_images')
      .select('file_path')
      .eq('id', req.params.id)
      .eq('uploaded_by', req.user!.id)
      .single();

    if (fetchError || !image) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    // Delete from storage
    await supabaseAdmin.storage.from('medical-images').remove([image.file_path]);

    // Delete from database (cascades to analysis, predictions)
    const { error: deleteError } = await supabaseAdmin
      .from('medical_images')
      .delete()
      .eq('id', req.params.id);

    if (deleteError) {
      return res.status(500).json({ success: false, error: 'Failed to delete image' });
    }

    return res.json({ success: true, message: 'Image deleted successfully' });
  } catch (err) {
    console.error('Delete image error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
