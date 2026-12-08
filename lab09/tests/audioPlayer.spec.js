import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AudioPlayer from '../src/components/AudioPlayer.vue'

const mountPlayer = () =>
  mount(AudioPlayer, { props: { src: '/fake.mp3', title: '正文配音' } })

describe('AudioPlayer', () => {
  beforeEach(() => {
    // jsdom 没有实现媒体播放，这里替换掉，只验证调用行为
    HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve())
    HTMLMediaElement.prototype.pause = vi.fn()
    HTMLMediaElement.prototype.load = vi.fn()
  })

  it('默认不自动播放，也不主动调用 play()', () => {
    const wrapper = mountPlayer()
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(wrapper.find('audio').attributes('preload')).toBe('metadata')
    // 不写 autoplay 属性：浏览器策略会拦截，且属于骚扰
    expect(wrapper.find('audio').attributes('autoplay')).toBeUndefined()
  })

  it('点击按钮播放，再点暂停，并同步图标状态', async () => {
    const wrapper = mountPlayer()
    const button = wrapper.find('.player__toggle')

    await button.trigger('click')
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1)

    // jsdom 的 paused 恒为 true，这里手工模拟「正在播放」
    Object.defineProperty(wrapper.find('audio').element, 'paused', { value: false, configurable: true })
    await button.trigger('click')
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1)
  })

  it('元数据加载后显示总时长（秒 -> mm:ss）', async () => {
    const wrapper = mountPlayer()
    const audio = wrapper.find('audio')
    Object.defineProperty(audio.element, 'duration', { value: 67.4, configurable: true })

    await audio.trigger('loadedmetadata')
    expect(wrapper.text()).toContain('01:07')
  })

  it('播放过程中进度与时间随 timeupdate 更新', async () => {
    const wrapper = mountPlayer()
    const audio = wrapper.find('audio')
    Object.defineProperty(audio.element, 'duration', { value: 67.4, configurable: true })
    await audio.trigger('loadedmetadata')

    audio.element.currentTime = 30
    await audio.trigger('timeupdate')

    expect(wrapper.text()).toContain('00:30')
    // 进度条宽度走 CSS 变量 --progress，值是百分比而不是秒：30 / 67.4 ≈ 44.5%
    const style = wrapper.find('.player__range').attributes('style')
    expect(style).toContain('--progress')
    expect(Number(style.match(/--progress:\s*([\d.]+)%/)[1])).toBeCloseTo((30 / 67.4) * 100, 1)
  })

  it('拖动进度条后跳转到对应时间', async () => {
    const wrapper = mountPlayer()
    const audio = wrapper.find('audio')
    Object.defineProperty(audio.element, 'duration', { value: 60, configurable: true })
    await audio.trigger('loadedmetadata')

    const range = wrapper.find('.player__range')
    range.element.value = '45'
    await range.trigger('input')
    await range.trigger('change')

    expect(audio.element.currentTime).toBe(45)
  })

  it('倍速切换写回 audio.playbackRate', async () => {
    const wrapper = mountPlayer()
    const rates = wrapper.findAll('.player__rate')

    expect(rates.map((r) => r.text())).toEqual(['1.0×', '1.25×', '1.5×'])

    await rates[2].trigger('click')
    expect(wrapper.find('audio').element.playbackRate).toBe(1.5)
    expect(rates[2].classes()).toContain('is-active')
  })

  it('卸载时暂停并释放媒体资源', () => {
    const wrapper = mountPlayer()
    const el = wrapper.find('audio').element
    wrapper.unmount()
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled()
    expect(el.getAttribute('src')).toBeNull()
  })
})
