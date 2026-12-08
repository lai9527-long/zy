<template>
  <view class="page">
    <!-- 顶部搜索框（静态展示） -->
    <view class="search-bar">
      <text class="search-icon">🔍</text>
      <text class="search-placeholder">搜索健康资讯</text>
    </view>

    <!-- 轮播图：封面图为 AIGC 生成 -->
    <swiper
      class="banner"
      indicator-dots
      autoplay
      circular
      :interval="3000"
      :duration="500"
    >
      <swiper-item v-for="item in banners" :key="item.id">
        <view class="banner-item" @click="goDetail(item)">
          <image class="banner-image" :src="item.cover" mode="aspectFill" />
          <view class="banner-title-wrap">
            <text class="banner-title">{{ item.title }}</text>
            <text class="banner-badge">AI 生成</text>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <!-- 分类宫格：点击跳转列表页并传分类 id -->
    <CategoryGrid :categories="categories" @select="goList" />

    <!-- 推荐资讯列表 -->
    <view class="section-title">
      <text class="section-text">推荐资讯</text>
    </view>
    <view class="news-list">
      <NewsCard
        v-for="item in recommendList"
        :key="item.id"
        :news="item"
        @click="goDetail"
      />
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { categories, newsList } from '@/common/mock.js'
import CategoryGrid from '@/components/CategoryGrid.vue'
import NewsCard from '@/components/NewsCard.vue'

// 轮播取前 4 条有封面的资讯
const banners = ref(newsList.slice(0, 4))
const recommendList = ref(newsList)

function goList(cat) {
  uni.navigateTo({
    url: `/pages/list/list?categoryId=${cat.id}&name=${encodeURIComponent(cat.name)}`
  })
}

function goDetail(item) {
  uni.navigateTo({
    url: `/pages/detail/detail?id=${item.id}&title=${encodeURIComponent(item.title)}`
  })
}
</script>

<style scoped>
.page {
  padding: 24rpx;
}

.search-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: #ffffff;
  border-radius: 40rpx;
  padding: 16rpx 28rpx;
  margin-bottom: 24rpx;
}

.search-icon {
  font-size: 28rpx;
  margin-right: 12rpx;
}

.search-placeholder {
  font-size: 26rpx;
  color: #999999;
}

.banner {
  height: 320rpx;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
}

.banner-item {
  position: relative;
  width: 100%;
  height: 320rpx;
}

.banner-image {
  width: 100%;
  height: 320rpx;
}

.banner-title-wrap {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 24rpx;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.6));
}

.banner-title {
  flex: 1;
  font-size: 28rpx;
  color: #ffffff;
  font-weight: bold;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}

.banner-badge {
  margin-left: 16rpx;
  padding: 2rpx 12rpx;
  font-size: 20rpx;
  color: #ffffff;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 6rpx;
}

.section-title {
  margin: 28rpx 0 20rpx;
}

.section-text {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.news-list {
  display: flex;
  flex-direction: column;
}
</style>
