import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debounce } from '../src/utils/debounce'

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('连续触发只在静默满 300ms 后执行一次，且参数取最后一次', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 300)

    debounced('a')
    debounced('b')
    debounced('c')

    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(299)
    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('c')
  })

  it('两次触发间隔超过 wait 时各执行一次', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 300)

    debounced(1)
    vi.advanceTimersByTime(300)
    debounced(2)
    vi.advanceTimersByTime(300)

    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('cancel 之后挂起的调用不再执行（对应组件卸载场景）', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 300)

    debounced()
    debounced.cancel()
    vi.advanceTimersByTime(1000)

    expect(fn).not.toHaveBeenCalled()
  })
})
