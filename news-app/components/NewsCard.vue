<template>
  <view class="news-card" @click="handleClick">
    <view class="card-image-wrap">
      <image class="card-image" :src="news.cover" mode="aspectFill" lazy-load />
      <text class="ai-badge">AI 生成</text>
    </view>
    <view class="card-body">
      <text class="card-title">{{ news.title }}</text>
      <text class="card-summary">{{ news.summary }}</text>
      <view class="card-meta">
        <text class="meta-source">{{ news.source }}</text>
        <text class="meta-time">{{ news.time }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  news: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click'])

function handleClick() {
  emit('click', props.news)
}
</script>

<style scoped>
.news-card {
  display: flex;
  flex-direction: row;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.card-image-wrap {
  position: relative;
  width: 220rpx;
  height: 160rpx;
  flex-shrink: 0;
}

.card-image {
  width: 220rpx;
  height: 160rpx;
  border-radius: 12rpx;
}

.ai-badge {
  position: absolute;
  left: 8rpx;
  bottom: 8rpx;
  padding: 2rpx 10rpx;
  font-size: 20rpx;
  color: #ffffff;
  background-color: rgba(0, 0, 0, 0.55);
  border-radius: 6rpx;
}

.card-body {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.card-summary {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}

.card-meta {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.meta-source {
  font-size: 22rpx;
  color: #4C84FF;
}

.meta-time {
  font-size: 22rpx;
  color: #bbbbbb;
}
</style>
