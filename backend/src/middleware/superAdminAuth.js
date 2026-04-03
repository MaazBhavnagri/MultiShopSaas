/**
 * Super Admin Authentication Middleware
 * Validates X-Super-Admin-Token header against SUPER_ADMIN_SECRET env var.
 * This is intentionally simple — the super admin is accessed by one person only.
 */
module.exports = function superAdminAuth(req, res, next) {
  const token = req.headers['x-super-admin-token'] || req.body?.token;

  if (!process.env.SUPER_ADMIN_SECRET) {
    return res.status(503).json({ success: false, message: 'Super admin not configured' });
  }

  if (!token || token !== process.env.SUPER_ADMIN_SECRET) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  next();
};
