import request from '@/utils/request'

/**
 * 分类模块接口层。
 * Category: { id, name }
 */

/**
 * 获取分类列表（全量，不分页）
 * @returns {Promise<Array<{id: number, name: string}>>} 分类数组
 */
export function getCategories() {
  return request.get('/categories')
}
