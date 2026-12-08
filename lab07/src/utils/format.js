/**
 * 通用格式化工具。
 * 动机：金额、手机号、优惠计算在列表页与详情页重复出现，
 * 集中一处实现，保证两处展示口径一致，也便于单测覆盖边界。
 */

/** 金额展示上限，超过视为非法输入（防止 toFixed 在 1e21 以上退化为科学计数法） */
const MAX_AMOUNT = 1e15

/** 阶梯满减配置，按门槛从高到低排列，命中第一条即返回 */
export const DISCOUNT_TIERS = [
  { threshold: 999, off: 150 },
  { threshold: 599, off: 80 },
  { threshold: 299, off: 30 }
]

/**
 * 金额格式化：千分位 + 固定两位小数。
 * 动机：后端返回的金额是 number 或字符串，直接渲染会出现 `1999` 与 `1999.00` 两种口径，
 * 结算页和列表页对不上账。
 * @param {number|string} value 金额，允许字符串（后端 long 转字符串避免精度丢失）
 * @returns {string} 形如 `1,234.50`；无法解析时返回占位符 `--`
 */
export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return '--'
  const num = Number(value)
  if (!Number.isFinite(num) || Math.abs(num) >= MAX_AMOUNT) return '--'

  const [intPart, decPart] = Math.abs(num).toFixed(2).split('.')
  const withSeparator = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${num < 0 ? '-' : ''}${withSeparator}.${decPart}`
}

/**
 * 手机号脱敏。
 * 动机：订单列表、客服工单需要展示收件人手机号，完整号码属于个人信息，
 * 按规范只保留前 3 位与后 4 位。
 * @param {string|number} phone 手机号
 * @returns {string} 11 位号码返回 `138****8000`；非 11 位按同样长度做脱敏兜底；空值返回空串
 */
export function maskPhone(phone) {
  if (phone === null || phone === undefined) return ''
  const s = String(phone).trim().replace(/\s/g, '')
  if (s === '') return ''
  if (/^\d{11}$/.test(s)) return `${s.slice(0, 3)}****${s.slice(-4)}`
  if (s.length <= 2) return '*'.repeat(s.length)
  return `${s.slice(0, 1)}${'*'.repeat(s.length - 2)}${s.slice(-1)}`
}

/**
 * 阶梯满减计算。
 * 动机：活动规则是"满 299 减 30 / 满 599 减 80 / 满 999 减 150"，
 * 只命中最高的那一档，不做累加，也允许不满足门槛时返回 0（而不是负数）。
 * @param {number|string} amount 订单金额（优惠前）
 * @returns {number} 可抵减金额；非法入参或未达门槛返回 0
 */
export function calcDiscount(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num) || num <= 0) return 0
  const tier = DISCOUNT_TIERS.find((item) => num >= item.threshold)
  return tier ? tier.off : 0
}

/**
 * 计算应付金额。
 * @param {number|string} amount 优惠前金额
 * @returns {number} 应付金额，最小为 0
 */
export function calcPayable(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num) || num <= 0) return 0
  return Math.max(0, Number((num - calcDiscount(num)).toFixed(2)))
}
