// db.js —— 数据层：使用 Node 22 内置 node:sqlite，真 SQL + 参数化查询
// 对应实验六的约定：所有查询一律使用占位符参数（?），禁止字符串拼接，杜绝 SQL 注入
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('shop.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS goods (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    gname         TEXT    NOT NULL,
    gprice        REAL    NOT NULL,
    stock         INTEGER NOT NULL DEFAULT 0,
    category      TEXT    NOT NULL DEFAULT '未分类',
    thumb         TEXT    NOT NULL DEFAULT '',
    description   TEXT    NOT NULL DEFAULT '',
    specs         TEXT    NOT NULL DEFAULT '[]',
    cost_price    REAL    NOT NULL DEFAULT 0,   -- 敏感字段：进货价（脱敏对象）
    supplier_code TEXT    NOT NULL DEFAULT ''   -- 敏感字段：供应商编码（脱敏对象）
  )
`);

// 首次运行时播种演示数据
const { total } = db.prepare('SELECT COUNT(*) AS total FROM goods').get();
if (total === 0) {
  const categories = ['手机数码', '家用电器', '服饰鞋包', '食品生鲜'];
  const names = {
    '手机数码': ['旗舰智能手机 Pro', '无线降噪耳机', '智能手表 S4', '快充移动电源 2W', '4K 运动相机'],
    '家用电器': ['变频空调 1.5 匹', '滚筒洗衣机 10kg', '破壁料理机', '空气净化器 Pro', '电饭煲 4L'],
    '服饰鞋包': ['男士休闲夹克', '女士羊毛大衣', '缓震跑鞋', '双肩背包 20L', '纯棉基础 T 恤'],
    '食品生鲜': ['有机牛奶 12 盒装', '深海三文鱼段', '云南咖啡豆 1kg', '当季赣南脐橙 5kg', '每日坚果 30 包']
  };
  const insert = db.prepare(
    'INSERT INTO goods (gname, gprice, stock, category, thumb, description, specs, cost_price, supplier_code) VALUES (?,?,?,?,?,?,?,?,?)'
  );
  let i = 0;
  for (const cat of categories) {
    names[cat].forEach((name, j) => {
      i++;
      const price = +(19.9 + i * 37.7).toFixed(2);
      insert.run(
        name,
        price,
        8 + ((i * 13) % 120),
        cat,
        `https://picsum.photos/seed/g${i}/400/400`,
        `${name} —— ${cat}类精选商品，编号 G-${String(i).padStart(3, '0')}。支持七天无理由退换。`,
        JSON.stringify([`规格${j + 1}A`, `规格${j + 1}B`]),
        +(price * 0.62).toFixed(2),          // 敏感：进货价
        `SUP-${1000 + (i * 7) % 900}`        // 敏感：供应商编码
      );
    });
  }
  console.log('[db] 已播种 20 条演示商品数据');
}

module.exports = db;
