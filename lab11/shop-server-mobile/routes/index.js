// routes/index.js —— 路由装配
const express = require('express');
const rateLimit = require('../middleware/rateLimit');
const { maskGoods } = require('../middleware/mask');
const goodsController = require('../controllers/goodsController');
const mobileController = require('../controllers/mobileController');

const router = express.Router();

// ---------- PC 端（实验六已有接口，保持兼容） ----------
router.get('/goods', maskGoods, goodsController.list);

// ---------- 移动端专用接口组 ----------
// 限流只挂在移动端组上：同一 IP 每分钟最多 60 次，超出返回 429
const mobile = express.Router();
mobile.use(rateLimit);

mobile.get('/goods', maskGoods, mobileController.list);        // 精简列表 + 分页
mobile.get('/goods/:id', maskGoods, mobileController.detail);  // 详情
mobile.get('/categories', mobileController.categories);        // 分类去重

router.use('/mobile', mobile);

module.exports = router;
