<template>
  <view class="page">
    <view class="brand">
      <image class="logo" src="/static/logo.png" mode="aspectFit" />
      <text class="title">校园服务平台</text>
      <text class="sub">失物招领 · 活动报名 · 课表查询</text>
    </view>
    <view class="card">
      <view class="tabs">
        <text :class="['tab', mode === 'login' && 'active']" @click="mode = 'login'">登录</text>
        <text :class="['tab', mode === 'register' && 'active']" @click="mode = 'register'">注册</text>
      </view>
      <input class="input" v-model="form.username" placeholder="用户名（3-20位）" />
      <input v-if="mode === 'register'" class="input" v-model="form.name" placeholder="姓名/昵称" />
      <input class="input" v-model="form.password" password placeholder="密码（至少6位）" />
      <button class="btn-primary submit" :disabled="loading" @click="submit">
        {{ mode === 'login' ? '登 录' : '注册并登录' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { post } from '../../utils/request'

const mode = ref('login')
const loading = ref(false)
const form = reactive({ username: '', password: '', name: '' })

async function submit() {
  if (!form.username || !form.password) {
    return uni.showToast({ title: '请输入用户名和密码', icon: 'none' })
  }
  loading.value = true
  try {
    const url = mode.value === 'login' ? '/auth/login' : '/auth/register'
    const { data } = await post(url, form, { auth: false })
    uni.setStorageSync('token', data.token)
    uni.setStorageSync('user', data.user)
    uni.showToast({ title: '欢迎，' + (data.user.name || data.user.username), icon: 'none' })
    setTimeout(() => uni.switchTab({ url: '/pages/index/index' }), 600)
  } catch (e) {} finally {
    loading.value = false
  }
}
</script>

<style scoped>
.page { padding-top: 80rpx; }
.brand { display: flex; flex-direction: column; align-items: center; margin-bottom: 40rpx; }
.logo { width: 140rpx; height: 140rpx; border-radius: 28rpx; }
.title { font-size: 40rpx; font-weight: 600; margin-top: 20rpx; }
.sub { color: #909399; font-size: 24rpx; margin-top: 8rpx; }
.tabs { display: flex; gap: 40rpx; margin-bottom: 30rpx; }
.tab { font-size: 32rpx; color: #909399; padding-bottom: 8rpx; }
.tab.active { color: #409eff; font-weight: 600; border-bottom: 4rpx solid #409eff; }
.input {
  background: #f5f6f8;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 24rpx;
  font-size: 30rpx;
}
.submit { margin-top: 10rpx; }
</style>
