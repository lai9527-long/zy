import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import BookForm from '../BookForm.vue'

/**
 * 测试说明：采用「自定义 stub」策略——
 * - el-dialog 用 stub（渲染默认插槽），因为我们测的是表单行为而非对话框本体；
 * - el-form / el-form-item / 输入组件用 stub 渲染内容，校验逻辑由组件内的
 *   纯函数 validateBookForm 承担（已在 utils/validators.js 单独覆盖）。
 * 这样既不需要 Element Plus 内部渲染细节，又能真实触发提交流程。
 */

const stubs = {
  'el-dialog': {
    props: ['modelValue', 'title'],
    template: `<div v-if="modelValue" class="el-dialog-stub"><div class="dialog-title">{{ title }}</div><slot /><slot name="footer" /></div>`,
  },
  'el-form': { template: '<form><slot /></form>' },
  'el-form-item': { props: ['label', 'prop'], template: '<div class="form-item"><slot /></div>' },
  'el-input': {
    props: ['modelValue'],
    emits: ['update:modelValue'],
    template: `<input :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" />`,
  },
  'el-input-number': {
    props: ['modelValue'],
    emits: ['update:modelValue'],
    template: `<input type="number" :value="modelValue" @input="$emit('update:modelValue', Number($event.target.value))" />`,
  },
  'el-select': { template: '<div><slot /></div>' },
  'el-option': { template: '<div />' },
  'el-button': {
    props: ['type'],
    template: '<button :class="type" @click="$emit(\'click\')"><slot /></button>',
  },
}

function mountForm(formData = {}) {
  return mount(BookForm, {
    props: {
      visible: true,
      formData,
      categories: [{ id: 1, name: '计算机' }],
    },
    global: { stubs },
  })
}

async function submit(wrapper) {
  await wrapper.find('button.primary').trigger('click')
  await flushPromises()
  await nextTick()
}

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('BookForm', () => {
  it('1. formData 为空显示「新增图书」，有 id 显示「编辑图书」', () => {
    const createForm = mountForm({})
    expect(createForm.find('.dialog-title').text()).toBe('新增图书')
    createForm.unmount()

    const editForm = mountForm({ id: 1, title: '三体' })
    expect(editForm.find('.dialog-title').text()).toBe('编辑图书')
  })

  it('2. 书名留空时提交：不触发 submit 事件', async () => {
    const wrapper = mountForm({})
    await submit(wrapper)
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('3. 价格填 -1 时校验不通过：不触发 submit 事件', async () => {
    const wrapper = mountForm({})
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('测试书名')
    await inputs[1].setValue('作者')
    await inputs[2].setValue('-1')
    await inputs[3].setValue('5')
    await submit(wrapper)
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('4. 填完合法数据后提交：emit submit 且 payload 字段正确', async () => {
    const wrapper = mountForm({ id: 7, title: '旧标题', author: '', cover: 'http://x/y.jpg' })
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('三体')
    await inputs[1].setValue('刘慈欣')
    await inputs[2].setValue('23.5')
    await inputs[3].setValue('10')
    await submit(wrapper)

    expect(wrapper.emitted('submit')).toBeTruthy()
    const payload = wrapper.emitted('submit')[0][0]
    expect(payload).toMatchObject({
      id: 7,
      title: '三体',
      author: '刘慈欣',
      price: 23.5,
      stock: 10,
      categoryId: undefined,
      cover: 'http://x/y.jpg',
    })
  })
})
