const { supabaseAdmin } = require('../config/supabase');

/**
 * Get current queue state for a shop.
 * Returns all waiting/called entries with order info.
 */
const getQueueByShop = async (shopId) => {
  const { data, error } = await supabaseAdmin
    .from('queue')
    .select(
      `
      id, position, status, called_at, completed_at, created_at,
      orders ( id, token_number, customer_name, status, total_amount )
    `
    )
    .eq('shop_id', shopId)
    .in('status', ['waiting', 'called'])
    .order('position', { ascending: true });

  if (error) throw new Error(error.message);
  return data;
};

/**
 * Get queue position for a specific order.
 */
const getQueuePositionByOrder = async (orderId) => {
  const { data, error } = await supabaseAdmin
    .from('queue')
    .select('id, position, status')
    .eq('order_id', orderId)
    .single();

  if (error) return null;
  return data;
};

/**
 * Advance queue — mark the next entry as "called", previous as "completed".
 * Also marks the associated order as "ready".
 */
const advanceQueue = async (shopId) => {
  // Get the current "called" entry (if any) and mark completed
  const { data: calledEntries } = await supabaseAdmin
    .from('queue')
    .select('id, order_id')
    .eq('shop_id', shopId)
    .eq('status', 'called');

  for (const entry of calledEntries || []) {
    await supabaseAdmin
      .from('queue')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', entry.id);

    await supabaseAdmin
      .from('orders')
      .update({ status: 'completed', updated_at: new Date().toISOString() })
      .eq('id', entry.order_id);
  }

  // Get next waiting entry
  const { data: next, error } = await supabaseAdmin
    .from('queue')
    .select(`id, position, order_id, orders ( token_number, customer_name )`)
    .eq('shop_id', shopId)
    .eq('status', 'waiting')
    .order('position', { ascending: true })
    .limit(1)
    .single();

  if (error || !next) return null;

  // Mark as called
  const { data: updated } = await supabaseAdmin
    .from('queue')
    .update({ status: 'called', called_at: new Date().toISOString() })
    .eq('id', next.id)
    .select(`id, position, order_id, orders ( token_number, customer_name )`)
    .single();

  // Update order status to ready
  await supabaseAdmin
    .from('orders')
    .update({ status: 'ready', updated_at: new Date().toISOString() })
    .eq('id', next.order_id);

  return updated;
};

/**
 * Mark a specific queue entry as completed (admin override).
 */
const completeQueueEntry = async (shopId, queueId) => {
  const { data, error } = await supabaseAdmin
    .from('queue')
    .update({ status: 'completed', completed_at: new Date().toISOString() })
    .eq('id', queueId)
    .eq('shop_id', shopId)
    .select()
    .single();

  if (error) throw Object.assign(new Error('Queue entry not found'), { statusCode: 404 });
  return data;
};

module.exports = {
  getQueueByShop,
  getQueuePositionByOrder,
  advanceQueue,
  completeQueueEntry,
};
