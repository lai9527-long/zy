// goodsController.js —— PC 端控制器（复用实验六的 /api/goods）
// 与移动端的差异：PC 端字段更全（含描述、分类），但同样经过脱敏中间件
const db = require('../db');
const { maskText } = require('../middleware/mask');

// GET /api/goods?keyword=&page=1&size=10
exports.list = (req, res) => {
  const keyword = (req.query.keyword || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 10));

  const where = [];
  const params = [];
  if (keyword) {
    where.push('gname LIKE ?');
    params.push(`%${keyword}%`);
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM goods ${whereSql}`)
    .get(...params);

  const rows = db
    .prepare(
      `SELECT id, gname, gprice, stock, category, thumb, description,
              cost_price, supplier_code
       FROM goods ${whereSql} ORDER BY id LIMIT ? OFFSET ?`
    )
    .all(...params, size, (page - 1) * size);

  // PC 端脱敏：进货价不回传，供应商编码只给打码版
  const data = rows.map(({ cost_price, supplier_code, ...rest }) => ({
    ...rest,
    supplier_masked: maskText(supplier_code)
  }));

  res.json({ code: 200, message: 'success', data, total });
};
