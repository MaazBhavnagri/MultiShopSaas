const express = require('express');
const router = express.Router();
const { getQueueByShop } = require('../services/queue.service');

// GET /api/queue/:shopId — current queue state (public)
router.get('/:shopId', async (req, res) => {
  const queue = await getQueueByShop(req.params.shopId);
  res.json({ success: true, data: queue });
});

module.exports = router;
