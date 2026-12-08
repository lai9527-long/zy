<template>
  <view class="page">
    <view class="card">
      <text class="title">实验十一 · 商品查询系统</text>
      <text class="sub">Express 后端 + uni-app 移动端</text>
    </view>

    <view class="menu">
      <view class="menu-item" @click="nav('/pages/goods/list')">
        <text class="icon">🛒</text>
        <text class="label">商品列表</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item" @click="nav('/pages/test/request')">
        <text class="icon">🧪</text>
        <text class="label">request 封装验证页</text>
        <text class="arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  methods: {
    nav(url) {
      uni.navigateTo({ url });
    }
  }
};
</script>

<style scoped>
.page {
  padding: 40rpx 24rpx;
}
.card {
  background: linear-gradient(135deg, #007aff, #4aa3ff);
  color: #fff;
  border-radius: 20rpx;
  padding: 48rpx 32rpx;
}
.title {
  font-size: 40rpx;
  font-weight: bold;
}
.sub {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  opacity: 0.85;
}
.menu {
  margin-top: 30rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}
.menu-item:last-child {
  border-bottom: none;
}
.icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}
.label {
  flex: 1;
  font-size: 30rpx;
  color: #333;
}
.arrow {
  color: #ccc;
  font-size: 34rpx;
}
</style>
