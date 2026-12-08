/**
 * v-lazy —— 图片懒加载指令。
 *
 * 动机：文章页除了首屏封面，还有海报与 6 个图标，共 11 个位图。
 * 一次性全部请求会挤占首屏带宽、推迟 LCP（最大内容绘制）；
 * 改为「进入视口才请求」，首屏只加载真正可见的那一两张。
 *
 * 用法：
 *   <img v-lazy data-src="/a.png" data-placeholder="data:image/svg+xml,..." alt="">
 *
 *   <!-- 需要 WebP 时套一层 picture，指令会把 source 的 data-srcset 一并赋值 -->
 *   <picture>
 *     <source data-srcset="/a.webp" type="image/webp">
 *     <img v-lazy data-src="/a.png" alt="">
 *   </picture>
 */

/** el -> IntersectionObserver，卸载时按元素取回并断开，避免泄漏 */
const observers = new WeakMap()

/**
 * 把 data-src / data-srcset 真正写到元素上。
 * 动机：先赋值再交给浏览器发起请求，而不是用 new Image() 预加载 ——
 * 少一次内存对象，也让 Network 面板里的请求归属清晰。
 * @param {HTMLImageElement} el 目标 img
 * @returns {void}
 */
function assignSrc(el) {
  const picture = el.closest && el.closest('picture')
  if (picture) {
    picture.querySelectorAll('source[data-srcset]').forEach((source) => {
      source.srcset = source.dataset.srcset
    })
  }
  const src = el.dataset.src
  if (src && el.getAttribute('src') !== src) {
    el.src = src
  }
}

/**
 * 标记加载完成：添加 loaded 类触发淡入。
 * 动机：直接显示会让图片「啪」地跳出来；CSS 里从 opacity 0 过渡到 1 更平滑。
 * @param {HTMLImageElement} el 目标 img
 * @returns {void}
 */
function markLoaded(el) {
  // 命中缓存时 load 事件可能已经错过，用 complete 兜底
  if (el.complete && el.naturalWidth > 0) {
    el.classList.add('loaded')
    return
  }
  el.addEventListener('load', () => el.classList.add('loaded'), { once: true })
  el.addEventListener('error', () => el.classList.add('load-error'), { once: true })
}

export const lazy = {
  mounted(el, binding) {
    el.classList.add('v-lazy')

    // 占位：先用 data-placeholder 铺底，避免加载期间出现白块与布局抖动
    if (el.dataset.placeholder && !el.getAttribute('src')) {
      el.src = el.dataset.placeholder
      el.classList.add('is-placeholder')
    }

    const hasSource = Boolean(el.dataset.src || (el.closest('picture') && el.closest('picture').querySelector('source[data-srcset]')))
    if (!hasSource) return

    // 兼容：老浏览器没有 IntersectionObserver，直接加载，功能不降级
    if (typeof IntersectionObserver === 'undefined') {
      assignSrc(el)
      markLoaded(el)
      return
    }

    const options = {
      root: null,
      // eager 修饰符可提前 200px 预取，用于「快滚到底也不闪」的场景
      rootMargin: binding.modifiers.eager ? '200px 0px' : '0px',
      threshold: 0.01
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        assignSrc(el)
        markLoaded(el)
        // 只加载一次：图片进入过视口后就没必要继续观察
        observer.disconnect()
        observers.delete(el)
      })
    }, options)

    observer.observe(el)
    observers.set(el, observer)
  },

  unmounted(el) {
    const observer = observers.get(el)
    if (observer) {
      observer.disconnect()
      observers.delete(el)
    }
  }
}

export default {
  install(app) {
    app.directive('lazy', lazy)
  }
}
