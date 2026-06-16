import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { analysisRunSchema } from '../validators/schemas.js';
import { env } from '../config/env.js';

const router = Router();

router.use(authMiddleware);

/**
 * POST /api/analysis/run
 * Trigger ML analysis on an uploaded image
 */
router.post('/run', validate(analysisRunSchema), async (req: Request, res: Response) => {
  try {
    const { imageId, analysisType } = req.body;

    // Get image record
    const { data: image, error: imageError } = await supabaseAdmin
      .from('medical_images')
      .select('*')
      .eq('id', imageId)
      .eq('uploaded_by', req.user!.id)
      .single();

    if (imageError || !image) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    // Update status to processing
    await supabaseAdmin
      .from('medical_images')
      .update({ status: 'processing' })
      .eq('id', imageId);

    // Determine analysis type from image type if not specified
    const inferAnalysisType = analysisType || (() => {
      switch (image.image_type) {
        case 'xray': return 'tb_screening';
        case 'skin': return 'skin_condition';
        default: return 'general_xray';
      }
    })();

    // Get signed URL for the ML service to fetch
    const { data: signedUrl } = await supabaseAdmin.storage
      .from('medical-images')
      .createSignedUrl(image.file_path, 600); // 10 min

    if (!signedUrl?.signedUrl) {
      await supabaseAdmin.from('medical_images').update({ status: 'failed' }).eq('id', imageId);
      return res.status(500).json({ success: false, error: 'Failed to generate image URL' });
    }

    // Call the FastAPI ML service
    const mlEndpoint = (() => {
      switch (inferAnalysisType) {
        case 'tb_screening': return '/predict/tb';
        case 'skin_condition': return '/predict/skin';
        default: return '/predict/general';
      }
    })();

    try {
      const mlResponse = await fetch(`${env.fastapiUrl}${mlEndpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: signedUrl.signedUrl,
          image_id: imageId,
          image_type: image.image_type,
        }),
      });

      if (!mlResponse.ok) {
        throw new Error(`ML service returned ${mlResponse.status}`);
      }

      const mlResult = await mlResponse.json();

      // Save analysis results
      const { data: analysis, error: analysisError } = await supabaseAdmin
        .from('image_analysis')
        .insert({
          image_id: imageId,
          analysis_type: inferAnalysisType,
          predictions: mlResult.predictions || [],
          confidence_score: mlResult.confidence_score || 0,
          heatmap_data: mlResult.heatmap || null,
          attention_map: mlResult.attention_map || null,
          regions_of_interest: mlResult.regions_of_interest || [],
          model_used: mlResult.model_used || 'unknown',
          model_version: mlResult.model_version || '1.0',
          processing_time_ms: mlResult.processing_time_ms || 0,
        })
        .select()
        .single();

      if (analysisError) {
        console.error('Save analysis error:', analysisError);
        await supabaseAdmin.from('medical_images').update({ status: 'failed' }).eq('id', imageId);
        return res.status(500).json({ success: false, error: 'Failed to save analysis results' });
      }

      // Save model prediction log
      await supabaseAdmin.from('model_predictions').insert({
        image_id: imageId,
        model_name: mlResult.model_used || 'unknown',
        model_version: mlResult.model_version || '1.0',
        raw_output: mlResult,
        predicted_class: mlResult.predictions?.[0]?.class || 'unknown',
        confidence: mlResult.confidence_score || 0,
        inference_time_ms: mlResult.processing_time_ms || 0,
      });

      // Update image status
      await supabaseAdmin.from('medical_images').update({ status: 'completed' }).eq('id', imageId);

      // Log activity
      await supabaseAdmin.from('activity_logs').insert({
        user_id: req.user!.id,
        action: 'image_analysis',
        resource_type: 'image_analysis',
        resource_id: analysis.id,
        details: { imageId, analysisType: inferAnalysisType, confidence: mlResult.confidence_score },
      });

      return res.json({
        success: true,
        data: analysis,
        message: 'Analysis completed successfully',
      });
    } catch (mlError) {
      console.error('ML service error:', mlError);
      await supabaseAdmin.from('medical_images').update({ status: 'failed' }).eq('id', imageId);

      // Return a graceful response with demo data if ML service is down
      return res.status(503).json({
        success: false,
        error: 'ML service is currently unavailable. Please try again later.',
        suggestion: 'Ensure the ML service is running on ' + env.fastapiUrl,
      });
    }
  } catch (err) {
    console.error('Analysis run error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/analysis/:id
 * Get analysis results by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('image_analysis')
      .select(`
        *,
        medical_images!inner(id, uploaded_by, image_type, file_name, file_path)
      `)
      .eq('id', req.params.id)
      .eq('medical_images.uploaded_by', req.user!.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, error: 'Analysis not found' });
    }

    // Generate signed URL for original image
    const { data: signedUrl } = await supabaseAdmin.storage
      .from('medical-images')
      .createSignedUrl(data.medical_images.file_path, 3600);

    return res.json({
      success: true,
      data: {
        ...data,
        imageUrl: signedUrl?.signedUrl,
      },
    });
  } catch (err) {
    console.error('Get analysis error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/analysis/image/:imageId
 * Get all analyses for a specific image
 */
router.get('/image/:imageId', async (req: Request, res: Response) => {
  try {
    // Verify image ownership
    const { data: image } = await supabaseAdmin
      .from('medical_images')
      .select('id')
      .eq('id', req.params.imageId)
      .eq('uploaded_by', req.user!.id)
      .single();

    if (!image) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    const { data, error } = await supabaseAdmin
      .from('image_analysis')
      .select('*')
      .eq('image_id', req.params.imageId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to fetch analyses' });
    }

    return res.json({ success: true, data });
  } catch (err) {
    console.error('Get image analyses error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
