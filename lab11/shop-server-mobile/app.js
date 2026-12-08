// app.js —— 实验十一：复用实验六 Express 后端并扩展移动端接口
const express = require('express');
const cors = require('cors');

// 启动时初始化数据库（建表 + 播种）
require('./db');

const routes = require('./routes');

const app = express();
const PORT = 3000;

// ---------- CORS（任务3：后端开启 CORS 作为 H5 代理的补充） ----------
// 注意：H5 代理与 CORS 二选一即可；两处都配时不要重复设置响应头
app.use(
  cors({
    origin: ['http://localhost:8080', 'http://localhost:5173'],
    credentials: true
  })
);

app.use(express.json());

// ---------- 业务路由 ----------
app.use('/api', routes);

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在: ' + req.originalUrl, data: null, total: 0 });
});

// ---------- 统一错误处理 ----------
app.use((err, req, res, next) => {
  console.error('[error]', err.message);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null, total: 0 });
});

app.listen(PORT, () => {
  console.log(`shop-server-mobile 已启动: http://localhost:${PORT}`);
  console.log(`  PC 端兼容接口:   GET /api/goods?keyword=&page=&size=`);
  console.log(`  移动端商品列表:  GET /api/mobile/goods?keyword=&category=&page=&size=`);
  console.log(`  移动端商品详情:  GET /api/mobile/goods/:id`);
  console.log(`  移动端分类列表:  GET /api/mobile/categories`);
  console.log(`  限流规则: 同一 IP 每分钟 60 次，超出返回 429`);
});
