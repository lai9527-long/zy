/**
 * 商品相关接口。
 * 动机：接口路径与入参集中在此文件，组件只关心"要数据"，
 * 后续接口调整（如分页字段改名）只需改这一处。
 */
import { get, remove } from '../utils/request'

/**
 * 查询商品列表。
 * @param {{page:number,pageSize:number,keyword?:string,category?:number}} params 查询条件
 * @returns {Promise<{code:number,message:string,data:Array,total:number}>} 分页结果
 */
export function fetchGoodsList(params) {
  return get('/goods', params)
}

/**
 * 查询商品详情。
 * @param {number} id 商品ID
 * @returns {Promise<{code:number,message:string,data:object}>} 详情（含 images / specs / skus）
 */
export function fetchGoodsDetail(id) {
  return get(`/goods/${id}`)
}

/**
 * 删除商品。
 * @param {number} id 商品ID
 * @returns {Promise<{code:number,message:string}>} 删除结果
 */
export function deleteGoods(id) {
  return remove(`/goods/${id}`)
}
