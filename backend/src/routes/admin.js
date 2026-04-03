const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { validate, validateQuery } = require('../middleware/validate');
const { z } = require('zod');

const {
  loginSchema,
  createMenuItemSchema,
  updateMenuItemSchema,
  updateOrderStatusSchema,
  createCategorySchema,
} = require('../validators/admin.validator');

const { loginAdmin } = require('../services/admin.service');
const {
  getMenuByShop,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getCategoriesByShop,
  createCategory,
} = require('../services/menu.service');
const { getOrdersByShop, updateOrderStatus } = require('../services/order.service');
const { getQueueByShop, advanceQueue, completeQueueEntry } = require('../services/queue.service');
const { getDashboardAnalytics } = require('../services/analytics.service');

// ─── Auth ─────────────────────────────────────────────────────────────────────

// POST /api/admin/login
router.post('/login', authLimiter, validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const result = await loginAdmin(email, password);
  res.json({ success: true, data: result });
});

// GET /api/admin/me — verify token + get current admin info
router.get('/me', authenticate, (req, res) => {
  res.json({ success: true, data: req.admin });
});

// ─── Menu Management ──────────────────────────────────────────────────────────

// GET /api/admin/menu — get full menu
router.get('/menu', authenticate, async (req, res) => {
  const menu = await getMenuByShop(req.shopId);
  res.json({ success: true, data: menu });
});

// GET /api/admin/menu/categories
router.get('/menu/categories', authenticate, async (req, res) => {
  const categories = await getCategoriesByShop(req.shopId);
  res.json({ success: true, data: categories });
});

// POST /api/admin/menu/categories
router.post('/menu/categories', authenticate, validate(createCategorySchema), async (req, res) => {
  const category = await createCategory(req.shopId, req.body);
  res.status(201).json({ success: true, data: category });
});

// POST /api/admin/menu — create menu item
router.post('/menu', authenticate, validate(createMenuItemSchema), async (req, res) => {
  const item = await createMenuItem(req.shopId, req.body);
  res.status(201).json({ success: true, data: item });
});

// PUT /api/admin/menu/:itemId — update menu item
router.put('/menu/:itemId', authenticate, validate(updateMenuItemSchema), async (req, res) => {
  const item = await updateMenuItem(req.shopId, req.params.itemId, req.body);
  res.json({ success: true, data: item });
});

// DELETE /api/admin/menu/:itemId
router.delete('/menu/:itemId', authenticate, async (req, res) => {
  await deleteMenuItem(req.shopId, req.params.itemId);
  res.json({ success: true, message: 'Menu item deleted' });
});

// ─── Order Management ─────────────────────────────────────────────────────────

const ordersQuerySchema = z.object({
  status: z
    .enum(['pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled', 'payment_pending'])
    .optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
});

// GET /api/admin/orders
router.get('/orders', authenticate, validateQuery(ordersQuerySchema), async (req, res) => {
  const result = await getOrdersByShop(req.shopId, req.query);
  res.json({ success: true, data: result });
});

// PATCH /api/admin/orders/:orderId — update order status
router.patch(
  '/orders/:orderId',
  authenticate,
  validate(updateOrderStatusSchema),
  async (req, res) => {
    const order = await updateOrderStatus(req.shopId, req.params.orderId, req.body.status);
    res.json({ success: true, data: order });
  }
);

// ─── Queue Management ─────────────────────────────────────────────────────────

// GET /api/admin/queue
router.get('/queue', authenticate, async (req, res) => {
  const queue = await getQueueByShop(req.shopId);
  res.json({ success: true, data: queue });
});

// POST /api/admin/queue/advance — serve next in queue
router.post('/queue/advance', authenticate, async (req, res) => {
  const next = await advanceQueue(req.shopId);
  res.json({
    success: true,
    message: next ? `Now serving token #${next.orders?.token_number}` : 'Queue is empty',
    data: next,
  });
});

// POST /api/admin/queue/:queueId/complete — mark completed
router.post('/queue/:queueId/complete', authenticate, async (req, res) => {
  const entry = await completeQueueEntry(req.shopId, req.params.queueId);
  res.json({ success: true, data: entry });
});

// ─── Analytics ────────────────────────────────────────────────────────────────

// GET /api/admin/analytics?date=YYYY-MM-DD
router.get('/analytics', authenticate, async (req, res) => {
  const analytics = await getDashboardAnalytics(req.shopId, req.query.date);
  res.json({ success: true, data: analytics });
});

module.exports = router;
