const crypto = require('crypto');
const { getRazorpay } = require('../config/razorpay');
const { supabaseAdmin } = require('../config/supabase');
const { joinQueue } = require('./order.service');

const IS_DEV_MOCK =
  !process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('xxxx');

/**
 * Create a Razorpay payment order.
 * In dev mode (no real keys), returns a mock response.
 */
const createPaymentOrder = async (orderId, amount, currency = 'INR') => {
  if (IS_DEV_MOCK) {
    // Mock response for local development
    const mockOrderId = `order_mock_${Date.now()}`;
    await supabaseAdmin.from('payments').insert({
      order_id: orderId,
      shop_id: await getShopIdFromOrder(orderId),
      provider: 'razorpay',
      provider_order_id: mockOrderId,
      amount: amount / 100, // Convert from paise
      currency,
      status: 'created',
      metadata: { mock: true },
    });
    return {
      id: mockOrderId,
      amount,
      currency,
      mock: true,
      key: 'rzp_test_mock',
    };
  }

  const razorpay = getRazorpay();
  const options = {
    amount, // in paise
    currency,
    receipt: `receipt_${orderId.slice(0, 8)}`,
    notes: { internal_order_id: orderId },
  };

  const rpOrder = await razorpay.orders.create(options);

  const shopId = await getShopIdFromOrder(orderId);
  await supabaseAdmin.from('payments').insert({
    order_id: orderId,
    shop_id: shopId,
    provider: 'razorpay',
    provider_order_id: rpOrder.id,
    amount: amount / 100,
    currency,
    status: 'created',
    metadata: rpOrder,
  });

  return { ...rpOrder, key: process.env.RAZORPAY_KEY_ID };
};

/**
 * Verify Razorpay payment signature (HMAC-SHA256).
 * On success: update payment record + order status + join queue.
 * @throws on signature mismatch
 */
const verifyPayment = async ({ razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id }) => {
  if (IS_DEV_MOCK) {
    // Auto-approve in dev mode
    await _confirmPayment(order_id, razorpay_order_id, razorpay_payment_id, { mock: true });
    return true;
  }

  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    throw Object.assign(new Error('Payment verification failed — invalid signature'), {
      statusCode: 400,
    });
  }

  await _confirmPayment(order_id, razorpay_order_id, razorpay_payment_id);
  return true;
};

const _confirmPayment = async (orderId, rpOrderId, rpPaymentId, extra = {}) => {
  // Update payment record
  await supabaseAdmin
    .from('payments')
    .update({
      provider_payment_id: rpPaymentId,
      status: 'captured',
      metadata: { razorpay_order_id: rpOrderId, ...extra },
    })
    .eq('provider_order_id', rpOrderId);

  // Update order: confirmed + payment_status paid
  const { data: order } = await supabaseAdmin
    .from('orders')
    .update({ status: 'pending', payment_status: 'paid', updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .select('shop_id')
    .single();

  // Join queue after payment confirmed
  await joinQueue(order.shop_id, orderId);
};

const getShopIdFromOrder = async (orderId) => {
  const { data } = await supabaseAdmin
    .from('orders')
    .select('shop_id')
    .eq('id', orderId)
    .single();
  return data?.shop_id;
};

module.exports = { createPaymentOrder, verifyPayment };
