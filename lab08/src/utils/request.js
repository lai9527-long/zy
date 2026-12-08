import axios from 'axios'
import { ElMessage } from 'element-plus'
import { createMockAdapter } from '@/mock'

/**
 * 统一的 axios 实例。
 * 约定：所有 api 模块一律从本文件导入实例，禁止各自 axios.create()。
 */
const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// 后端未提供前使用本地 mock；接入真实后端时删除下面这一行即可
request.defaults.adapter = createMockAdapter()

// 请求拦截器：统一注入 token、记录 loading 等
request.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
)

// 响应拦截器：统一剥壳、统一错误提示
request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 200) {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res.data
  },
  (error) => {
    ElMessage.error(error.message || '网络异常，请稍后重试')
    return Promise.reject(error)
  },
)

export default request
