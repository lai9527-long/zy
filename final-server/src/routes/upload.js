const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { ok, fail } = require('../utils/resp');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allow = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allow.includes(ext)) return cb(new Error('仅支持 jpg/png/gif/webp 图片'));
    cb(null, true);
  }
});

// POST /api/upload  (auth) — returns a servable URL path
router.post('/', authRequired, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return fail(res, 400, err.message);
    if (!req.file) return fail(res, 400, '未接收到文件');
    ok(res, { url: `/uploads/${req.file.filename}` }, '上传成功');
  });
});

module.exports = router;
