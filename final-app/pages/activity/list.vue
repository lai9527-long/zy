<template>
  <scroll-view scroll-y class="list" @scrolltolower="loadMore">
    <view v-for="a in list" :key="a.id" class="card item" @click="goDetail(a.id)">
      <image v-if="a.cover" :src="a.cover" class="cover" mode="aspectFill" />
      <view class="title">{{ a.title }}</view>
      <view class="meta">
        <text class="muted">📍 {{ a.location }}</text>
        <text class="muted">🕐 {{ a.start_time.slice(0, 16) }}</text>
      </view>
      <view class="foot">
        <text class="quota">{{ a.enrolled }}{{ a.quota ? '/' + a.quota : '' }} 人已报名</text>
        <text :class="['state', full(a) ? 'full' : 'open']">{{ full(a) ? '名额已满' : '报名中' }}</text>
      </view>
    </view>
    <view v-if="!loading && !list.length" class="empty">
      <image src="/static/empty-box.png" class="empty-img" mode="aspectFit" />
      <text class="muted">暂无活动</text>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { get } from '../../utils/request'

const list = ref([])
const page = ref(1)
const noMore = ref(false)
const loading = ref(false)

const full = (a) => a.quota > 0 && a.enrolled >= a.quota

onShow(() => { page.value = 1; list.value = []; noMore.value = false; fetchList() })

async function loadMore() {
  if (loading.value || noMore.value) return
  page.value++
  await fetchList()
}

async function fetchList() {
  loading.value = true
  try {
    const { data } = await get(`/activities?page=${page.value}&size=10`, { auth: false })
    list.value = page.value === 1 ? data.list : list.value.concat(data.list)
    if (list.value.length >= data.total) noMore.value = true
  } finally {
    loading.value = false
  }
}

function goDetail(id) {
  uni.navigateTo({ url: '/pages/activity/detail?id=' + id })
}
</script>

<style scoped>
.list { height: 100vh; }
.cover { width: 100%; height: 260rpx; border-radius: 12rpx; }
.title { font-size: 32rpx; font-weight: 600; margin: 16rpx 0 10rpx; }
.meta { display: flex; flex-direction: column; gap: 6rpx; }
.foot { display: flex; justify-content: space-between; align-items: center; margin-top: 14rpx; }
.quota { color: #409eff; font-size: 26rpx; }
.state { font-size: 24rpx; padding: 4rpx 16rpx; border-radius: 8rpx; }
.state.open { background: #f0f9eb; color: #67c23a; }
.state.full { background: #f4f4f5; color: #909399; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 80rpx; }
.empty-img { width: 240rpx; height: 200rpx; }
</style>
