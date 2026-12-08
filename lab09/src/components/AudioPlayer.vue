<template>
  <div class="player" :class="{ 'is-playing': playing }">
    <button class="player__toggle" type="button" :aria-label="playing ? '暂停' : '播放'" @click="toggle">
      <span class="player__icon">{{ playing ? '❚❚' : '▶' }}</span>
    </button>

    <div class="player__body">
      <div class="player__meta">
        <span class="player__title">{{ title }}</span>
        <span class="player__ai">AI 配音</span>
        <span class="player__time">{{ displayCurrent }} / {{ displayDuration }}</span>
      </div>

      <input
        class="player__range"
        type="range"
        min="0"
        :max="duration || 0"
        step="0.1"
        :value="current"
        :style="{ '--progress': progress + '%' }"
        aria-label="播放进度"
        @input="onSeekInput"
        @change="onSeekCommit"
      />
    </div>

    <div class="player__rates">
      <button
        v-for="item in RATES"
        :key="item"
        type="button"
        class="player__rate"
        :class="{ 'is-active': rate === item }"
        @click="setRate(item)"
      >
        {{ formatRate(item) }}
      </button>
    </div>

    <!-- 不用 autoplay：浏览器策略会拦截，而且用户没点就开始播是骚扰 -->
    <audio
      ref="audioEl"
      :src="src"
      preload="metadata"
      @loadedmetadata="onLoaded"
      @timeupdate="onTimeUpdate"
      @play="playing = true"
      @pause="playing = false"
      @ended="onEnded"
    ></audio>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps({
  /** 音频地址 */
  src: { type: String, required: true },
  /** 显示名称 */
  title: { type: String, default: '音频' },
  /** 可选封面，仅用于无障碍描述 */
  poster: { type: String, default: '' }
})

/** 支持的倍速档位 */
const RATES = [1, 1.25, 1.5]

const audioEl = ref(null)
const playing = ref(false)
const current = ref(0)
const duration = ref(0)
const rate = ref(1)
/** 是否正在拖动进度条：拖动期间忽略 timeupdate，否则滑块会被回弹 */
const seeking = ref(false)

/** 播放进度百分比，用于给 range 上色 */
const progress = computed(() => (duration.value > 0 ? (current.value / duration.value) * 100 : 0))

const displayCurrent = computed(() => formatTime(current.value))
const displayDuration = computed(() => formatTime(duration.value))

/**
 * 秒数格式化为 mm:ss。
 * @param {number} seconds 秒
 * @returns {string} 形如 01:07
 */
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/**
 * 倍速显示文案：1 -> 1.0x，1.25 -> 1.25x。
 * @param {number} value 倍速
 * @returns {string} 展示文本
 */
function formatRate(value) {
  return `${value === 1 ? '1.0' : value}×`
}

/**
 * 播放/暂停切换。
 * @returns {void}
 */
function toggle() {
  const el = audioEl.value
  if (!el) return
  if (el.paused) {
    // play() 返回 Promise，被浏览器拦截时要复位状态，否则按钮显示与实际不符
    const p = el.play()
    if (p && typeof p.catch === 'function') p.catch(() => { playing.value = false })
  } else {
    el.pause()
  }
}

/**
 * 元数据加载完成后取总时长。
 * @returns {void}
 */
function onLoaded() {
  const el = audioEl.value
  if (!el) return
  duration.value = Number.isFinite(el.duration) ? el.duration : 0
  el.playbackRate = rate.value
}

/**
 * 播放过程中同步进度。
 * @returns {void}
 */
function onTimeUpdate() {
  if (seeking.value || !audioEl.value) return
  current.value = audioEl.value.currentTime
}

/**
 * 拖动中：只更新界面，不改播放位置，避免高频 seek 造成卡顿。
 * @param {Event} event input 事件
 * @returns {void}
 */
function onSeekInput(event) {
  seeking.value = true
  current.value = Number(event.target.value)
}

/**
 * 松手时才真正跳转。
 * @param {Event} event change 事件
 * @returns {void}
 */
function onSeekCommit(event) {
  const el = audioEl.value
  const next = Number(event.target.value)
  if (el && Number.isFinite(next)) el.currentTime = next
  current.value = next
  seeking.value = false
}

/**
 * 设置倍速。
 * @param {number} value 目标倍速
 * @returns {void}
 */
function setRate(value) {
  rate.value = value
  if (audioEl.value) audioEl.value.playbackRate = value
}

/**
 * 播放结束：回到起点并暂停，方便重复收听。
 * @returns {void}
 */
function onEnded() {
  playing.value = false
  current.value = 0
}

// 卸载时暂停并释放媒体资源，否则切页后声音可能还在放
onBeforeUnmount(() => {
  const el = audioEl.value
  if (!el) return
  el.pause()
  el.removeAttribute('src')
  el.load()
})
</script>

<style scoped>
.player {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid #e3e8e6;
  border-radius: 12px;
  background: #fff;
  font-size: 13px;
}
.player.is-playing {
  border-color: #2a9d8f;
  box-shadow: 0 0 0 3px rgba(42, 157, 143, 0.08);
}
.player__toggle {
  flex: 0 0 auto;
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: #2a9d8f;
  color: #fff;
  cursor: pointer;
}
.player__icon {
  font-size: 13px;
  letter-spacing: 1px;
}
.player__body {
  flex: 1;
  min-width: 0;
}
.player__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.player__title {
  font-weight: 600;
  color: #1f2a28;
}
.player__ai {
  padding: 1px 6px;
  border-radius: 9px;
  background: #eaf5f3;
  color: #237c71;
  font-size: 11px;
}
.player__time {
  margin-left: auto;
  color: #7b8a86;
  font-variant-numeric: tabular-nums;
}
.player__range {
  width: 100%;
  height: 4px;
  appearance: none;
  border-radius: 2px;
  background: linear-gradient(to right, #2a9d8f var(--progress, 0%), #e3e8e6 var(--progress, 0%));
  cursor: pointer;
}
.player__range::-webkit-slider-thumb {
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #2a9d8f;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px #2a9d8f;
}
.player__rates {
  display: flex;
  gap: 4px;
}
.player__rate {
  padding: 4px 8px;
  border: 1px solid #dfe6e3;
  border-radius: 6px;
  background: #fff;
  color: #6b7a76;
  font-size: 12px;
  cursor: pointer;
}
.player__rate.is-active {
  border-color: #2a9d8f;
  color: #2a9d8f;
  background: #eaf5f3;
}
</style>
