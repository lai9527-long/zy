const express = require('express');
const { db } = require('../db');
const { ok } = require('../utils/resp');
const { authRequired, adminRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired, adminRequired);

// GET /api/admin/stats  — dashboard aggregates
router.get('/stats', (req, res) => {
  const users = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").get().c;
  const lostOpen = db.prepare("SELECT COUNT(*) AS c FROM lost_found WHERE type='lost' AND status='open'").get().c;
  const foundOpen = db.prepare("SELECT COUNT(*) AS c FROM lost_found WHERE type='found' AND status='open'").get().c;
  const resolved = db.prepare("SELECT COUNT(*) AS c FROM lost_found WHERE status='resolved'").get().c;
  const activities = db.prepare('SELECT COUNT(*) AS c FROM activities').get().c;
  const enrollments = db.prepare('SELECT COUNT(*) AS c FROM enrollments').get().c;

  // lost/found posts per day for the last 7 days (SQLite date functions)
  const trend = db.prepare(`
    SELECT date(created_at) AS day,
           SUM(CASE WHEN type='lost' THEN 1 ELSE 0 END) AS lost,
           SUM(CASE WHEN type='found' THEN 1 ELSE 0 END) AS found
    FROM lost_found
    WHERE created_at >= date('now', '-6 days')
    GROUP BY date(created_at)
    ORDER BY day
  `).all();

  // category distribution
  const categories = db.prepare(`
    SELECT category, COUNT(*) AS count FROM lost_found GROUP BY category ORDER BY count DESC
  `).all();

  // hot activities by enrollment
  const hotActivities = db.prepare(`
    SELECT a.title, COUNT(e.id) AS enrolled, a.quota
    FROM activities a LEFT JOIN enrollments e ON e.activity_id = a.id
    GROUP BY a.id ORDER BY enrolled DESC LIMIT 5
  `).all();

  ok(res, { users, lostOpen, foundOpen, resolved, activities, enrollments, trend, categories, hotActivities });
});

// GET /api/admin/users  — user management list
router.get('/users', (req, res) => {
  let page = parseInt(req.query.page, 10) || 1;
  let size = parseInt(req.query.size, 10) || 10;
  if (page < 1) page = 1;
  if (size < 1 || size > 50) size = 10;
  const total = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const list = db.prepare(`
    SELECT id, username, name, role, created_at FROM users ORDER BY id LIMIT ? OFFSET ?
  `).all(size, (page - 1) * size);
  ok(res, { list, total, page, size });
});

module.exports = router;
