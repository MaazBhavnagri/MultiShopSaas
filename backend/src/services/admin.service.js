const bcrypt = require('bcryptjs');
const { supabaseAdmin } = require('../config/supabase');
const { signToken } = require('../config/jwt');

/**
 * Authenticate an admin by email + password.
 * @returns {{ admin, token }}
 */
const loginAdmin = async (email, password) => {
  const { data: admin, error } = await supabaseAdmin
    .from('admins')
    .select('id, shop_id, email, password_hash, role, is_active')
    .eq('email', email)
    .single();

  if (error || !admin) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  if (!admin.is_active) {
    throw Object.assign(new Error('Account is deactivated'), { statusCode: 403 });
  }

  const isValid = await bcrypt.compare(password, admin.password_hash);
  if (!isValid) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const token = signToken({ adminId: admin.id, shopId: admin.shop_id, role: admin.role });

  return {
    admin: { id: admin.id, email: admin.email, role: admin.role, shop_id: admin.shop_id },
    token,
  };
};

module.exports = { loginAdmin };
