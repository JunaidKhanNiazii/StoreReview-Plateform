import { getSection } from '../services/settings.service.js';

// Admin aur auth chalte rahein, baqi user routes band
export async function maintenanceGuard(req, res, next) {
  try {
    if (req.path.startsWith('/admin') || req.path.startsWith('/auth') || req.path === '/health') return next();
    const m = await getSection('maintenance');
    if (m.maintenanceMode) {
      return res.status(503).json({
        success: false, code: 'MAINTENANCE', message: m.maintenanceMessage || 'We are under maintenance. Please try again later.',
      });
    }
    next();
  } catch (e) { next(e); }
}