const { supabaseAdmin } = require('../config/supabase');
const bcrypt = require('bcryptjs');

/**
 * List all shops with basic stats.
 */
const listAllShops = async () => {
  const { data, error } = await supabaseAdmin
    .from('shops')
    .select(`
      id, name, slug, logo_url, is_active, created_at,
      admins ( id, email, role, is_active )
    `)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
};

/**
 * Create a new shop.
 */
const createShop = async ({ name, slug, description, logo_url, address, phone, primary_color }) => {
  // Check slug uniqueness
  const { data: existing } = await supabaseAdmin
    .from('shops')
    .select('id')
    .eq('slug', slug)
    .single();

  if (existing) throw Object.assign(new Error(`Slug "${slug}" is already taken`), { statusCode: 400 });

  const { data, error } = await supabaseAdmin
    .from('shops')
    .insert({
      name,
      slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      description: description || null,
      logo_url: logo_url || null,
      address: address || null,
      phone: phone || null,
      is_active: true,
      settings: {
        currency: 'INR',
        timezone: 'Asia/Kolkata',
        max_queue_size: 50,
        allow_online_payment: true,
        allow_counter_payment: true,
        primary_color: primary_color || '#FF6B6B',
        show_queue: true,
        show_preorder: true,
      },
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

/**
 * Create an admin user for a shop.
 */
const createShopAdmin = async (shopId, { email, password, role = 'owner' }) => {
  const { data: existing } = await supabaseAdmin
    .from('admins')
    .select('id')
    .eq('email', email)
    .single();

  if (existing) throw Object.assign(new Error(`Email "${email}" already in use`), { statusCode: 400 });

  const password_hash = await bcrypt.hash(password, 12);

  const { data, error } = await supabaseAdmin
    .from('admins')
    .insert({ shop_id: shopId, email, password_hash, role, is_active: true })
    .select('id, email, role, shop_id, created_at')
    .single();

  if (error) throw new Error(error.message);
  return data;
};

/**
 * Create shop + admin in one transaction-like call.
 */
const createShopWithAdmin = async ({ shop, admin }) => {
  const createdShop = await createShop(shop);
  const createdAdmin = await createShopAdmin(createdShop.id, admin);
  return { shop: createdShop, admin: createdAdmin };
};

/**
 * Get a shop by ID.
 */
const getShopById = async (shopId) => {
  const { data, error } = await supabaseAdmin
    .from('shops')
    .select(`*, admins ( id, email, role, is_active, created_at )`)
    .eq('id', shopId)
    .single();

  if (error) throw Object.assign(new Error('Shop not found'), { statusCode: 404 });
  return data;
};

/**
 * Toggle shop active status.
 */
const toggleShopStatus = async (shopId, is_active) => {
  const { data, error } = await supabaseAdmin
    .from('shops')
    .update({ is_active })
    .eq('id', shopId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

module.exports = { listAllShops, createShop, createShopAdmin, createShopWithAdmin, getShopById, toggleShopStatus };
