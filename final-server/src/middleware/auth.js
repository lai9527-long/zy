const jwt = require('jsonwebtoken');
const { fail } = require('../utils/resp');

const JWT_SECRET = process.env.JWT_SECRET || 'campus-dev-secret-change-in-prod';
const TOKEN_TTL = '7d';

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

// Require a valid Bearer token; attaches req.user = { id, username, role }
function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return fail(res, 401, '未登录或登录已过期');
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return fail(res, 401, '登录状态无效，请重新登录');
  }
}

function adminRequired(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return fail(res, 403, '无管理员权限');
  next();
}

module.exports = { signToken, authRequired, adminRequired, JWT_SECRET };
