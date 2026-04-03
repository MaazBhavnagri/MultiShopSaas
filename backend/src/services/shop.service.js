const { supabaseAdmin } = require('../config/supabase');

/**
 * Get a shop by its unique slug.
 * @param {string} slug
 */
const getShopBySlug = async (slug) => {
  const { data, error } = await supabaseAdmin
    .from('shops')
    .select('id, name, slug, logo_url, description, address, is_active, settings')
    .eq('slug', slug)
    .single();

  if (error) throw Object.assign(new Error(error.message), { statusCode: 404 });
  return data;
};

/**
 * Get a shop by its ID.
 * @param {string} shopId
 */
const getShopById = async (shopId) => {
  const { data, error } = await supabaseAdmin
    .from('shops')
    .select('id, name, slug, logo_url, description, address, is_active, settings')
    .eq('id', shopId)
    .single();

  if (error) throw Object.assign(new Error(error.message), { statusCode: 404 });
  return data;
};

module.exports = { getShopBySlug, getShopById };
