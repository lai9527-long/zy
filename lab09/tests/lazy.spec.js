import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { lazy } from '../src/directives/lazy'

/**
 * 可控的 IntersectionObserver 替身。
 * jsdom 没有实现 IntersectionObserver，这里提供最小可用版本，
 * 并暴露 trigger() 手动模拟「元素进入视口」。
 */
class MockIO {
  static instances = []

  constructor(callback, options) {
    this.callback = callback
    this.options = options
    this.elements = []
    this.disconnected = false
    MockIO.instances.push(this)
  }

  observe(el) {
    this.elements.push(el)
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true
  }

  trigger(isIntersecting = true) {
    this.callback(this.elements.map((el) => ({ isIntersecting, target: el })), this)
  }
}

const mountImg = (template) =>
  mount({ template }, { global: { directives: { lazy } }, attachTo: document.body })

describe('v-lazy 指令', () => {
  beforeEach(() => {
    MockIO.instances = []
    globalThis.IntersectionObserver = MockIO
  })

  it('未进入视口时不设置 src，也不发起请求', async () => {
    const wrapper = mountImg('<img v-lazy data-src="/a.png" alt="">')
    const img = wrapper.find('img').element

    expect(MockIO.instances).toHaveLength(1)
    expect(img.getAttribute('src')).toBeNull()
    wrapper.unmount()
  })

  it('进入视口后把 data-src 赋给 src，并断开 observer', async () => {
    const wrapper = mountImg('<img v-lazy data-src="/a.png" alt="">')
    const img = wrapper.find('img').element

    MockIO.instances[0].trigger(true)
    await nextTick()

    expect(img.getAttribute('src')).toBe('/a.png')
    expect(MockIO.instances[0].disconnected).toBe(true)
    wrapper.unmount()
  })

  it('非相交的 entry 不会触发加载', async () => {
    const wrapper = mountImg('<img v-lazy data-src="/b.png" alt="">')
    const img = wrapper.find('img').element

    MockIO.instances[0].trigger(false)
    await nextTick()

    expect(img.getAttribute('src')).toBeNull()
    wrapper.unmount()
  })

  it('picture 场景下同时把 data-srcset 赋给 source，从而命中 WebP', async () => {
    const wrapper = mountImg(
      '<picture><source data-srcset="/a.webp" type="image/webp"><img v-lazy data-src="/a.png" alt=""></picture>'
    )
    const source = wrapper.find('source').element
    const img = wrapper.find('img').element

    expect(source.getAttribute('srcset')).toBeNull()

    MockIO.instances[0].trigger(true)
    await nextTick()

    expect(source.getAttribute('srcset')).toBe('/a.webp')
    expect(img.getAttribute('src')).toBe('/a.png')
    wrapper.unmount()
  })

  it('组件卸载时断开 observer（防止内存泄漏）', () => {
    const wrapper = mountImg('<img v-lazy data-src="/c.png" alt="">')
    const observer = MockIO.instances[0]

    wrapper.unmount()
    expect(observer.disconnected).toBe(true)
  })

  it('eager 修饰符扩大 rootMargin，提前 200px 开始预取', () => {
    const wrapper = mountImg('<img v-lazy.eager data-src="/e.png" alt="">')
    const observer = MockIO.instances[0]

    expect(observer.options.rootMargin).toBe('200px 0px')
    expect(observer.options.threshold).toBe(0.01)
    wrapper.unmount()
  })

  it('浏览器不支持 IntersectionObserver 时直接加载，功能不降级', () => {
    delete globalThis.IntersectionObserver

    const wrapper = mountImg('<img v-lazy data-src="/d.png" alt="">')
    const img = wrapper.find('img').element

    expect(img.getAttribute('src')).toBe('/d.png')
    wrapper.unmount()
  })
})
