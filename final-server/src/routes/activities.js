const express = require('express');
const { db } = require('../db');
const { ok, fail } = require('../utils/resp');
const { authRequired, adminRequired } = require('../middleware/auth');

const router = express.Router();

// GET /api/activities?keyword=&page=&size=
router.get('/', (req, res) => {
  const { keyword } = req.query;
  let page = parseInt(req.query.page, 10) || 1;
  let size = parseInt(req.query.size, 10) || 10;
  if (page < 1) page = 1;
  if (size < 1 || size > 50) size = 10;

  const where = keyword ? 'WHERE title LIKE ? OR location LIKE ?' : '';
  const params = keyword ? [`%${keyword}%`, `%${keyword}%`] : [];
  const total = db.prepare(`SELECT COUNT(*) AS c FROM activities ${where}`).get(...params).c;
  const list = db.prepare(`
    SELECT a.*, (SELECT COUNT(*) FROM enrollments e WHERE e.activity_id = a.id) AS enrolled
    FROM activities a ${where}
    ORDER BY a.start_time ASC
    LIMIT ? OFFSET ?
  `).all(...params, size, (page - 1) * size);
  ok(res, { list, total, page, size });
});

// GET /api/activities/mine/enrolled
router.get('/mine/enrolled', authRequired, (req, res) => {
  const list = db.prepare(`
    SELECT a.*, e.created_at AS enrolled_at
    FROM enrollments e JOIN activities a ON a.id = e.activity_id
    WHERE e.user_id = ? ORDER BY e.created_at DESC
  `).all(req.user.id);
  ok(res, list);
});

// GET /api/activities/:id
router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT a.*, (SELECT COUNT(*) FROM enrollments e WHERE e.activity_id = a.id) AS enrolled
    FROM activities a WHERE a.id = ?
  `).get(req.params.id);
  if (!row) return fail(res, 404, '活动不存在');
  ok(res, row);
});

// POST /api/activities  (admin)
router.post('/', authRequired, adminRequired, (req, res) => {
  const { title, cover, description, location, start_time, end_time, quota } = req.body || {};
  if (!title || !start_time || !end_time) return fail(res, 400, '标题、开始与结束时间必填');
  const info = db.prepare(`
    INSERT INTO activities (title, cover, description, location, start_time, end_time, quota, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, cover || '', description || '', location || '', start_time, end_time, quota || 0, req.user.id);
  ok(res, { id: info.lastInsertRowid }, '活动创建成功');
});

// PUT /api/activities/:id  (admin)
router.put('/:id', authRequired, adminRequired, (req, res) => {
  const row = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id);
  if (!row) return fail(res, 404, '活动不存在');
  const { title, cover, description, location, start_time, end_time, quota } = req.body || {};
  db.prepare(`
    UPDATE activities SET title=?, cover=?, description=?, location=?, start_time=?, end_time=?, quota=? WHERE id=?
  `).run(
    title ?? row.title, cover ?? row.cover, description ?? row.description,
    location ?? row.location, start_time ?? row.start_time, end_time ?? row.end_time,
    quota ?? row.quota, row.id
  );
  ok(res, null, '更新成功');
});

// DELETE /api/activities/:id  (admin) — cascades enrollments in one transaction
router.delete('/:id', authRequired, adminRequired, (req, res) => {
  const row = db.prepare('SELECT id FROM activities WHERE id = ?').get(req.params.id);
  if (!row) return fail(res, 404, '活动不存在');
  const tx = db.transaction((id) => {
    db.prepare('DELETE FROM enrollments WHERE activity_id = ?').run(id);
    db.prepare('DELETE FROM activities WHERE id = ?').run(id);
  });
  tx(row.id);
  ok(res, null, '删除成功');
});

// POST /api/activities/:id/enroll
// Transaction + UNIQUE(activity_id, user_id) => idempotent under retries/concurrency.
router.post('/:id/enroll', authRequired, (req, res) => {
  const act = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id);
  if (!act) return fail(res, 404, '活动不存在');

  try {
    const tx = db.transaction((activityId, userId) => {
      const dup = db.prepare('SELECT id FROM enrollments WHERE activity_id = ? AND user_id = ?')
        .get(activityId, userId);
      if (dup) return 'already';
      if (act.quota > 0) {
        const cnt = db.prepare('SELECT COUNT(*) AS c FROM enrollments WHERE activity_id = ?').get(activityId).c;
        if (cnt >= act.quota) return 'full';
      }
      db.prepare('INSERT INTO enrollments (activity_id, user_id) VALUES (?, ?)').run(activityId, userId);
      return 'ok';
    });
    const result = tx(act.id, req.user.id);
    if (result === 'already') return ok(res, null, '已报名，请勿重复提交');
    if (result === 'full') return fail(res, 409, '活动名额已满');
    ok(res, null, '报名成功');
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return ok(res, null, '已报名，请勿重复提交');
    throw e;
  }
});

// DELETE /api/activities/:id/enroll
router.delete('/:id/enroll', authRequired, (req, res) => {
  const info = db.prepare('DELETE FROM enrollments WHERE activity_id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);
  if (info.changes === 0) return fail(res, 404, '未报名该活动');
  ok(res, null, '已取消报名');
});

module.exports = router;
