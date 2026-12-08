/**
 * 表单校验工具（纯函数）。
 * 组件里的 el-form rules 用于即时 UI 提示，本函数用于提交前的最终把关，
 * 同时方便单元测试（任务6）。
 */

/**
 * 校验图书表单数据
 * @param {Object} data 表单数据 { title, author, price, stock }
 * @returns {{ valid: boolean, errors: Object }} 校验结果与逐字段错误信息
 */
export function validateBookForm(data = {}) {
  const errors = {}

  const title = (data.title ?? '').toString().trim()
  if (!title) errors.title = '请输入书名'
  else if (title.length < 2 || title.length > 50) errors.title = '书名长度需在 2 到 50 个字符之间'

  const author = (data.author ?? '').toString().trim()
  if (!author) errors.author = '请输入作者'

  const price = Number(data.price)
  if (data.price === null || data.price === undefined || data.price === '' || Number.isNaN(price)) {
    errors.price = '请输入价格'
  } else if (price <= 0) {
    errors.price = '价格必须大于 0'
  }

  const stock = Number(data.stock)
  if (data.stock === null || data.stock === undefined || data.stock === '' || Number.isNaN(stock)) {
    errors.stock = '请输入库存'
  } else if (!Number.isInteger(stock) || stock < 0) {
    errors.stock = '库存必须为非负整数'
  }

  return { valid: Object.keys(errors).length === 0, errors }
}
