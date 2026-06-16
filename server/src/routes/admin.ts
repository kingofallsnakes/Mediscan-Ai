import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();

router.use(authMiddleware);
router.use(rbac('admin'));

/**
 * GET /api/admin/users
 * List all users (admin only)
 */
router.get('/users', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to fetch users' });
    }

    return res.json({
      success: true,
      data,
      pagination: { page, limit, total: count || 0 },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * PATCH /api/admin/users/:id/role
 * Update user role (admin only)
 */
router.patch('/users/:id/role', async (req: Request, res: Response) => {
  try {
    const { role } = req.body;
    if (!['doctor', 'researcher', 'student', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ role })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * PATCH /api/admin/users/:id/status
 * Activate/deactivate user (admin only)
 */
router.patch('/users/:id/status', async (req: Request, res: Response) => {
  try {
    const { isActive } = req.body;

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ is_active: isActive })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/admin/analytics
 * Get platform analytics (admin only)
 */
router.get('/analytics', async (_req: Request, res: Response) => {
  try {
    // Total users by role
    const { data: usersByRole } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .then(({ data }) => ({
        data: (data || []).reduce((acc: any, p: any) => {
          acc[p.role] = (acc[p.role] || 0) + 1;
          return acc;
        }, {}),
      }));

    // Total images
    const { count: totalImages } = await supabaseAdmin
      .from('medical_images')
      .select('*', { count: 'exact', head: true });

    // Total analyses
    const { count: totalAnalyses } = await supabaseAdmin
      .from('image_analysis')
      .select('*', { count: 'exact', head: true });

    // Total reports
    const { count: totalReports } = await supabaseAdmin
      .from('diagnostic_reports')
      .select('*', { count: 'exact', head: true });

    // Images by type
    const { data: imagesByType } = await supabaseAdmin
      .from('medical_images')
      .select('image_type')
      .then(({ data }) => ({
        data: (data || []).reduce((acc: any, i: any) => {
          acc[i.image_type] = (acc[i.image_type] || 0) + 1;
          return acc;
        }, {}),
      }));

    // Recent activity
    const { data: recentActivity } = await supabaseAdmin
      .from('activity_logs')
      .select('*, profiles(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(20);

    return res.json({
      success: true,
      data: {
        usersByRole,
        totalImages: totalImages || 0,
        totalAnalyses: totalAnalyses || 0,
        totalReports: totalReports || 0,
        imagesByType,
        recentActivity,
      },
    });
  } catch (err) {
    console.error('Admin analytics error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/admin/logs
 * Get activity logs (admin only)
 */
router.get('/logs', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabaseAdmin
      .from('activity_logs')
      .select('*, profiles(full_name, email)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return res.status(500).json({ success: false, error: 'Failed to fetch logs' });
    }

    return res.json({
      success: true,
      data,
      pagination: { page, limit, total: count || 0 },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
