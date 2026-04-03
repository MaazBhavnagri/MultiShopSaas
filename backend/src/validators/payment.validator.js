const { z } = require('zod');

const createPaymentSchema = z.object({
  order_id: z.string().uuid('Invalid order ID'),
  amount: z.number().positive('Amount must be positive'), // in paise (INR * 100)
  currency: z.string().default('INR'),
});

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1, 'Razorpay order ID required'),
  razorpay_payment_id: z.string().min(1, 'Razorpay payment ID required'),
  razorpay_signature: z.string().min(1, 'Signature required'),
  order_id: z.string().uuid('Internal order ID required'),
});

module.exports = { createPaymentSchema, verifyPaymentSchema };
