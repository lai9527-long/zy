// utils/request.js —— uni.request 封装（任务1核心交付）
// uni.request 本身没有拦截器机制（这是它与 axios 的本质区别），因此手动封装：
// 请求拦截（token / loading / 计时）+ 响应拦截（拆壳 / 401 / 429 / 统一 toast）

// ========== 基础配置 ==========
const TIMEOUT = 10000; // 超时 10s，可按需调整

// baseURL 条件编译：
// H5 端使用相对路径，走 manifest.json 里 devServer.proxy 的 /api 代理（解决跨域）；
// 小程序 / App 端没有代理机制，使用绝对地址直连后端。
// #ifdef H5
const BASE_URL = '';
// #endif
// #ifndef H5
const BASE_URL = 'http://localhost:3000';
// #endif

// ========== 内部状态 ==========
let loadingCount = 0;      // loading 计数器：并发请求时保证成对开关
let isRedirecting = false; // 401 跳转防抖：防止多个并发 401 造成循环跳转

// ---------- loading 管理（开启与关闭严格成对） ----------
function showLoading() {
  loadingCount++;
  if (loadingCount === 1) {
    uni.showLoading({ title: '加载中...', mask: true });
  }
}

function hideLoading() {
  loadingCount = Math.max(0, loadingCount - 1);
  if (loadingCount === 0) {
    uni.hideLoading();
  }
}

// ---------- 请求拦截：组装最终 options ----------
function interceptRequest(options) {
  // 1. 拼接完整地址
  options.url = BASE_URL + options.url;

  // 2. 自动携带 token（从本地存储读取）
  const token = uni.getStorageSync('token');
  if (token) {
    options.header = options.header || {};
    options.header['Authorization'] = 'Bearer ' + token;
  }

  // 3. loading 可配置，默认开启（传 { showLoading: false } 关闭）
  options._showLoading = options.showLoading !== false;
  if (options._showLoading) showLoading();

  // 4. 记录请求开始时间（用于耗时统计 / 弱网排查）
  options._startTime = Date.now();

  // 5. 默认超时
  if (!options.timeout) options.timeout = TIMEOUT;
  return options;
}

// ---------- 响应拦截：统一处理业务码与 HTTP 状态 ----------
// 返回值作为 uni.request 的 success 回调；loading 的关闭与 showLoading 严格成对
function interceptResponse(options, resolve, reject) {
  return (res) => {
    if (options._showLoading) hideLoading();

    const duration = Date.now() - options._startTime;
    console.log(`[request] ${options.method || 'GET'} ${options.url} ${duration}ms`, res.data);

    // ---- HTTP 层 ----
    if (res.statusCode === 401) {
      // 401：清除登录态并跳登录页；isRedirecting 防止并发 401 反复跳转（避免循环跳转）
      if (!isRedirecting) {
        isRedirecting = true;
        uni.removeStorageSync('token');
        uni.removeStorageSync('userInfo');
        uni.showToast({ title: '登录已过期', icon: 'none' });
        setTimeout(() => {
          isRedirecting = false;
          uni.reLaunch({ url: '/pages/index/index' }); // 如有独立登录页改为 /pages/login/login
        }, 800);
      }
      return reject(res);
    }
    if (res.statusCode === 429) {
      uni.showToast({ title: '请求过于频繁，请稍后再试', icon: 'none' });
      return reject(res);
    }
    if (res.statusCode !== 200) {
      uni.showToast({ title: `请求失败(${res.statusCode})`, icon: 'none' });
      return reject(res);
    }

    // ---- 业务层：统一响应结构 { code, message, data, total } ----
    const body = res.data;
    if (body && body.code === 200) {
      // 拆壳：只把 data 交给调用方；total 一起带出，供分页使用
      return resolve({ data: body.data, total: body.total, message: body.message });
    }

    // 其他业务码统一 toast
    uni.showToast({ title: (body && body.message) || '操作失败', icon: 'none' });
    reject(body);
  };
}

// ---------- 核心请求函数：Promise 包装，返回值带 abort() 支持主动取消 ----------
function requestWithAbort(options) {
  options = interceptRequest(options);
  let taskRef = null;

  const promise = new Promise((resolve, reject) => {
    taskRef = uni.request({
      url: options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: options.header || {},
      timeout: options.timeout,
      success: interceptResponse(options, resolve, reject),
      fail: (err) => {
        // fail 分支（超时/断网/abort）同样要关 loading，保证成对
        if (options._showLoading) hideLoading();

        const msg =
          err.errMsg && err.errMsg.includes('timeout')
            ? '请求超时，请检查网络'
            : err.errMsg && err.errMsg.includes('abort')
              ? '' // 主动取消不打扰用户
              : '网络异常，请稍后重试';
        if (msg) uni.showToast({ title: msg, icon: 'none' });
        reject(err);
      }
    });
  });

  promise.abort = () => taskRef && taskRef.abort();
  return promise;
}

// ---------- 对外暴露 get / post / put / del ----------
const http = {
  get: (url, data = {}, options = {}) =>
    requestWithAbort({ url, method: 'GET', data, ...options }),
  post: (url, data = {}, options = {}) =>
    requestWithAbort({ url, method: 'POST', data, ...options }),
  put: (url, data = {}, options = {}) =>
    requestWithAbort({ url, method: 'PUT', data, ...options }),
  del: (url, data = {}, options = {}) =>
    requestWithAbort({ url, method: 'DELETE', data, ...options })
};

export default http;
