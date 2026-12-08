// common/config.js —— 条件编译示例（实验任务5：处理端差异）
// 不同端的接口基地址不同：H5 用本地代理，小程序与 App 直连服务器

// #ifdef H5
console.log('当前是 Web（H5）端')
const baseUrl = '/api'
// #endif

// #ifdef MP-WEIXIN
console.log('当前是微信小程序端')
const baseUrl = 'https://api.example.com'
// #endif

// #ifdef APP-PLUS
console.log('当前是 App 端')
const baseUrl = 'https://api.example.com'
// #endif

export { baseUrl }
