<template>
  <view class="page">
    <!-- 标题与来源 -->
    <text class="detail-title">{{ news.title }}</text>
    <view class="detail-meta">
      <text class="meta-source">{{ news.source }}</text>
      <text class="meta-time">{{ news.time }}</text>
    </view>

    <!-- 封面图（AIGC 生成，带标识） -->
    <view class="cover-wrap">
      <image class="cover-image" :src="news.cover" mode="aspectFill" />
      <text class="ai-badge">AI 生成</text>
    </view>

    <!-- 正文 -->
    <view class="content">
      <text v-for="(para, idx) in news.content" :key="idx" class="para">{{ para }}</text>
    </view>

    <!-- AI 配音播放器：uni.createInnerAudioContext() 实现 -->
    <view class="player">
      <view class="player-header">
        <text class="player-title">🎧 AI 语音播报</text>
        <text class="ai-badge-inline">AI 生成</text>
      </view>
      <view class="player-controls">
        <view class="play-btn" @click="togglePlay">
          <text class="play-btn-text">{{ playing ? '⏸' : '▶' }}</text>
        </view>
        <text class="time-text">{{ formatTime(currentTime) }}</text>
        <slider
          class="progress"
          :min="0"
          :max="duration"
          :value="currentTime"
          :block-size="18"
          activeColor="#4C84FF"
          @change="onSeek"
        />
        <text class="time-text">{{ formatTime(duration) }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { getNewsById } from '@/common/mock.js'
import { baseUrl } from '@/common/config.js'

const news = reactive({
  id: 0,
  title: '',
  source: '',
  time: '',
  cover: '',
  content: []
})

// —— 音频播放器状态 ——
const playing = ref(false)
const currentTime = ref(0)
const duration = ref(0)
let audioContext = null

onLoad((options) => {
  // 接收列表页 URL 传参
  const id = options.id
  const title = decodeURIComponent(options.title || '')
  const item = getNewsById(id)
  if (item) {
    Object.assign(news, item)
  } else {
    news.title = title || '未找到该资讯'
    news.content = ['暂无内容']
  }
  uni.setNavigationBarTitle({ title: '资讯详情' })

  // 创建音频实例：uni-app 中必须用 createInnerAudioContext，不能用 HTML5 Audio
  audioContext = uni.createInnerAudioContext()
  audioContext.src = '/static/audio/news-voice.wav'
  audioContext.autoplay = false

  audioContext.onCanplay(() => {
    // 部分端需要等待 canplay 才能取到时长
    duration.value = audioContext.duration || 0
  })
  audioContext.onPlay(() => {
    playing.value = true
  })
  audioContext.onPause(() => {
    playing.value = false
  })
  audioContext.onStop(() => {
    playing.value = false
  })
  // 实时更新进度
  audioContext.onTimeUpdate(() => {
    currentTime.value = audioContext.currentTime
    duration.value = audioContext.duration || duration.value
  })
  // 播放结束自动重置
  audioContext.onEnded(() => {
    playing.value = false
    currentTime.value = 0
    audioContext.seek(0)
  })
  audioContext.onError((err) => {
    playing.value = false
    console.error('音频播放出错：', err)
    uni.showToast({ title: '音频加载失败', icon: 'none' })
  })
})

function togglePlay() {
  if (!audioContext) return
  if (playing.value) {
    audioContext.pause()
  } else {
    audioContext.play()
  }
}

function onSeek(e) {
  // 拖动 slider 跳转进度
  if (audioContext) {
    audioContext.seek(e.detail.value)
    currentTime.value = e.detail.value
  }
}

function formatTime(seconds) {
  const s = Math.floor(seconds || 0)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${r < 10 ? '0' + r : r}`
}

// 页面卸载必须销毁实例，避免内存泄漏
onUnload(() => {
  if (audioContext) {
    audioContext.destroy()
    audioContext = null
  }
})
</script>

<style scoped>
.page {
  background-color: #ffffff;
  padding: 32rpx;
}

.detail-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #222222;
  line-height: 1.5;
}

.detail-meta {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  margin: 20rpx 0 28rpx;
}

.meta-source {
  font-size: 24rpx;
  color: #4C84FF;
}

.meta-time {
  font-size: 24rpx;
  color: #bbbbbb;
}

.cover-wrap {
  position: relative;
  margin-bottom: 28rpx;
}

.cover-image {
  width: 100%;
  height: 380rpx;
  border-radius: 16rpx;
}

.ai-badge {
  position: absolute;
  right: 16rpx;
  bottom: 16rpx;
  padding: 4rpx 14rpx;
  font-size: 20rpx;
  color: #ffffff;
  background-color: rgba(0, 0, 0, 0.55);
  border-radius: 8rpx;
}

.content {
  display: flex;
  flex-direction: column;
}

.para {
  font-size: 30rpx;
  color: #444444;
  line-height: 1.8;
  margin-bottom: 24rpx;
  text-align: justify;
}

.player {
  margin-top: 24rpx;
  background-color: #f0f4ff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.player-header {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.player-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
}

.ai-badge-inline {
  font-size: 20rpx;
  color: #888888;
  border: 1rpx solid #cccccc;
  border-radius: 6rpx;
  padding: 2rpx 10rpx;
}

.player-controls {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.play-btn {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background-color: #4C84FF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.play-btn-text {
  color: #ffffff;
  font-size: 32rpx;
}

.time-text {
  font-size: 22rpx;
  color: #666666;
  margin: 0 12rpx;
  flex-shrink: 0;
}

.progress {
  flex: 1;
  margin: 0 4rpx;
}
</style>
