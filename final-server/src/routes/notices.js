const express = require('express');
const { db } = require('../db');
const { ok, fail } = require('../utils/resp');
const { authRequired, adminRequired } = require('../middleware/auth');

const router = express.Router();

// GET /api/notices?page=&size=  (public)
router.get('/', (req, res) => {
  let page = parseInt(req.query.page, 10) || 1;
  let size = parseInt(req.query.size, 10) || 10;
  if (page < 1) page = 1;
  if (size < 1 || size > 50) size = 10;
  const total = db.prepare('SELECT COUNT(*) AS c FROM notices').get().c;
  const list = db.prepare(
    'SELECT * FROM notices ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?'
  ).all(size, (page - 1) * size);
  ok(res, { list, total, page, size });
});

// GET /api/notices/:id
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM notices WHERE id = ?').get(req.params.id);
  if (!row) return fail(res, 404, '公告不存在');
  ok(res, row);
});

// POST /api/notices  (admin)
router.post('/', authRequired, adminRequired, (req, res) => {
  const { title, content } = req.body || {};
  if (!title || title.trim().length < 2) return fail(res, 400, '标题至少 2 个字符');
  const info = db.prepare('INSERT INTO notices (title, content, publisher) VALUES (?, ?, ?)')
    .run(title.trim(), content || '', req.user.username);
  ok(res, { id: info.lastInsertRowid }, '公告发布成功');
});

// PUT /api/notices/:id  (admin)
router.put('/:id', authRequired, adminRequired, (req, res) => {
  const row = db.prepare('SELECT * FROM notices WHERE id = ?').get(req.params.id);
  if (!row) return fail(res, 404, '公告不存在');
  const { title, content } = req.body || {};
  db.prepare('UPDATE notices SET title = ?, content = ? WHERE id = ?')
    .run(title ?? row.title, content ?? row.content, row.id);
  ok(res, null, '更新成功');
});

// DELETE /api/notices/:id  (admin)
router.delete('/:id', authRequired, adminRequired, (req, res) => {
  const info = db.prepare('DELETE FROM notices WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return fail(res, 404, '公告不存在');
  ok(res, null, '删除成功');
});

module.exports = router;
