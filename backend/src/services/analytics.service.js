const { supabaseAdmin } = require('../config/supabase');

/**
 * Get analytics summary for a shop.
 * @param {string} shopId
 * @param {string} date - ISO date string YYYY-MM-DD (defaults to today)
 */
const getDashboardAnalytics = async (shopId, date) => {
  const today = date || new Date().toISOString().split('T')[0];
  const startOfDay = `${today}T00:00:00.000Z`;
  const endOfDay = `${today}T23:59:59.999Z`;

  // Today's orders
  const { data: todayOrders, error: err1 } = await supabaseAdmin
    .from('orders')
    .select('id, total_amount, status, created_at')
    .eq('shop_id', shopId)
    .gte('created_at', startOfDay)
    .lte('created_at', endOfDay);

  if (err1) throw new Error(err1.message);

  // Orders last 7 days (for chart)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

  const { data: weeklyOrders, error: err2 } = await supabaseAdmin
    .from('orders')
    .select('id, total_amount, status, created_at')
    .eq('shop_id', shopId)
    .gte('created_at', `${sevenDaysAgoStr}T00:00:00.000Z`)
    .lte('created_at', endOfDay)
    .neq('status', 'cancelled');

  if (err2) throw new Error(err2.message);

  // Top selling items (last 7 days)
  const { data: topItems, error: err3 } = await supabaseAdmin
    .from('order_items')
    .select(
      `
      menu_item_id, quantity,
      menu_items ( name ),
      orders!inner ( shop_id, status, created_at )
    `
    )
    .eq('orders.shop_id', shopId)
    .gte('orders.created_at', `${sevenDaysAgoStr}T00:00:00.000Z`)
    .neq('orders.status', 'cancelled');

  if (err3) throw new Error(err3.message);

  // Aggregate top items
  const itemMap = {};
  for (const item of topItems || []) {
    const id = item.menu_item_id;
    if (!itemMap[id]) {
      itemMap[id] = {
        menu_item_id: id,
        name: item.menu_items?.name || 'Unknown',
        total_quantity: 0,
      };
    }
    itemMap[id].total_quantity += item.quantity;
  }
  const topSellingItems = Object.values(itemMap)
    .sort((a, b) => b.total_quantity - a.total_quantity)
    .slice(0, 5);

  // Daily revenue for last 7 days
  const dailyRevenue = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().split('T')[0];
    const dayOrders = weeklyOrders.filter(
      (o) => o.created_at.startsWith(dayStr) && o.status !== 'cancelled'
    );
    dailyRevenue.push({
      date: dayStr,
      orders: dayOrders.length,
      revenue: dayOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
    });
  }

  // Peak hours (today)
  const hourlyCount = Array(24).fill(0);
  for (const order of todayOrders) {
    const hour = new Date(order.created_at).getHours();
    hourlyCount[hour]++;
  }
  const peakHours = hourlyCount.map((count, hour) => ({ hour, count }));

  return {
    today: {
      total_orders: todayOrders.length,
      revenue: todayOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + (o.total_amount || 0), 0),
      pending: todayOrders.filter((o) => o.status === 'pending').length,
      completed: todayOrders.filter((o) => o.status === 'completed').length,
      cancelled: todayOrders.filter((o) => o.status === 'cancelled').length,
    },
    daily_revenue: dailyRevenue,
    top_items: topSellingItems,
    peak_hours: peakHours,
  };
};

module.exports = { getDashboardAnalytics };
