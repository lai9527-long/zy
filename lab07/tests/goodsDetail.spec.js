import { beforeAll, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ElementPlus from 'element-plus'
import { installMock } from '../src/mock'
import GoodsDetail from '../src/views/GoodsDetail.vue'

/**
 * 等待 Mock 的 180ms 延迟与 Vue 的一次渲染刷新。
 * @returns {Promise<void>}
 */
function flush() {
  return new Promise((resolve) => setTimeout(resolve, 260))
}

/**
 * 按文案点击规格按钮。
 * @param {object} wrapper VTU 包装器
 * @param {string} text 按钮文案
 * @returns {Promise<void>}
 */
async function clickOption(wrapper, text) {
  const target = wrapper.findAll('.detail__option').find((node) => node.text() === text)
  expect(target, `未找到规格按钮：${text}`).toBeTruthy()
  await target.trigger('click')
  await wrapper.vm.$nextTick()
}

describe('GoodsDetail 组件行为（回归第 3 轮发现的两个缺陷）', () => {
  beforeAll(() => {
    installMock()
  })

  it('挂载后渲染出商品名、轮播图与 4 个规格按钮', async () => {
    const wrapper = mount(GoodsDetail, { global: { plugins: [ElementPlus] } })
    await flush()

    expect(wrapper.find('.detail__name').text()).toBe('云感降噪耳机 Pro')
    expect(wrapper.find('.swiper__img').exists()).toBe(true)
    expect(wrapper.findAll('.detail__option')).toHaveLength(4)
    // 未选全规格时展示基础价
    expect(wrapper.find('.detail__price-now').text()).toContain('899.00')
    expect(wrapper.find('.detail__stock').text()).toBe('请选择完整规格')
  })

  it('规格切换后价格与库存同步更新（第 1 个缺陷）', async () => {
    const wrapper = mount(GoodsDetail, { global: { plugins: [ElementPlus] } })
    await flush()

    await clickOption(wrapper, '雾霾蓝')
    await clickOption(wrapper, '标准版')

    expect(wrapper.find('.detail__price-now').text()).toContain('949.00')
    expect(wrapper.find('.detail__stock').text()).toBe('库存 5 件')
  })

  it('无货的规格组合被置灰且不可点击', async () => {
    const wrapper = mount(GoodsDetail, { global: { plugins: [ElementPlus] } })
    await flush()

    await clickOption(wrapper, '曜石黑')
    const soldOut = wrapper.findAll('.detail__option').find((node) => node.text() === '充电盒套装')

    expect(soldOut.classes()).toContain('is-soldout')
    expect(soldOut.attributes('disabled')).toBeDefined()

    // 有货的那个组合仍可点
    const available = wrapper.findAll('.detail__option').find((node) => node.text() === '标准版')
    expect(available.classes()).not.toContain('is-soldout')
  })

  it('轮播到最后一张继续下一页会回到第 1 张，不出现空白（第 2 个缺陷）', async () => {
    const wrapper = mount(GoodsDetail, { global: { plugins: [ElementPlus] } })
    await flush()

    const next = wrapper.find('.swiper__arrow--next')
    const counter = () => wrapper.find('.swiper__counter').text()

    expect(counter()).toBe('1 / 4')
    for (let i = 0; i < 4; i += 1) {
      await next.trigger('click')
      await wrapper.vm.$nextTick()
    }

    expect(counter()).toBe('1 / 4')
    expect(wrapper.find('.swiper__img').attributes('src')).toBeTruthy()
  })
})
