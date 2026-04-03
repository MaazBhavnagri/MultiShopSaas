const express = require('express');
const router = express.Router();
const { z } = require('zod');
const superAdminAuth = require('../middleware/superAdminAuth');
const { validate } = require('../middleware/validate');
const {
  listAllShops, createShopWithAdmin, getShopById, toggleShopStatus,
} = require('../services/superAdmin.service');

// ─── Verify token ─────────────────────────────────────────────────────────────
// POST /api/super-admin/verify — check if token is valid
router.post('/verify', superAdminAuth, (req, res) => {
  res.json({ success: true, message: 'Authorized' });
});

// ─── Shops ────────────────────────────────────────────────────────────────────

// GET /api/super-admin/shops
router.get('/shops', superAdminAuth, async (req, res) => {
  const shops = await listAllShops();
  res.json({ success: true, data: shops });
});

// GET /api/super-admin/shops/:id
router.get('/shops/:id', superAdminAuth, async (req, res) => {
  const shop = await getShopById(req.params.id);
  res.json({ success: true, data: shop });
});

const createShopSchema = z.object({
  shop: z.object({
    name: z.string().min(1).max(100),
    slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, 'Slug: lowercase letters, numbers, hyphens only'),
    description: z.string().max(500).optional(),
    logo_url: z.string().url().optional().or(z.literal('')),
    address: z.string().max(300).optional(),
    phone: z.string().max(20).optional(),
    primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#FF6B6B'),
  }),
  admin: z.object({
    email: z.string().email(),
    password: z.string().min(8, 'Password min 8 characters'),
    role: z.enum(['owner', 'manager', 'staff']).default('owner'),
  }),
});

// POST /api/super-admin/shops — create shop + admin
router.post('/shops', superAdminAuth, validate(createShopSchema), async (req, res) => {
  const result = await createShopWithAdmin(req.body);
  res.status(201).json({ success: true, data: result });
});

// PATCH /api/super-admin/shops/:id/toggle — activate/deactivate shop
router.patch('/shops/:id/toggle', superAdminAuth, async (req, res) => {
  const shop = await getShopById(req.params.id);
  const updated = await toggleShopStatus(req.params.id, !shop.is_active);
  res.json({ success: true, data: updated });
});

module.exports = router;
