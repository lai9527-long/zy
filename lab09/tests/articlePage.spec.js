import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ArticlePage from '../src/views/ArticlePage.vue'
import { lazy } from '../src/directives/lazy'

const BLOCKS = [
  '第一段：口渴时身体已经轻度缺水。',
  '第二段：看尿色比数杯数更可靠。'
]

const mountPage = () =>
  mount(ArticlePage, {
    props: { blocks: BLOCKS },
    global: { directives: { lazy } }
  })

describe('ArticlePage 集成', () => {
  it('标题与正文来自 props，段落数量与传入一致', () => {
    const wrapper = mountPage()

    expect(wrapper.find('.page__title').text()).toBe('每天八杯水的科学真相')
    const paragraphs = wrapper.findAll('.prose p')
    expect(paragraphs).toHaveLength(BLOCKS.length)
    expect(paragraphs[0].text()).toBe(BLOCKS[0])
  })

  it('正文按纯文本渲染：传入的 HTML 标签会被转义，不会被执行', () => {
    const evil = '<img src=x onerror="window.__xss=1">'
    const wrapper = mountPage()
    return wrapper.setProps({ blocks: [evil] }).then(() => {
      const p = wrapper.find('.prose p')
      // 文本原样显示，而不是变成一个 img 元素
      expect(p.text()).toBe(evil)
      expect(p.find('img').exists()).toBe(false)
      expect(wrapper.html()).not.toContain('onerror="window.__xss=1">')
    })
  })

  it('视频使用 preload="metadata" 且不自动播放', () => {
    const wrapper = mountPage()
    const videos = wrapper.findAll('video')

    expect(videos).toHaveLength(2)
    videos.forEach((v) => {
      expect(v.attributes('preload')).toBe('metadata')
      expect(v.attributes('autoplay')).toBeUndefined()
      expect(v.attributes('poster')).toBeTruthy()
    })
  })

  it('渲染出 AI 生成内容标识与素材来源声明', () => {
    const wrapper = mountPage()

    expect(wrapper.find('.ai-badge__chip').text()).toContain('AI 生成内容')
    expect(wrapper.find('.statement__title').text()).toBe('素材来源声明')
    // 角标策略：视频与列表缩略图用 HTML 角标（缩略图上烘焙的水印会缩到不可读），
    // 封面/海报这类大图依赖已烘焙进图片的水印，不再重复叠加
    expect(wrapper.findAll('.video__cap .ai-tag')).toHaveLength(2)
    expect(wrapper.findAll('.related__item .ai-tag')).toHaveLength(3)
    expect(wrapper.find('.hero__cap').text()).toContain('AI 生成')
    expect(wrapper.find('.features__note').text()).toContain('AI 生成')
  })

  it('点击徽标弹出逐项说明，可关闭', async () => {
    const wrapper = mountPage()

    expect(wrapper.find('.ai-badge__panel').exists()).toBe(false)
    await wrapper.find('.ai-badge__chip').trigger('click')
    expect(wrapper.find('.ai-badge__panel').exists()).toBe(true)
    expect(wrapper.text()).toContain('生成式人工智能服务管理暂行办法')

    await wrapper.find('.ai-badge__ok').trigger('click')
    expect(wrapper.find('.ai-badge__panel').exists()).toBe(false)
  })

  it('6 个功能图标全部渲染，名称与需求清单一致', () => {
    const wrapper = mountPage()
    const labels = wrapper.findAll('.features__label').map((n) => n.text())

    expect(labels).toEqual(['饮食记录', '运动打卡', '睡眠监测', '用药提醒', '健康档案', '在线问诊'])
    expect(wrapper.findAll('.features__icon')).toHaveLength(6)
  })
})
