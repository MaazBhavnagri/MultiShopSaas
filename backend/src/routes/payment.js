const express = require('express');
const router = express.Router();
const { validate } = require('../middleware/validate');
const { createPaymentSchema, verifyPaymentSchema } = require('../validators/payment.validator');
const { createPaymentOrder, verifyPayment } = require('../services/payment.service');

// POST /api/payment/create — create Razorpay order
router.post('/create', validate(createPaymentSchema), async (req, res) => {
  const { order_id, amount, currency } = req.body;
  const paymentOrder = await createPaymentOrder(order_id, amount, currency);
  res.status(201).json({ success: true, data: paymentOrder });
});

// POST /api/payment/verify — verify Razorpay signature + confirm order
router.post('/verify', validate(verifyPaymentSchema), async (req, res) => {
  await verifyPayment(req.body);
  res.json({ success: true, message: 'Payment verified and order confirmed' });
});

module.exports = router;
