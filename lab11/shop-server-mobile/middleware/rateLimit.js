// rateLimit.js —— 简单接口限流中间件
// 规则：同一 IP 每分钟最多 60 次请求，超出直接返回 429
// 实现：固定窗口计数器（Map: ip -> { count, windowStart }）
const WINDOW_MS = 60 * 1000; // 1 分钟窗口
const MAX_REQUESTS = 60;     // 窗口内最大请求数

const buckets = new Map();

// 定期清理过期窗口，防止 Map 无限膨胀
setInterval(() => {
  const now = Date.now();
  for (const [ip, b] of buckets) {
    if (now - b.windowStart >= WINDOW_MS) buckets.delete(ip);
  }
}, WINDOW_MS).unref();

function rateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();

  let bucket = buckets.get(ip);
  if (!bucket || now - bucket.windowStart >= WINDOW_MS) {
    bucket = { count: 0, windowStart: now };
    buckets.set(ip, bucket);
  }

  bucket.count += 1;

  if (bucket.count > MAX_REQUESTS) {
    const retryAfter = Math.ceil((bucket.windowStart + WINDOW_MS - now) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      code: 429,
      message: `请求过于频繁，同一 IP 每分钟最多 ${MAX_REQUESTS} 次，请 ${retryAfter} 秒后重试`,
      data: null,
      total: 0
    });
  }

  // 暴露剩余次数，方便前端/Postman 验证
  res.set('X-RateLimit-Limit', String(MAX_REQUESTS));
  res.set('X-RateLimit-Remaining', String(Math.max(0, MAX_REQUESTS - bucket.count)));
  next();
}

module.exports = rateLimit;
