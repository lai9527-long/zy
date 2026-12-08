<template>
  <article class="page">
    <header class="page__head">
      <p class="page__kicker">健康科普 · 饮水系列</p>
      <h1 class="page__title">{{ title }}</h1>
      <p class="page__sub">{{ subtitle }}</p>
      <p class="page__meta">{{ meta }}</p>
    </header>

    <!-- 首屏封面：进入视口才请求，WebP 优先、PNG 兜底 -->
    <figure class="hero">
      <picture>
        <source :data-srcset="HERO.webp" type="image/webp" />
        <img
          v-lazy
          :data-src="HERO.png"
          :alt="HERO.alt"
          class="hero__img"
          width="1200"
          height="675"
        />
      </picture>
      <figcaption class="hero__cap">{{ HERO.alt }} · 封面为 AI 生成插画（角标已烘焙在右下角）</figcaption>
    </figure>

    <!-- 正文：props 传入的纯文本数组，逐段落做文本插值，不使用 v-html -->
    <div class="prose">
      <p v-for="(text, i) in blocks" :key="i">{{ text }}</p>
    </div>

    <section class="features">
      <h2 class="sec-title">常用功能</h2>
      <ul class="features__list">
        <li v-for="item in FEATURES" :key="item.label" class="features__item">
          <span class="features__icon-wrap">
            <img :src="item.icon" :alt="item.label + '图标'" class="features__icon" width="56" height="56" />
          </span>
          <span class="features__label">{{ item.label }}</span>
        </li>
      </ul>
      <!-- 图标尺寸太小（56px），逐项角标会糊成一团，改为区块统一说明 + 页面级 AI 标识 -->
      <p class="features__note">以上 6 个图标均由 AI 生成为线性图标后抠图重着色，说明见下方「素材来源声明」。</p>
    </section>

    <section class="audio">
      <h2 class="sec-title">听这段内容</h2>
      <AudioPlayer :src="AUDIO.narration.src" :title="AUDIO.narration.title" />
      <AudioPlayer class="audio__second" :src="AUDIO.tips.src" :title="AUDIO.tips.title" />

      <div class="audio__bgm">
        <button class="audio__bgm-btn" type="button" @click="toggleBgm">
          {{ bgmPlaying ? '暂停背景音乐' : '播放背景音乐' }}
        </button>
        <span class="audio__bgm-hint">{{ AUDIO.bgm.title }}·程序合成，无版权风险</span>
        <!-- 背景音乐默认不自动播放，必须由用户点击触发 -->
        <audio ref="bgmEl" :src="AUDIO.bgm.src" loop preload="none"></audio>
      </div>
    </section>

    <section class="videos">
      <h2 class="sec-title">视频</h2>

      <figure class="video">
        <video
          class="video__el"
          :src="VIDEO.coverMotion.src"
          :poster="VIDEO.coverMotion.poster"
          preload="metadata"
          controls
          playsinline
        ></video>
        <figcaption class="video__cap">
          <span>{{ VIDEO.coverMotion.title }}</span>
          <span class="ai-tag">AI 生成</span>
        </figcaption>
      </figure>

      <figure class="video video--vertical">
        <video
          class="video__el"
          :src="VIDEO.avatar.src"
          :poster="VIDEO.avatar.poster"
          preload="metadata"
          controls
          playsinline
        ></video>
        <figcaption class="video__cap">
          <span>{{ VIDEO.avatar.title }}</span>
          <span class="ai-tag">AI 生成 · 虚构形象</span>
        </figcaption>
      </figure>
    </section>

    <section class="related">
      <h2 class="sec-title">相关阅读</h2>
      <ul class="related__list">
        <li v-for="item in RELATED" :key="item.title" class="related__item">
          <picture class="related__pic">
            <source :data-srcset="item.webp" type="image/webp" />
            <img v-lazy :data-src="item.png" :alt="item.title" class="related__img" width="1200" height="675" />
          </picture>
          <div class="related__text">
            <span class="related__title">{{ item.title }}</span>
            <span class="related__meta">{{ item.meta }}</span>
          </div>
          <span class="ai-tag ai-tag--mini">AI</span>
        </li>
      </ul>
    </section>

    <section class="poster">
      <h2 class="sec-title">健康饮水周</h2>
      <picture class="poster__pic">
        <source :data-srcset="POSTER.webp" type="image/webp" />
        <img v-lazy :data-src="POSTER.png" :alt="POSTER.alt" class="poster__img" width="1080" height="1920" />
      </picture>
      <p class="poster__cap">海报为 AI 生成（角标已烘焙在右下角），标题与时间由页面排版叠加</p>
    </section>

    <SourceStatement :items="STATEMENT" />
    <AiBadge />
  </article>
</template>

<script setup>
import { ref } from 'vue'
import AudioPlayer from '../components/AudioPlayer.vue'
import AiBadge from '../components/AiBadge.vue'
import SourceStatement from '../components/SourceStatement.vue'
import { AUDIO, FEATURES, HERO, POSTER, RELATED, STATEMENT, VIDEO } from '../data/article'

defineProps({
  /** 文章标题 */
  title: { type: String, default: '每天八杯水的科学真相' },
  /** 副标题 */
  subtitle: { type: String, default: '关于喝水，比「八杯」更值得记住的三件事' },
  /** 元信息 */
  meta: { type: String, default: '2 分钟阅读 · 科普 · 2026-11-09' },
  /** 正文：纯文本段落数组（不使用 v-html 渲染任何外部 HTML） */
  blocks: { type: Array, default: () => [] }
})

