<template>
  <view v-if="act">
    <image v-if="act.cover" :src="act.cover" class="hero" mode="aspectFill" />
    <view class="card">
      <view class="title">{{ act.title }}</view>
      <view class="row"><text class="k">地点</text><text>{{ act.location || '待定' }}</text></view>
      <view class="row"><text class="k">开始</text><text>{{ act.start_time }}</text></view>
      <view class="row"><text class="k">结束</text><text>{{ act.end_time }}</text></view>
      <view class="row">
        <text class="k">名额</text>
        <text>{{ act.quota ? act.enrolled + ' / ' + act.quota : '不限（已报 ' + act.enrolled + ' 人）' }}</text>
      </view>
    </view>
    <view class="card">
      <view class="sec">活动简介</view>
      <view class="desc">{{ act.description || '暂无简介' }}</view>
    </view>
    <view class="footer">
      <button v-if="enrolled" class="btn-plain" @click="cancel">取消报名</button>
      <button v-else class="btn-primary" :disabled="full" @click="enroll">
        {{ full ? '名额已满' : '立即报名' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { get, post, del, requireLogin } from '../../utils/request'

const act = ref(null)
const enrolled = ref(false)
let id = null

const full = computed(() => act.value && act.value.quota > 0 && act.value.enrolled >= act.value.quota)

onLoad(async (q) => {
  id = q.id
  await refresh()
})

async function refresh() {
  const { data } = await get('/activities/' + id, { auth: false })
  act.value = data
  if (uni.getStorageSync('token')) {
    try {
      const mine = await get('/activities/mine/enrolled')
      enrolled.value = mine.data.some((x) => x.id === Number(id))
    } catch (e) {}
  }
}

async function enroll() {
  if (!requireLogin()) return
  const { msg } = await post(`/activities/${id}/enroll`)
  uni.showToast({ title: msg, icon: 'none' })
  await refresh()
}

async function cancel() {
  await del(`/activities/${id}/enroll`)
  uni.showToast({ title: '已取消报名', icon: 'none' })
  await refresh()
}
</script>

<style scoped>
.hero { width: 100%; height: 380rpx; }
.title { font-size: 36rpx; font-weight: 600; margin-bottom: 16rpx; }
.row { display: flex; padding: 14rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.row:last-child { border-bottom: none; }
.k { width: 120rpx; color: #909399; }
.sec { font-weight: 600; margin-bottom: 12rpx; }
.desc { color: #606266; line-height: 1.7; }
.footer { padding: 30rpx 20rpx; }
.btn-plain {
  background: #fff; color: #f56c6c; border: 2rpx solid #f56c6c;
  border-radius: 12rpx; padding: 18rpx 0; font-size: 30rpx;
}
</style>
