// H5 下通过 devServer 代理到后端；真机/小程序把 BASE 改为后端实际地址
const BASE = ''

export function request(path, { method = 'GET', data, auth = true } = {}) {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')
    uni.request({
      url: BASE + '/api' + path,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...(auth && token ? { Authorization: 'Bearer ' + token } : {})
      },
      success: (res) => {
        const body = res.data
        if (res.statusCode === 401) {
          uni.removeStorageSync('token')
          uni.removeStorageSync('user')
          uni.navigateTo({ url: '/pages/login/login' })
          return reject(new Error(body?.msg || '未登录'))
        }
        if (body?.code !== 0) {
          uni.showToast({ title: body?.msg || '请求失败', icon: 'none' })
          return reject(new Error(body?.msg || '请求失败'))
        }
        resolve(body)
      },
      fail: (err) => {
        uni.showToast({ title: '网络异常', icon: 'none' })
        reject(err)
      }
    })
  })
}

export const get = (path, opts) => request(path, { ...opts, method: 'GET' })
export const post = (path, data, opts) => request(path, { ...opts, method: 'POST', data })
export const put = (path, data, opts) => request(path, { ...opts, method: 'PUT', data })
export const del = (path, opts) => request(path, { ...opts, method: 'DELETE' })

export function requireLogin() {
  if (!uni.getStorageSync('token')) {
    uni.navigateTo({ url: '/pages/login/login' })
    return false
  }
  return true
}
