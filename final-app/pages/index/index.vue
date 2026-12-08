<template>
  <view>
    <swiper class="banner" autoplay circular indicator-dots indicator-active-color="#409eff">
      <swiper-item v-for="b in banners" :key="b">
        <image :src="b" mode="aspectFill" class="banner-img" />
      </swiper-item>
    </swiper>

    <view class="entries">
      <view class="entry" v-for="e in entries" :key="e.text" @click="go(e.url, e.tab)">
        <view class="entry-icon" :style="{ background: e.color }">{{ e.icon }}</view>
        <text>{{ e.text }}</text>
      </view>
    </view>

    <view class="card">
      <view class="sec-title">最新公告</view>
      <view v-for="n in notices" :key="n.id" class="notice" @click="showNotice(n)">
        <text class="notice-title">{{ n.title }}</text>
        <text class="muted">{{ n.created_at.slice(0, 10) }}</text>
      </view>
      <view v-if="!notices.length" class="empty">
        <image src="/static/empty-box.png" class="empty-img" mode="aspectFit" />
        <text class="muted">暂无公告</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { get } from '../../utils/request'

const banners = ['/static/banner-tech.png', '/static/banner-music.png', '/static/banner-volunteer.png']
const entries = [
  { text: '失物招领', icon: '🔍', color: '#ecf5ff', url: '/pages/lostfound/list', tab: true },
  { text: '校园活动', icon: '🎉', color: '#fdf6ec', url: '/pages/activity/list', tab: true },
  { text: '我的课表', icon: '📅', color: '#f0f9eb', url: '/pages/timetable/timetable', tab: true },
  { text: '发布信息', icon: '✏️', color: '#fef0f0', url: '/pages/lostfound/publish', tab: false }
]
const notices = ref([])

onShow(async () => {
  const { data } = await get('/notices?page=1&size=5', { auth: false })
  notices.value = data.list
})

function go(url, tab) {
  tab ? uni.switchTab({ url }) : uni.navigateTo({ url })
}

function showNotice(n) {
  uni.showModal({ title: n.title, content: n.content || '暂无内容', showCancel: false })
}
</script>

<style scoped>
.banner { height: 300rpx; }
.banner-img { width: 100%; height: 300rpx; }
.entries { display: flex; justify-content: space-around; padding: 30rpx 20rpx; background: #fff; margin: 20rpx; border-radius: 16rpx; }
.entry { display: flex; flex-direction: column; align-items: center; gap: 10rpx; font-size: 26rpx; }
.entry-icon { width: 88rpx; height: 88rpx; border-radius: 24rpx; display: flex; align-items: center; justify-content: center; font-size: 44rpx; }
.sec-title { font-size: 32rpx; font-weight: 600; margin-bottom: 16rpx; }
.notice { display: flex; justify-content: space-between; align-items: center; padding: 18rpx 0; border-bottom: 1rpx solid #f0f0f0; }
.notice:last-child { border-bottom: none; }
.notice-title { font-size: 28rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 460rpx; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 30rpx; }
.empty-img { width: 200rpx; height: 160rpx; }
</style>
