import { ref } from 'vue'

/**
 * 表单对话框通用逻辑：新增/编辑两种模式、打开/关闭、提交。
 * 由任务5重构抽出，供多个页面复用对话框表单逻辑。
 *
 * @param {Object}   options
 * @param {Function} options.submit  提交函数，参数为表单数据，成功后自动刷新
 * @param {Function} [options.onSuccess] 提交成功后的回调
 */
export function useFormDialog({ submit, onSuccess }) {
  const visible = ref(false)
  const formData = ref({})
  const mode = ref('create')

  function open(data = {}) {
    mode.value = data && data.id ? 'edit' : 'create'
    formData.value = { ...data }
    visible.value = true
  }

  function close() {
    visible.value = false
    formData.value = {}
  }

  async function handleSave(data) {
    await submit(data)
    visible.value = false
    onSuccess?.()
  }

  return { visible, formData, mode, open, close, handleSave }
}
