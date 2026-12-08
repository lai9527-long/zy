// mobileController.js —— 移动端控制器
// 统一响应结构 { code, message, data, total }；全部使用参数化查询
const db = require('../db');
const { maskText } = require('../middleware/mask');

// 移动端精简字段：id、gname、gprice、stock、thumb（比 PC 端字段更少 + 带缩略图）
const MOBILE_LIST_FIELDS = 'id, gname, gprice, stock, thumb';

function ok(res, data, total = 0, message = 'success') {
  res.json({ code: 200, message, data, total });
}

function fail(res, code, message) {
  res.json({ code, message, data: null, total: 0 });
}

// GET /api/mobile/goods?keyword=&category=&page=1&size=10
exports.list = (req, res) => {
  const keyword = (req.query.keyword || '').trim();
  const category = (req.query.category || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 10)); // size 默认 10

  // 动态 WHERE，但条件值全部走占位符参数
  const where = [];
  const params = [];
  if (keyword) {
    where.push('gname LIKE ?');
    params.push(`%${keyword}%`);
  }
  if (category) {
    where.push('category = ?');
    params.push(category);
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM goods ${whereSql}`)
    .get(...params);

  const rows = db
    .prepare(
      `SELECT ${MOBILE_LIST_FIELDS} FROM goods ${whereSql}
       ORDER BY id LIMIT ? OFFSET ?`
    )
    .all(...params, size, (page - 1) * size);

  ok(res, rows, total);
};

// GET /api/mobile/goods/:id
exports.detail = (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id <= 0) {
    return fail(res, 400, '参数错误：id 必须为正整数');
  }

  const row = db
    .prepare(
      `SELECT id, gname, gprice, stock, thumb, description, specs, category, supplier_code
       FROM goods WHERE id = ?`
    )
    .get(id);

  if (!row) return fail(res, 404, '商品不存在');

  // 详情页需要规格列表；供应商编码只回传打码版本（脱敏）
  const detail = {
    ...row,
    specs: JSON.parse(row.specs || '[]'),
    supplier_code: undefined,
    supplier_masked: maskText(row.supplier_code)
  };
  delete detail.supplier_code;

  ok(res, detail, 1);
};

// GET /api/mobile/categories
exports.categories = (req, res) => {
  const rows = db
    .prepare('SELECT DISTINCT category FROM goods ORDER BY category')
    .all();
  ok(res, rows.map((r) => r.category), rows.length);
};
