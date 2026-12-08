/**
 * 防抖工具。
 * 动机：搜索框每敲一个字就请求一次，既浪费带宽也会让先发的慢请求覆盖后发的快请求。
 * 这里用 setTimeout 重排而不是 setInterval 轮询 —— 后者会在输入停下后继续发请求。
 * @param {Function} fn 需要防抖的函数
 * @param {number} [wait=300] 静默等待时长（毫秒）
 * @returns {Function} 包装后的函数，附带 cancel() 用于组件卸载时清理
 */
export function debounce(fn, wait = 300) {
  let timer = null

  function debounced(...args) {
    if (timer !== null) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = null
      fn.apply(this, args)
    }, wait)
  }

  debounced.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  return debounced
}
