<template>
  <view>
    <view class="filter">
      <view :class="['f-item', !query.type && 'active']" @click="setType('')">全部</view>
      <view :class="['f-item', query.type === 'lost' && 'active']" @click="setType('lost')">寻物</view>
      <view :class="['f-item', query.type === 'found' && 'active']" @click="setType('found')">招领</view>
      <input class="search" v-model="query.keyword" placeholder="搜索标题/地点" confirm-type="search" @confirm="reload" />
    </view>

    <scroll-view scroll-y class="list" @scrolltolower="loadMore">
      <view v-for="item in list" :key="item.id" class="card item" @click="goDetail(item.id)">
        <image v-if="item.image" :src="imgUrl(item.image)" class="thumb" mode="aspectFill" />
        <view class="info">
          <view class="line1">
            <text :class="['tag', item.type === 'lost' ? 'tag-lost' : 'tag-found']">
              {{ item.type === 'lost' ? '寻物' : '招领' }}
            </text>
            <text class="title">{{ item.title }}</text>
          </view>
          <text class="muted">📍 {{ item.location || '地点不详' }} · {{ item.category }}</text>
          <text class="muted">{{ item.created_at.slice(0, 16) }} · {{ item.publisher }}</text>
        </view>
        <text v-if="item.status !== 'open'" class="tag tag-status">{{ statusText(item.status) }}</text>
      </view>

      <view v-if="!loading && !list.length" class="empty">
        <image src="/static/empty-box.png" class="empty-img" mode="aspectFit" />
        <text class="muted">暂无相关信息</text>
      </view>
      <view v-if="noMore && list.length" class="muted center">—— 没有更多了 ——</view>
    </scroll-view>

    <view class="fab" @click="publish">＋</view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { get } from '../../utils/request'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const noMore = ref(false)
const query = reactive({ type: '', keyword: '', page: 1, size: 10 })

const statusText = (s) => ({ resolved: '已对接', closed: '已关闭' }[s] || s)
const imgUrl = (p) => p

onShow(() => reload())

function setType(t) {
  query.type = t
  reload()
}

async function reload() {
  query.page = 1
  list.value = []
  noMore.value = false
  await fetchList()
}

async function loadMore() {
  if (loading.value || noMore.value) return
  query.page++
  await fetchList()
}

async function fetchList() {
  loading.value = true
  try {
    const qs = `?type=${query.type}&keyword=${encodeURIComponent(query.keyword)}&page=${query.page}&size=${query.size}`
    const { data } = await get('/lost-found' + qs, { auth: false })
    list.value = query.page === 1 ? data.list : list.value.concat(data.list)
    total.value = data.total
    if (list.value.length >= data.total) noMore.value = true
  } finally {
    loading.value = false
  }
}

function goDetail(id) {
  uni.navigateTo({ url: '/pages/lostfound/detail?id=' + id })
}

function publish() {
  uni.navigateTo({ url: '/pages/lostfound/publish' })
}
</script>

<style scoped>
.filter { display: flex; align-items: center; gap: 16rpx; padding: 20rpx; background: #fff; }
.f-item { font-size: 28rpx; color: #606266; padding: 8rpx 20rpx; border-radius: 24rpx; }
.f-item.active { background: #ecf5ff; color: #409eff; font-weight: 600; }
.search { flex: 1; background: #f5f6f8; border-radius: 24rpx; padding: 10rpx 24rpx; font-size: 26rpx; }
.list { height: calc(100vh - 100rpx); }
.item { display: flex; gap: 20rpx; align-items: flex-start; }
.thumb { width: 140rpx; height: 140rpx; border-radius: 12rpx; flex-shrink: 0; }
.info { flex: 1; display: flex; flex-direction: column; gap: 8rpx; }
.line1 { display: flex; align-items: center; }
.title { font-size: 30rpx; font-weight: 600; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 80rpx; }
.empty-img { width: 240rpx; height: 200rpx; }
.center { text-align: center; padding: 30rpx; }
.fab {
  position: fixed; right: 40rpx; bottom: 140rpx;
  width: 96rpx; height: 96rpx; border-radius: 50%;
  background: #409eff; color: #fff; font-size: 56rpx;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(64, 158, 255, 0.4);
}
</style>
