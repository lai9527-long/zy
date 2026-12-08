/**
 * 开发环境本地 Mock。
 * 动机：实验环境没有后端，但又必须让组件走完整的 request.js 链路（拦截器、错误收敛、分页字段），
 * 因此在 axios adapter 层拦截，而不是在组件里写死假数据 —— 后者会让"可运行"变成假的可运行。
 */
import { http } from '../utils/request'

/**
 * 生成内联 SVG 占位图，避免依赖外网图床。
 * @param {string} label 图上的文字
 * @param {string} from 渐变起始色
 * @param {string} to 渐变结束色
 * @returns {string} data URI
 */
function placeholder(label, from, to) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
</linearGradient></defs>
<rect width="800" height="600" fill="url(#g)"/>
<text x="400" y="320" font-size="44" font-family="sans-serif" fill="#ffffff" text-anchor="middle">${label}</text>
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const CATEGORY_NAME = { 1: '数码', 2: '家居', 3: '食品' }

/** 列表用的 24 条商品，价格与库存刻意混入 0 库存与小数，便于验证格式化与标红 */
const GOODS_LIST = Array.from({ length: 24 }, (_, i) => {
  const id = 1001 + i
  const category = (i % 3) + 1
  return {
    id,
    name: `${CATEGORY_NAME[category]}好物 ${id} 号`,
    description: `这是 ${id} 号商品的简介，用于验证搜索结果展示。`,
    price: Number((99 + i * 37.5).toFixed(2)),
    stock: i % 5 === 0 ? 0 : 3 + i,
    category
  }
})

/** 详情用的固定样本：2 组规格、4 个 SKU，其中 1 个组合故意为 0 库存 */
const GOODS_DETAIL = {
  id: 1001,
  name: '云感降噪耳机 Pro',
  subtitle: '双馈降噪 · 42dB 深度 · 单次续航 9 小时',
  basePrice: 899,
  images: [
    placeholder('主图 · 正面', '#5b8def', '#8ec5ff'),
    placeholder('细节 · 耳罩', '#33c1a8', '#9be3d4'),
    placeholder('场景 · 通勤', '#f2a154', '#ffd3a8'),
    placeholder('包装 · 配件', '#8d6cf0', '#cfc0ff')
  ],
  specs: [
    {
      name: '颜色',
      options: [
        { id: 'c1', label: '曜石黑' },
        { id: 'c2', label: '雾霾蓝' }
      ]
    },
    {
      name: '套装',
      options: [
        { id: 'k1', label: '标准版' },
        { id: 'k2', label: '充电盒套装' }
      ]
    }
  ],
  skus: [
    { id: 'sk-1', specIds: ['c1', 'k1'], price: 899, stock: 12 },
    { id: 'sk-2', specIds: ['c1', 'k2'], price: 1099, stock: 0 },
    { id: 'sk-3', specIds: ['c2', 'k1'], price: 949, stock: 5 },
    { id: 'sk-4', specIds: ['c2', 'k2'], price: 1149, stock: 3 }
  ]
}

/**
 * 统一构造 axios 响应对象。
 * @param {object} config 原请求配置
 * @param {object} body 业务响应体
 * @returns {object} axios 可直接消费的 response
 */
function respond(config, body) {
  return { data: body, status: 200, statusText: 'OK', headers: {}, config }
}

/**
 * 安装 Mock adapter。仅在 VITE_USE_MOCK 不为 'false' 时生效。
 */
export function installMock() {
  http.defaults.adapter = (config) => {
    const method = (config.method || 'get').toLowerCase()
    const url = config.url || ''
    const params = config.params || {}

    return new Promise((resolve) => {
      setTimeout(() => {
        if (method === 'delete' && /^\/goods\/\d+$/.test(url)) {
          resolve(respond(config, { code: 0, message: 'ok', data: true }))
          return
        }

        if (method === 'get' && /^\/goods\/\d+$/.test(url)) {
          const id = Number(url.split('/').pop())
          const detail = id === GOODS_DETAIL.id ? GOODS_DETAIL : { ...GOODS_DETAIL, id }
          resolve(respond(config, { code: 0, message: 'ok', data: detail }))
          return
        }

        if (method === 'get' && url === '/goods') {
          const keyword = String(params.keyword || '').trim()
          const filtered = GOODS_LIST.filter((item) => {
            const hitKeyword = !keyword || item.name.includes(keyword) || String(item.id).includes(keyword)
            const hitCategory = !params.category || item.category === Number(params.category)
            return hitKeyword && hitCategory
          })
          const page = Number(params.page) || 1
          const pageSize = Number(params.pageSize) || 10
          const start = (page - 1) * pageSize
          resolve(
            respond(config, {
              code: 0,
              message: 'ok',
              data: filtered.slice(start, start + pageSize),
              total: filtered.length
            })
          )
          return
        }

        resolve(respond(config, { code: 404, message: `Mock 未实现：${method.toUpperCase()} ${url}`, data: null }))
      }, 180)
    })
  }
}
