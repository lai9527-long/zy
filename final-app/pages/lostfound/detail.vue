<template>
  <view v-if="item">
    <image v-if="item.image" :src="item.image" class="hero" mode="aspectFill" />
    <view class="card">
      <view class="line1">
        <text :class="['tag', item.type === 'lost' ? 'tag-lost' : 'tag-found']">
          {{ item.type === 'lost' ? '寻物启事' : '失物招领' }}
        </text>
        <text class="tag tag-status">{{ statusText }}</text>
      </view>
      <view class="title">{{ item.title }}</view>
      <view class="desc">{{ item.description || '暂无详细描述' }}</view>
    </view>
    <view class="card">
      <view class="row"><text class="k">物品分类</text><text>{{ item.category }}</text></view>
      <view class="row"><text class="k">地点</text><text>{{ item.location || '不详' }}</text></view>
      <view class="row"><text class="k">联系方式</text><text class="contact">{{ item.contact || '未留' }}</text></view>
      <view class="row"><text class="k">发布人</text><text>{{ item.publisher }}</text></view>
      <view class="row"><text class="k">发布时间</text><text>{{ item.created_at }}</text></view>
    </view>
    <view class="card" v-if="isOwner && item.status === 'open'">
      <button class="btn-primary" @click="resolve">标记为已对接</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { get, put } from '../../utils/request'

const item = ref(null)
let id = null

const statusText = computed(() =>
  ({ open: '进行中', resolved: '已对接', closed: '已关闭' }[item.value?.status] || ''))
const isOwner = computed(() => {
  const me = uni.getStorageSync('user')
  return me && item.value && me.id === item.value.user_id
})

onLoad(async (q) => {
  id = q.id
  const { data } = await get('/lost-found/' + id, { auth: false })
  item.value = data
})

async function resolve() {
  await put('/lost-found/' + id, { status: 'resolved' })
  uni.showToast({ title: '已标记对接成功', icon: 'none' })
  item.value.status = 'resolved'
}
</script>

<style scoped>
.hero { width: 100%; height: 400rpx; }
.line1 { margin-bottom: 16rpx; }
.title { font-size: 36rpx; font-weight: 600; margin-bottom: 16rpx; }
.desc { color: #606266; line-height: 1.6; }
.row { display: flex; padding: 16rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.row:last-child { border-bottom: none; }
.k { width: 160rpx; color: #909399; }
.contact { color: #409eff; font-weight: 600; }
</style>
