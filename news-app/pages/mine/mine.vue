<template>
  <view class="page">
    <view class="profile-card">
      <view class="avatar">
        <text class="avatar-text">👤</text>
      </view>
      <view class="profile-info">
        <text class="username">健康资讯用户</text>
        <text class="uid">UID: 100001</text>
      </view>
    </view>

    <view class="menu-group">
      <view class="menu-item" v-for="menu in menus" :key="menu.name">
        <text class="menu-icon">{{ menu.icon }}</text>
        <text class="menu-name">{{ menu.name }}</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="about">
      <text class="about-text">实验十：借助 AIGC 开发 uni-app 跨平台资讯应用</text>
      <text class="about-sub">页面样式与文章内容由 AI 辅助生成</text>
    </view>
  </view>
</template>

<script setup>
const menus = [
  { icon: '⭐', name: '我的收藏' },
  { icon: '🕓', name: '浏览历史' },
  { icon: '🔔', name: '消息通知' },
  { icon: '⚙️', name: '设置' }
]
</script>

<style scoped>
.page {
  padding: 32rpx;
}

.profile-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.avatar {
  width: 110rpx;
  height: 110rpx;
  border-radius: 50%;
  background-color: #eef3ff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  font-size: 56rpx;
}

.profile-info {
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
}

.username {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.uid {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #999999;
}

.menu-group {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.menu-icon {
  font-size: 32rpx;
  margin-right: 20rpx;
}

.menu-name {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #cccccc;
}

.about {
  margin-top: 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.about-text {
  font-size: 24rpx;
  color: #999999;
}

.about-sub {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #bbbbbb;
}
</style>
