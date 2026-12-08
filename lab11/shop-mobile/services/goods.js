// services/goods.js —— 商品接口统一收口（页面不直接拼 URL，便于维护）
// 注意：目录名用 services 而不是 api，避免与 manifest.json 的 "/api" 代理前缀
// 在 vite dev 下撞名（@/api/goods.js 会被解析成 /api/goods.js 而被代理劫持）
import request from '@/utils/request.js';

// 商品列表（精简字段 + keyword 模糊查询 + 分类过滤 + 分页）
export function getGoodsList({ keyword = '', category = '', page = 1, size = 10 } = {}) {
  return request.get('/api/mobile/goods', { keyword, category, page, size });
}

// 商品详情
export function getGoodsDetail(id) {
  return request.get(`/api/mobile/goods/${id}`);
}

// 分类列表（去重）
export function getCategories() {
  return request.get('/api/mobile/categories', {}, { showLoading: false });
}
