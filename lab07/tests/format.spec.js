import { describe, expect, it } from 'vitest'
import { calcDiscount, calcPayable, formatPrice, maskPhone } from '../src/utils/format'

describe('formatPrice', () => {
  it('正常值：整数与小数都补齐两位并加千分位', () => {
    expect(formatPrice(1999)).toBe('1,999.00')
    expect(formatPrice(1234.5)).toBe('1,234.50')
    expect(formatPrice(1234567.891)).toBe('1,234,567.89')
    expect(formatPrice(99.999)).toBe('100.00')
  })

  it('边界值：0、负数、字符串入参', () => {
    expect(formatPrice(0)).toBe('0.00')
    expect(formatPrice(-1234.5)).toBe('-1,234.50')
    expect(formatPrice('1999.00')).toBe('1,999.00')
    expect(formatPrice(0.1 + 0.2)).toBe('0.30')
  })

  it('异常值：null / undefined / 空串 / 非数字 / 超长字符串一律返回占位符', () => {
    expect(formatPrice(null)).toBe('--')
    expect(formatPrice(undefined)).toBe('--')
    expect(formatPrice('')).toBe('--')
    expect(formatPrice('abc')).toBe('--')
    expect(formatPrice(NaN)).toBe('--')
    expect(formatPrice(Infinity)).toBe('--')
    expect(formatPrice('1'.repeat(30))).toBe('--')
  })

  it('保留两位小数：不会因为浮点误差丢掉末位', () => {
    expect(formatPrice(8.005)).toBe('8.01')
    expect(formatPrice(0.005)).toBe('0.01')
  })
})

describe('maskPhone', () => {
  it('正常值：11 位手机号保留前 3 后 4', () => {
    expect(maskPhone('13800138000')).toBe('138****8000')
    expect(maskPhone(13800138000)).toBe('138****8000')
    expect(maskPhone(' 138 0013 8000 ')).toBe('138****8000')
  })

  it('边界值：空值返回空串，短号与非数字号兜底脱敏', () => {
    expect(maskPhone(null)).toBe('')
    expect(maskPhone(undefined)).toBe('')
    expect(maskPhone('')).toBe('')
    expect(maskPhone('12')).toBe('**')
    expect(maskPhone('1380013800')).toBe('1********0')
  })
})

describe('calcDiscount 阶梯满减', () => {
  it('覆盖每一档的临界点：298/299/300、598/599/600、998/999/1000', () => {
    expect(calcDiscount(298)).toBe(0)
    expect(calcDiscount(299)).toBe(30)
    expect(calcDiscount(300)).toBe(30)

    expect(calcDiscount(598)).toBe(30)
    expect(calcDiscount(599)).toBe(80)
    expect(calcDiscount(600)).toBe(80)

    expect(calcDiscount(998)).toBe(80)
    expect(calcDiscount(999)).toBe(150)
    expect(calcDiscount(1000)).toBe(150)
  })

  it('只命中最高的那一档，不累加', () => {
    // 若实现写成累加，1000 会得到 30+80+150=260
    expect(calcDiscount(1000)).toBe(150)
    expect(calcDiscount(5000)).toBe(150)
  })

  it('边界值：0 / 负数 / 字符串 / 非法入参返回 0', () => {
    expect(calcDiscount(0)).toBe(0)
    expect(calcDiscount(-100)).toBe(0)
    expect(calcDiscount('599')).toBe(80)
    expect(calcDiscount(null)).toBe(0)
    expect(calcDiscount(undefined)).toBe(0)
    expect(calcDiscount('abc')).toBe(0)
  })
})

describe('calcPayable', () => {
  it('应付 = 原价 - 满减，且不为负', () => {
    expect(calcPayable(1000)).toBe(850)
    expect(calcPayable(299)).toBe(269)
    expect(calcPayable(298)).toBe(298)
    expect(calcPayable(-10)).toBe(0)
  })
})
