const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { initDb } = require('./db');

initDb();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// static assets: uploaded images + generated AIGC assets
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));
app.use('/assets', express.static(path.join(__dirname, '..', 'assets')));

// health check
app.get('/api/health', (req, res) => res.json({ code: 0, msg: 'ok', data: { status: 'up' } }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/lost-found', require('./routes/lostfound'));
app.use('/api/activities', require('./routes/activities'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/notices', require('./routes/notices'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/upload', require('./routes/upload'));

// 404 for unknown api routes
app.use('/api', (req, res) => res.status(404).json({ code: 404, msg: '接口不存在', data: null }));

// centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[server error]', err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

app.listen(PORT, () => {
  console.log(`Campus service API listening on http://localhost:${PORT}`);
});
