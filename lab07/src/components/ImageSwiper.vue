<template>
  <div class="swiper">
    <div class="swiper__viewport">
      <img v-if="currentSrc" class="swiper__img" :src="currentSrc" :alt="`${alt} 第 ${index + 1} 张`" />
      <div v-else class="swiper__placeholder">暂无图片</div>

      <button
        v-if="list.length > 1"
        class="swiper__arrow swiper__arrow--prev"
        type="button"
        aria-label="上一张"
        @click="go(index - 1)"
      >
        ‹
      </button>
      <button
        v-if="list.length > 1"
        class="swiper__arrow swiper__arrow--next"
        type="button"
        aria-label="下一张"
        @click="go(index + 1)"
      >
        ›
      </button>

      <span v-if="list.length" class="swiper__counter">{{ index + 1 }} / {{ list.length }}</span>
    </div>

    <ul v-if="list.length > 1" class="swiper__thumbs">
      <li
        v-for="(src, i) in list"
        :key="`${src}-${i}`"
        class="swiper__thumb"
        :class="{ 'is-active': i === index }"
        @click="go(i)"
      >
        <img :src="src" alt="" />
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  /** 图片地址列表 */
  list: { type: Array, default: () => [] },
  /** 是否首尾循环 */
  loop: { type: Boolean, default: true },
  /** 无障碍描述用的商品名 */
  alt: { type: String, default: '' }
})

const emit = defineEmits(['change'])

/** 当前索引 */
const index = ref(0)

/** 当前图片地址：list 为空时给空串，交给模板显示占位图 */
const currentSrc = computed(() => props.list[index.value] || '')

/**
 * 把任意索引收敛到合法范围。
 * 动机：第一版直接 `index++`，到最后一张再点时索引变成 list.length，
 * 取到 undefined 导致图片空白——这就是"轮播图索引越界"。
 * @param {number} raw 原始索引
 * @returns {number} 合法索引
 */
function normalize(raw) {
  const len = props.list.length
  if (len === 0) return 0
  if (props.loop) return ((raw % len) + len) % len
  return Math.min(Math.max(raw, 0), len - 1)
}

/**
 * 跳到指定索引，仅在变化时通知父组件。
 * @param {number} raw 目标索引
 */
function go(raw) {
  const next = normalize(raw)
  if (next === index.value) return
  index.value = next
  emit('change', next)
}

// 图片列表变化（如切换商品、重新请求）时重新收敛索引，避免残留越界值
watch(
  () => props.list.length,
  () => {
    const fixed = normalize(index.value)
    if (fixed !== index.value) index.value = fixed
  }
)
</script>

<style scoped>
.swiper__viewport {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #f5f7fa;
  border-radius: 8px;
  overflow: hidden;
}
.swiper__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.swiper__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
  font-size: 14px;
}
.swiper__arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.swiper__arrow--prev {
  left: 8px;
}
.swiper__arrow--next {
  right: 8px;
}
.swiper__counter {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  font-size: 12px;
}
.swiper__thumbs {
  display: flex;
  gap: 8px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}
.swiper__thumb {
  width: 56px;
  height: 56px;
  border: 2px solid transparent;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
}
.swiper__thumb.is-active {
  border-color: #409eff;
}
.swiper__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
</style>
