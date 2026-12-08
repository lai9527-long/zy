const express = require('express');
const { db } = require('../db');
const { ok, fail } = require('../utils/resp');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
const CATEGORIES = ['证件卡片', '电子产品', '书籍文具', '衣物配饰', '钥匙钱包', '其他'];

// GET /api/lost-found?type=&category=&keyword=&status=&page=&size=
router.get('/', (req, res) => {
  const { type, category, keyword, status } = req.query;
  let page = parseInt(req.query.page, 10) || 1;
  let size = parseInt(req.query.size, 10) || 10;
  if (page < 1) page = 1;
  if (size < 1 || size > 50) size = 10;

  const where = [];
  const params = [];
  if (type && ['lost', 'found'].includes(type)) { where.push('lf.type = ?'); params.push(type); }
  if (category && CATEGORIES.includes(category)) { where.push('lf.category = ?'); params.push(category); }
  if (status && ['open', 'resolved', 'closed'].includes(status)) { where.push('lf.status = ?'); params.push(status); }
  if (keyword) {
    where.push('(lf.title LIKE ? OR lf.description LIKE ? OR lf.location LIKE ?)');
    const kw = `%${keyword}%`;
    params.push(kw, kw, kw);
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const total = db.prepare(`SELECT COUNT(*) AS c FROM lost_found lf ${whereSql}`).get(...params).c;
  const list = db.prepare(`
    SELECT lf.*, u.name AS publisher
    FROM lost_found lf LEFT JOIN users u ON u.id = lf.user_id
    ${whereSql}
    ORDER BY lf.created_at DESC, lf.id DESC
    LIMIT ? OFFSET ?
  `).all(...params, size, (page - 1) * size);

  ok(res, { list, total, page, size, categories: CATEGORIES });
});

// GET /api/lost-found/mine
router.get('/mine', authRequired, (req, res) => {
  const list = db.prepare('SELECT * FROM lost_found WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  ok(res, list);
});

// GET /api/lost-found/:id
router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT lf.*, u.name AS publisher FROM lost_found lf
    LEFT JOIN users u ON u.id = lf.user_id WHERE lf.id = ?
  `).get(req.params.id);
  if (!row) return fail(res, 404, '信息不存在');
  ok(res, row);
});

// POST /api/lost-found
router.post('/', authRequired, (req, res) => {
  const { type, title, category, description, location, contact, image } = req.body || {};
  if (!['lost', 'found'].includes(type)) return fail(res, 400, '类型必须为 lost 或 found');
  if (!title || title.trim().length < 2) return fail(res, 400, '标题至少 2 个字符');
  const cat = CATEGORIES.includes(category) ? category : '其他';
  const info = db.prepare(`
    INSERT INTO lost_found (user_id, type, title, category, description, location, contact, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, type, title.trim(), cat, description || '', location || '', contact || '', image || '');
  ok(res, { id: info.lastInsertRowid }, '发布成功');
});

function getOwnedOrAdmin(req, res) {
  const row = db.prepare('SELECT * FROM lost_found WHERE id = ?').get(req.params.id);
  if (!row) { fail(res, 404, '信息不存在'); return null; }
  if (row.user_id !== req.user.id && req.user.role !== 'admin') {
    fail(res, 403, '只能操作自己发布的信息'); return null;
  }
  return row;
}

// PUT /api/lost-found/:id  (owner or admin; edit fields or change status)
router.put('/:id', authRequired, (req, res) => {
  const row = getOwnedOrAdmin(req, res);
  if (!row) return;
  const { title, category, description, location, contact, image, status } = req.body || {};
  if (status && !['open', 'resolved', 'closed'].includes(status)) return fail(res, 400, '非法状态');
  db.prepare(`
    UPDATE lost_found SET title = ?, category = ?, description = ?, location = ?, contact = ?, image = ?, status = ?
    WHERE id = ?
  `).run(
    title ?? row.title,
    CATEGORIES.includes(category) ? category : row.category,
    description ?? row.description,
    location ?? row.location,
    contact ?? row.contact,
    image ?? row.image,
    status ?? row.status,
    row.id
  );
  ok(res, null, '更新成功');
});

// DELETE /api/lost-found/:id  (owner or admin)
router.delete('/:id', authRequired, (req, res) => {
  const row = getOwnedOrAdmin(req, res);
  if (!row) return;
  db.prepare('DELETE FROM lost_found WHERE id = ?').run(row.id);
  ok(res, null, '删除成功');
});

module.exports = router;
