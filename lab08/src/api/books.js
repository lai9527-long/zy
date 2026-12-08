import request from '@/utils/request'

/**
 * 图书模块接口层。
 * 返回结构约定：
 * - getBooks        -> { records: Book[], total: number }（分页对象）
 * - addBook         -> Book
 * - updateBook      -> Book
 * - deleteBook      -> null
 * Book: { id, title, author, price, stock, categoryId, cover, categoryName }
 */

/**
 * 分页查询图书列表
 * @param {Object} params 查询参数
 * @param {string}  [params.keyword]    关键字（匹配书名/作者）
 * @param {number}  [params.categoryId] 分类 id
 * @param {number}  [params.pageNum=1]  页码，从 1 开始
 * @param {number}  [params.pageSize=10] 每页条数
 * @returns {Promise<{records: Array, total: number}>} 分页数据
 */
export function getBooks(params) {
  return request.get('/books', { params })
}

/**
 * 新增图书
 * @param {Object} data 图书字段 { title, author, price, stock, categoryId, cover }
 * @returns {Promise<Object>} 新增后的图书对象
 */
export function addBook(data) {
  return request.post('/books', data)
}

/**
 * 修改图书
 * @param {number|string} id   图书 id
 * @param {Object}        data 要更新的字段
 * @returns {Promise<Object>} 更新后的图书对象
 */
export function updateBook(id, data) {
  return request.put(`/books/${id}`, data)
}

/**
 * 删除图书
 * @param {number|string} id 图书 id
 * @returns {Promise<null>}
 */
export function deleteBook(id) {
  return request.delete(`/books/${id}`)
}
