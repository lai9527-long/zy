import { describe, expect, it } from 'vitest'
import { isOptionSoldOut, matchSku } from '../src/utils/spec'

const SKUS = [
  { id: 'sk-1', specIds: ['c1', 'k1'], price: 899, stock: 12 },
  { id: 'sk-2', specIds: ['c1', 'k2'], price: 1099, stock: 0 },
  { id: 'sk-3', specIds: ['c2', 'k1'], price: 949, stock: 5 },
  { id: 'sk-4', specIds: ['c2', 'k2'], price: 1149, stock: 3 }
]

describe('matchSku', () => {
  it('选全后命中唯一 SKU，价格随选择变化', () => {
    expect(matchSku(SKUS, { 颜色: 'c1', 套装: 'k1' }).price).toBe(899)
    expect(matchSku(SKUS, { 颜色: 'c2', 套装: 'k1' }).price).toBe(949)
    expect(matchSku(SKUS, { 颜色: 'c2', 套装: 'k2' }).price).toBe(1149)
  })

  it('未选全或组合不存在时返回 null', () => {
    expect(matchSku(SKUS, {})).toBeNull()
    expect(matchSku(SKUS, { 颜色: 'c1' })).toBeNull()
    expect(matchSku(SKUS, { 颜色: 'c9', 套装: 'k1' })).toBeNull()
  })

  it('SKU 表为空时不抛异常', () => {
    expect(matchSku([], { 颜色: 'c1' })).toBeNull()
    expect(matchSku(null, {})).toBeNull()
  })
})

describe('isOptionSoldOut', () => {
  it('只看当前组合：黑色+标准版有货，黑色+充电盒套装无货', () => {
    const selection = { 颜色: 'c1' }
    expect(isOptionSoldOut(SKUS, selection, '套装', 'k1')).toBe(false)
    expect(isOptionSoldOut(SKUS, selection, '套装', 'k2')).toBe(true)
  })

  it('切换颜色后同一套装的可售状态随之变化', () => {
    const selection = { 颜色: 'c2' }
    expect(isOptionSoldOut(SKUS, selection, '套装', 'k2')).toBe(false)
  })
})
