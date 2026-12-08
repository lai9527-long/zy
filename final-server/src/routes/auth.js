const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { ok, fail } = require('../utils/resp');
const { signToken, authRequired } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { username, password, name } = req.body || {};
  if (!username || !password) return fail(res, 400, '用户名和密码不能为空');
  if (username.length < 3 || username.length > 20) return fail(res, 400, '用户名长度需为 3-20 位');
  if (password.length < 6) return fail(res, 400, '密码长度至少 6 位');

  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) return fail(res, 409, '用户名已被注册');

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare('INSERT INTO users (username, password, name) VALUES (?, ?, ?)')
    .run(username, hash, name || username);
  const user = db.prepare('SELECT id, username, name, role, avatar FROM users WHERE id = ?').get(info.lastInsertRowid);
  ok(res, { token: signToken(user), user }, '注册成功');
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return fail(res, 400, '用户名和密码不能为空');
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!row || !bcrypt.compareSync(password, row.password)) return fail(res, 401, '用户名或密码错误');
  const user = { id: row.id, username: row.username, name: row.name, role: row.role, avatar: row.avatar };
  ok(res, { token: signToken(user), user }, '登录成功');
});

// GET /api/auth/profile
router.get('/profile', authRequired, (req, res) => {
  const row = db.prepare('SELECT id, username, name, role, avatar, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!row) return fail(res, 404, '用户不存在');
  ok(res, row);
});

module.exports = router;
