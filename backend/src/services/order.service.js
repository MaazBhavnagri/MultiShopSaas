const { supabaseAdmin } = require('../config/supabase');

/**
 * Generate the next daily token number for a shop.
 * Tokens reset to 1 each day per shop.
 * @returns {number} next token number
 */
const generateTokenNumber = async (shopId) => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('token_number')
    .eq('shop_id', shopId)
    .eq('order_date', today)          // filter on the dedicated date column
    .order('token_number', { ascending: false })
    .limit(1);

  if (error) throw new Error(error.message);
  return data.length > 0 ? data[0].token_number + 1 : 1;
};

/**
 * Create a new order with its items.
 * Returns the full order record.
 */
const createOrder = async (shopId, payload) => {
  const { customer_name, customer_phone, payment_method, items, total_amount } = payload;

  const tokenNumber = await generateTokenNumber(shopId);
  const paymentStatus = payment_method === 'counter' ? 'unpaid' : 'pending';
  const orderStatus = payment_method === 'counter' ? 'pending' : 'payment_pending';

  // Insert order
  const { data: order, error: orderErr } = await supabaseAdmin
    .from('orders')
    .insert({
      shop_id: shopId,
      token_number: tokenNumber,
      customer_name,
      customer_phone,
      status: orderStatus,
      payment_method,
      payment_status: paymentStatus,
      total_amount,
    })
    .select()
    .single();

  if (orderErr) throw new Error(orderErr.message);

  // Insert order items
  const orderItems = items.map((item) => ({
    order_id: order.id,
    menu_item_id: item.menu_item_id,
    variant: item.variant || null,
    quantity: item.quantity,
    unit_price: item.unit_price,
  }));

  const { error: itemsErr } = await supabaseAdmin.from('order_items').insert(orderItems);
  if (itemsErr) throw new Error(itemsErr.message);

  // Auto-join queue for pay-at-counter orders
  if (payment_method === 'counter') {
    await joinQueue(shopId, order.id);
  }

  return order;
};

/**
 * Get order with items and queue position.
 */
const getOrderById = async (orderId) => {
  const { data: order, error } = await supabaseAdmin
    .from('orders')
    .select(
      `
      *,
      order_items (
        id, quantity, unit_price, variant,
        menu_items ( id, name, image_url )
      ),
      queue ( id, position, status )
    `
    )
    .eq('id', orderId)
    .single();

  if (error) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  return order;
};

/**
 * Get all orders for a shop with pagination and optional status filter.
 */
const getOrdersByShop = async (shopId, { status, date, page = 1, limit = 50 } = {}) => {
  let query = supabaseAdmin
    .from('orders')
    .select(
      `*, order_items ( id, quantity, unit_price, variant, menu_items ( name ) )`,
      { count: 'exact' }
    )
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (status) query = query.eq('status', status);
  if (date) {
    query = query.eq('order_date', date); // filter by the dedicated date column
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);
  return { orders: data, total: count };
};

/**
 * Update order status. If marked ready, call queue advance.
 */
const updateOrderStatus = async (shopId, orderId, status) => {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .eq('shop_id', shopId)
    .select()
    .single();

  if (error) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  return data;
};

/**
 * Join queue — insert queue row after order confirmed.
 * Position = current max position + 1.
 */
const joinQueue = async (shopId, orderId) => {
  const { data: existing } = await supabaseAdmin
    .from('queue')
    .select('position')
    .eq('shop_id', shopId)
    .in('status', ['waiting', 'called'])
    .order('position', { ascending: false })
    .limit(1);

  const position = existing && existing.length > 0 ? existing[0].position + 1 : 1;

  const { data, error } = await supabaseAdmin
    .from('queue')
    .insert({ shop_id: shopId, order_id: orderId, position, status: 'waiting' })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

module.exports = {
  createOrder,
  getOrderById,
  getOrdersByShop,
  updateOrderStatus,
  joinQueue,
  generateTokenNumber,
};
