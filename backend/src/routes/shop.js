const express = require('express');
const router = express.Router();
const { getShopBySlug } = require('../services/shop.service');

// GET /api/shop/:slug
router.get('/:slug', async (req, res) => {
  const shop = await getShopBySlug(req.params.slug.toLowerCase());
  res.json({ success: true, data: shop });
});

module.exports = router;
