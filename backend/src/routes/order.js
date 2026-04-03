const express = require('express');
const router = express.Router();
const { validate } = require('../middleware/validate');
const { orderLimiter } = require('../middleware/rateLimiter');
const { createOrderSchema } = require('../validators/order.validator');
const { createOrder, getOrderById } = require('../services/order.service');

// POST /api/order/create — create order + auto-join queue
router.post('/create', orderLimiter, validate(createOrderSchema), async (req, res) => {
  const order = await createOrder(req.body.shop_id, req.body);
  res.status(201).json({
    success: true,
    message: 'Order placed successfully',
    data: order,
  });
});

// GET /api/order/:orderId/status — order status + queue info
router.get('/:orderId/status', async (req, res) => {
  const order = await getOrderById(req.params.orderId);
  res.json({ success: true, data: order });
});

module.exports = router;
