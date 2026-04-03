const { verifyToken } = require('../config/jwt');
const { supabaseAdmin } = require('../config/supabase');

/**
 * Protects admin routes — verifies JWT and attaches admin + shop to req.
 */
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError' ? 'Token expired — please log in again' : 'Invalid token';
    return res.status(401).json({ success: false, message });
  }

  // Validate admin still exists in DB
  const { data: admin, error } = await supabaseAdmin
    .from('admins')
    .select('id, shop_id, email, role, is_active')
    .eq('id', decoded.adminId)
    .single();

  if (error || !admin) {
    return res.status(401).json({ success: false, message: 'Admin account not found' });
  }

  if (!admin.is_active) {
    return res.status(403).json({ success: false, message: 'Account deactivated' });
  }

  req.admin = admin;
  req.shopId = admin.shop_id;
  next();
};

/**
 * Ensures the authenticated admin's shop matches the requested resource.
 * Use after authenticate().
 */
const authorizeShop = (req, res, next) => {
  const { shopId } = req.params;
  if (shopId && shopId !== req.shopId) {
    return res.status(403).json({ success: false, message: 'Access denied to this shop' });
  }
  next();
};

module.exports = { authenticate, authorizeShop };
