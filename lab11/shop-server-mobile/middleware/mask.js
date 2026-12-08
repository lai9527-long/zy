// mask.js —— 敏感字段脱敏中间件（复用实验六的逻辑）
// 对外输出的商品数据一律剥离 cost_price / supplier_code，
// 需要展示"内部编码"的场景用 maskText 打码，绝不回传明文。
const SENSITIVE_FIELDS = ['cost_price', 'supplier_code'];

function maskText(str) {
  if (!str) return '***';
  const s = String(str);
  if (s.length <= 2) return '***';
  return s.slice(0, 3) + '****';
}

// res.maskedRows 已在控制器中按需生成；本中间件做最后一道兜底过滤
function maskGoods(req, res, next) {
  const rawSend = res.json.bind(res);
  res.json = (body) => {
    const walk = (rows) => {
      if (!Array.isArray(rows)) return rows;
      return rows.map((row) => {
        const clone = { ...row };
        // 兜底：即使控制器漏删，这里也强制剥离敏感明文字段
        for (const f of SENSITIVE_FIELDS) delete clone[f];
        if (clone.supplier_masked === undefined && row.supplier_code) {
          clone.supplier_masked = maskText(row.supplier_code);
        }
        return clone;
      });
    };
    if (body && body.data !== undefined) {
      body.data = walk(body.data);
    }
    return rawSend(body);
  };
  next();
}

module.exports = { maskGoods, maskText, SENSITIVE_FIELDS };
