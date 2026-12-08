const express = require('express');
const { db } = require('../db');
const { ok, fail } = require('../utils/resp');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// GET /api/courses  (my timetable, grouped by weekday on client)
router.get('/', authRequired, (req, res) => {
  const list = db.prepare(
    'SELECT * FROM courses WHERE user_id = ? ORDER BY weekday, start_section'
  ).all(req.user.id);
  ok(res, list);
});

// POST /api/courses
router.post('/', authRequired, (req, res) => {
  const { name, teacher, location, weekday, start_section, end_section, weeks } = req.body || {};
  if (!name || name.trim().length < 2) return fail(res, 400, '课程名至少 2 个字符');
  const wd = parseInt(weekday, 10);
  const ss = parseInt(start_section, 10);
  const es = parseInt(end_section, 10);
  if (!(wd >= 1 && wd <= 7)) return fail(res, 400, '星期必须为 1-7');
  if (!(ss >= 1 && es >= ss && es <= 12)) return fail(res, 400, '节次范围不合法（1-12，结束节 ≥ 开始节）');

  // conflict check: same weekday overlapping sections
  const conflict = db.prepare(`
    SELECT id, name FROM courses
    WHERE user_id = ? AND weekday = ? AND NOT (end_section < ? OR start_section > ?)
  `).get(req.user.id, wd, ss, es);
  if (conflict) return fail(res, 409, `与已有课程「${conflict.name}」时间冲突`);

  const info = db.prepare(`
    INSERT INTO courses (user_id, name, teacher, location, weekday, start_section, end_section, weeks)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, name.trim(), teacher || '', location || '', wd, ss, es, weeks || '1-16');
  ok(res, { id: info.lastInsertRowid }, '课程添加成功');
});

// DELETE /api/courses/:id
router.delete('/:id', authRequired, (req, res) => {
  const info = db.prepare('DELETE FROM courses WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (info.changes === 0) return fail(res, 404, '课程不存在或无权删除');
  ok(res, null, '删除成功');
});

module.exports = router;
