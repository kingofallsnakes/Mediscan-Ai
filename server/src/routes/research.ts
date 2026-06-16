import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

/**
 * GET /api/research/metrics
 * Get model performance metrics
 */
router.get('/metrics', async (_req: Request, res: Response) => {
  try {
    // Aggregate model prediction stats
    const { data: predictions } = await supabaseAdmin
      .from('model_predictions')
      .select('model_name, predicted_class, confidence, inference_time_ms');

    if (!predictions || predictions.length === 0) {
      return res.json({
        success: true,
        data: {
          totalPredictions: 0,
          models: [],
          averageConfidence: 0,
          averageInferenceTime: 0,
          classDistribution: {},
        },
      });
    }

    // Group by model
    const modelStats: Record<string, { predictions: number; totalConfidence: number; totalTime: number; classes: Record<string, number> }> = {};

    predictions.forEach((p) => {
      if (!modelStats[p.model_name]) {
        modelStats[p.model_name] = { predictions: 0, totalConfidence: 0, totalTime: 0, classes: {} };
      }
      const stat = modelStats[p.model_name];
      stat.predictions++;
      stat.totalConfidence += p.confidence;
      stat.totalTime += p.inference_time_ms || 0;
      stat.classes[p.predicted_class] = (stat.classes[p.predicted_class] || 0) + 1;
    });

    const models = Object.entries(modelStats).map(([name, stats]) => ({
      name,
      totalPredictions: stats.predictions,
      averageConfidence: stats.totalConfidence / stats.predictions,
      averageInferenceTimeMs: stats.totalTime / stats.predictions,
      classDistribution: stats.classes,
    }));

    const overallConfidence = predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length;
    const overallTime = predictions.reduce((sum, p) => sum + (p.inference_time_ms || 0), 0) / predictions.length;

    // Class distribution across all models
    const classDistribution: Record<string, number> = {};
    predictions.forEach((p) => {
      classDistribution[p.predicted_class] = (classDistribution[p.predicted_class] || 0) + 1;
    });

    return res.json({
      success: true,
      data: {
        totalPredictions: predictions.length,
        models,
        averageConfidence: overallConfidence,
        averageInferenceTime: overallTime,
        classDistribution,
      },
    });
  } catch (err) {
    console.error('Research metrics error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/research/datasets
 * Get dataset statistics
 */
router.get('/datasets', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('research_datasets')
      .select('*')
      .or(`owner_id.eq.${req.user!.id},is_public.eq.true`)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to fetch datasets' });
    }

    return res.json({ success: true, data: data || [] });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
