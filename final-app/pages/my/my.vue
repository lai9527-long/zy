<template>
  <view>
    <view class="header">
      <image class="avatar" src="/static/default-avatar.png" />
      <view v-if="user" class="uinfo">
        <text class="uname">{{ user.name || user.username }}</text>
        <text class="muted">@{{ user.username }} · {{ user.role === 'admin' ? '管理员' : '学生' }}</text>
      </view>
      <button v-else class="login-btn" @click="goLogin">点击登录</button>
    </view>

    <template v-if="user">
      <view class="card">
        <view class="sec-title">我报名的活动</view>
        <view v-for="a in myActivities" :key="a.id" class="row" @click="goActivity(a.id)">
          <text class="row-title">{{ a.title }}</text>
          <text class="muted">{{ a.start_time.slice(0, 10) }}</text>
        </view>
        <view v-if="!myActivities.length" class="muted pad">还没有报名任何活动</view>
      </view>

      <view class="card">
        <view class="sec-title">我发布的失物/招领</view>
        <view v-for="l in myPosts" :key="l.id" class="row" @click="goPost(l.id)">
          <text :class="['tag', l.type === 'lost' ? 'tag-lost' : 'tag-found']">{{ l.type === 'lost' ? '寻物' : '招领' }}</text>
          <text class="row-title">{{ l.title }}</text>
          <text class="tag tag-status">{{ statusText(l.status) }}</text>
        </view>
        <view v-if="!myPosts.length" class="muted pad">还没有发布信息</view>
      </view>

      <view class="card">
        <button class="logout" @click="logout">退出登录</button>
      </view>
    </template>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { get } from '../../utils/request'

const user = ref(null)
const myActivities = ref([])
const myPosts = ref([])
const statusText = (s) => ({ open: '进行中', resolved: '已对接', closed: '已关闭' }[s] || s)

onShow(async () => {
  user.value = uni.getStorageSync('user') || null
  if (user.value) {
    try {
      const [a, l] = await Promise.all([get('/activities/mine/enrolled'), get('/lost-found/mine')])
      myActivities.value = a.data
      myPosts.value = l.data
    } catch (e) {
      user.value = null
    }
  }
})

function goLogin() { uni.navigateTo({ url: '/pages/login/login' }) }
function goActivity(id) { uni.navigateTo({ url: '/pages/activity/detail?id=' + id }) }
function goPost(id) { uni.navigateTo({ url: '/pages/lostfound/detail?id=' + id }) }

function logout() {
  uni.showModal({
    title: '退出登录',
    content: '确认退出当前账号？',
    success: (r) => {
      if (r.confirm) {
        uni.removeStorageSync('token')
        uni.removeStorageSync('user')
        user.value = null
        myActivities.value = []
        myPosts.value = []
      }
    }
  })
}
</script>

<style scoped>
.header { display: flex; align-items: center; gap: 24rpx; background: linear-gradient(135deg, #409eff, #66b1ff); padding: 60rpx 30rpx; }
.avatar { width: 120rpx; height: 120rpx; border-radius: 50%; border: 4rpx solid rgba(255, 255, 255, 0.6); }
.uinfo { display: flex; flex-direction: column; gap: 6rpx; }
.uname { color: #fff; font-size: 36rpx; font-weight: 600; }
.header .muted { color: rgba(255, 255, 255, 0.85); }
.login-btn { background: #fff; color: #409eff; border-radius: 40rpx; padding: 0 48rpx; font-size: 30rpx; }
.sec-title { font-size: 30rpx; font-weight: 600; margin-bottom: 10rpx; }
.row { display: flex; align-items: center; gap: 12rpx; padding: 18rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.row:last-child { border-bottom: none; }
.row-title { flex: 1; font-size: 28rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pad { padding: 20rpx 0; }
.logout { background: #fff; color: #f56c6c; font-size: 30rpx; }
</style>
