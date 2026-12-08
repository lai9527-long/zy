/**
 * 统一请求封装。
 * 动机：项目内所有接口经此出口，统一注入 baseURL、超时、鉴权头与业务码拦截，
 * 避免组件层各自处理 code/message，也便于后续替换为真实网关。
 * 依赖：axios。响应体约定为 { code, message, data, total }。
 */
import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  timeout: 10000
})

/** 业务成功码。除此外一律抛错，由调用方 catch 后提示。 */
const SUCCESS_CODE = 0

http.interceptors.request.use((config) => {
  // 动机：登录态放在拦截器里统一注入，组件不需要关心 token 从哪来
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && body.code !== undefined && body.code !== SUCCESS_CODE) {
      return Promise.reject(new Error(body.message || '业务处理失败'))
    }
    return body
  },
  (error) => {
    // 动机：把 axios 的原始错误收敛成一句人话，组件层无需判断 status
    const status = error.response && error.response.status
    const messageMap = {
      401: '登录已过期，请重新登录',
      403: '没有权限访问该资源',
      404: '接口不存在',
      500: '服务器开小差了，请稍后重试'
    }
    return Promise.reject(new Error(messageMap[status] || error.message || '网络异常'))
  }
)

/**
 * GET 请求。
 * @param {string} url 相对路径，如 `/goods`
 * @param {object} [params] 查询参数，由 axios 负责编码，不要手工拼进 url
 * @returns {Promise<{code:number,message:string,data:any,total:number}>} 业务响应体
 */
export function get(url, params = {}) {
  return http.get(url, { params })
}

/**
 * POST 请求。
 * @param {string} url 相对路径
 * @param {object} [body] 请求体
 * @returns {Promise<{code:number,message:string,data:any,total:number}>} 业务响应体
 */
export function post(url, body = {}) {
  return http.post(url, body)
}

/**
 * DELETE 请求。
 * @param {string} url 相对路径
 * @param {object} [params] 查询参数
 * @returns {Promise<{code:number,message:string}>} 业务响应体
 */
export function remove(url, params = {}) {
  return http.delete(url, { params })
}

// http 实例导出给 mock 层使用（开发环境替换 adapter），业务代码不要直接引它
export { http }
export default { get, post, remove }