const bgmEl = ref(null)
const bgmPlaying = ref(false)

/**
 * 背景音乐播放/暂停。
 * 动机：浏览器禁止有声自动播放，因此 BGM 必须由用户手势触发；
 * 同时在用户第一次点击时把音量压到 0.35，避免盖住配音。
 * @returns {void}
 */
function toggleBgm() {
  const el = bgmEl.value
  if (!el) return
  if (el.paused) {
    el.volume = 0.35
    const p = el.play()
    if (p && typeof p.catch === 'function') p.catch(() => { bgmPlaying.value = false })
    bgmPlaying.value = true
  } else {
    el.pause()
    bgmPlaying.value = false
  }
}
</script>

<style scoped>
.page {
  max-width: 760px;
  margin: 0 auto;
  padding: 40px 20px 80px;
  color: #1f2a28;
}
.page__kicker {
  margin: 0 0 10px;
  color: #2a9d8f;
  font-size: 12.5px;
  letter-spacing: 2px;
}
.page__title {
  margin: 0 0 10px;
  font-size: 30px;
  line-height: 1.35;
}
.page__sub {
  margin: 0 0 8px;
  color: #55635f;
  font-size: 15px;
}
.page__meta {
  margin: 0;
  color: #9aa5a1;
  font-size: 12.5px;
}

/* 首屏封面 */
.hero {
  position: relative;
  margin: 24px 0 28px;
}
.hero__img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 14px;
  background: #eef2f1;
}
.hero__cap {
  margin-top: 8px;
  color: #9aa5a1;
  font-size: 12px;
}

/* AI 角标：图片右下角 */
.ai-tag {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 9px;
  border-radius: 11px;
  background: rgba(17, 22, 28, 0.72);
  color: #fff;
  font-size: 11px;
  letter-spacing: 0.4px;
  pointer-events: none;
}
.ai-tag--mini {
  right: 2px;
  bottom: 2px;
  padding: 1px 5px;
  font-size: 9px;
  border-radius: 7px;
}

/* 正文 */
.prose p {
  margin: 0 0 18px;
  font-size: 15.5px;
  line-height: 1.95;
  color: #2c3a37;
}

.sec-title {
  margin: 40px 0 16px;
  padding-left: 10px;
  border-left: 4px solid #2a9d8f;
  font-size: 16px;
}

/* 功能图标 */
.features__list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.features__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.features__icon-wrap {
  position: relative;
  display: inline-flex;
  padding: 10px;
  border-radius: 14px;
  background: #f2f7f6;
}
.features__icon {
  display: block;
  width: 56px;
  height: 56px;
}
.features__label {
  color: #55635f;
  font-size: 12.5px;
}

.features__note {
  margin: 18px 0 0;
  color: #9aa5a1;
  font-size: 12px;
  line-height: 1.7;
}

/* 音频 */
.audio__second {
  margin-top: 12px;
}
.audio__bgm {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}
.audio__bgm-btn {
  padding: 7px 14px;
  border: 1px solid #cfe0dc;
  border-radius: 18px;
  background: #fff;
  color: #237c71;
  font-size: 12.5px;
  cursor: pointer;
}
.audio__bgm-hint {
  color: #9aa5a1;
  font-size: 11.5px;
}

/* 视频 */
.video {
  position: relative;
  margin: 0 0 20px;
}
.video__el {
  display: block;
  width: 100%;
  border-radius: 12px;
  background: #0f1615;
}
.video--vertical {
  max-width: 320px;
}
.video__cap {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
  margin-top: 8px;
  color: #7b8a86;
  font-size: 12px;
}
.video__cap .ai-tag {
  position: static;
}

/* 相关阅读 */
.related__list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.related__item {
  position: relative;
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 10px;
  border: 1px solid #eef2f1;
  border-radius: 12px;
}
.related__pic {
  flex: 0 0 168px;
}
.related__img {
  display: block;
  width: 168px;
  height: 95px;
  object-fit: cover;
  border-radius: 8px;
  background: #eef2f1;
}
.related__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.related__title {
  font-size: 14px;
  color: #22302d;
}
.related__meta {
  color: #9aa5a1;
  font-size: 11.5px;
}

/* 海报 */
.poster {
  position: relative;
  margin-top: 20px;
  max-width: 300px;
}
.poster__img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 12px;
  background: #eef2f1;
}

.poster__cap {
  margin: 10px 0 0;
  color: #9aa5a1;
  font-size: 12px;
  line-height: 1.7;
}

/* 懒加载淡入：未加载时透明，加载完成后 320ms 过渡 */
:deep(.v-lazy) {
  opacity: 0;
  transition: opacity 0.32s ease;
}
:deep(.v-lazy.loaded) {
  opacity: 1;
}
:deep(.v-lazy.is-placeholder) {
  opacity: 1;
}

@media (max-width: 560px) {
  .page__title {
    font-size: 24px;
  }
  .features__list {
    grid-template-columns: repeat(3, 1fr);
  }
  .related__pic {
    flex-basis: 120px;
  }
  .related__img {
    width: 120px;
    height: 68px;
  }
}
</style>
