const express = require('express');
const router = express.Router();
const { getMenuByShop, getMenuItemById } = require('../services/menu.service');

// GET /api/menu/:shopId — full menu with categories
router.get('/:shopId', async (req, res) => {
  const menu = await getMenuByShop(req.params.shopId);
  res.json({ success: true, data: menu });
});

// GET /api/menu/:shopId/:itemId — single item
router.get('/:shopId/:itemId', async (req, res) => {
  const item = await getMenuItemById(req.params.shopId, req.params.itemId);
  res.json({ success: true, data: item });
});

module.exports = router;
