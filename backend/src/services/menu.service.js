const { supabaseAdmin } = require('../config/supabase');

/**
 * Get full menu for a shop — categories with their items.
 * @param {string} shopId
 */
const getMenuByShop = async (shopId) => {
  const { data: categories, error: catErr } = await supabaseAdmin
    .from('menu_categories')
    .select('id, name, display_order')
    .eq('shop_id', shopId)
    .order('display_order', { ascending: true });

  if (catErr) throw new Error(catErr.message);

  const { data: items, error: itemErr } = await supabaseAdmin
    .from('menu_items')
    .select('id, category_id, name, description, price, image_url, variants, is_available, display_order')
    .eq('shop_id', shopId)
    .order('display_order', { ascending: true });

  if (itemErr) throw new Error(itemErr.message);

  // Nest items into their categories
  return categories.map((cat) => ({
    ...cat,
    items: items.filter((item) => item.category_id === cat.id),
  }));
};

/**
 * Get a single menu item by ID (scoped to shop for security).
 */
const getMenuItemById = async (shopId, itemId) => {
  const { data, error } = await supabaseAdmin
    .from('menu_items')
    .select('*')
    .eq('id', itemId)
    .eq('shop_id', shopId)
    .single();

  if (error) throw Object.assign(new Error('Menu item not found'), { statusCode: 404 });
  return data;
};

/**
 * Create a new menu item.
 */
const createMenuItem = async (shopId, payload) => {
  const { data, error } = await supabaseAdmin
    .from('menu_items')
    .insert({ ...payload, shop_id: shopId })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

/**
 * Update a menu item (partial).
 */
const updateMenuItem = async (shopId, itemId, payload) => {
  const { data, error } = await supabaseAdmin
    .from('menu_items')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', itemId)
    .eq('shop_id', shopId)
    .select()
    .single();

  if (error) throw Object.assign(new Error('Menu item not found or not updated'), { statusCode: 404 });
  return data;
};

/**
 * Delete a menu item (soft-delete via is_available = false, or hard delete).
 */
const deleteMenuItem = async (shopId, itemId) => {
  const { error } = await supabaseAdmin
    .from('menu_items')
    .delete()
    .eq('id', itemId)
    .eq('shop_id', shopId);

  if (error) throw new Error(error.message);
  return true;
};

/**
 * Get all categories for a shop.
 */
const getCategoriesByShop = async (shopId) => {
  const { data, error } = await supabaseAdmin
    .from('menu_categories')
    .select('*')
    .eq('shop_id', shopId)
    .order('display_order');

  if (error) throw new Error(error.message);
  return data;
};

/**
 * Create a new category.
 */
const createCategory = async (shopId, payload) => {
  const { data, error } = await supabaseAdmin
    .from('menu_categories')
    .insert({ ...payload, shop_id: shopId })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

module.exports = {
  getMenuByShop,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getCategoriesByShop,
  createCategory,
};
