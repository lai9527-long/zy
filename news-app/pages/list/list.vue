<template>
  <view class="page">
    <!-- 分类切换（横向滚动标签） -->
    <scroll-view class="tab-scroll" scroll-x :show-scrollbar="false">
      <view class="tab-list">
        <view
          v-for="cat in categories"
          :key="cat.id"
          class="tab-item"
          :class="{ active: currentCategoryId === cat.id }"
          @click="switchCategory(cat)"
        >
          <text class="tab-text">{{ cat.name }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 资讯列表（支持下拉刷新、上拉加载更多） -->
    <view class="news-list">
      <NewsCard
        v-for="item in displayList"
        :key="item.id + '-' + item._copy"
        :news="item"
        @click="goDetail"
      />
    </view>

    <view class="load-more">
      <text class="load-more-text">{{ hasMore ? '上拉加载更多…' : '没有更多了' }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { categories, getNewsByCategory } from '@/common/mock.js'
import NewsCard from '@/components/NewsCard.vue'

const currentCategoryId = ref(0)
const page = ref(1)
const pageSize = 4
const listCache = ref([])
const hasMore = ref(true)

// 展示列表 = 已加载分页内容（简单分页模拟）
const displayList = computed(() => listCache.value)

onLoad((options) => {
  // URL 传参：首页宫格或 tabBar 进入时可能携带分类 id
  if (options && options.categoryId) {
    currentCategoryId.value = Number(options.categoryId)
  }
  if (options && options.name) {
    uni.setNavigationBarTitle({ title: decodeURIComponent(options.name) })
  }
  reload()
})

function sourceList() {
  return getNewsByCategory(currentCategoryId.value)
}

function reload() {
  page.value = 1
  const source = sourceList()
  // mock 数据量有限，翻页时循环复制并加副本标记保证 key 唯一
  const slice = source.slice(0, pageSize).map(item => ({ ...item, _copy: 0 }))
  listCache.value = slice
  hasMore.value = source.length > 0
}

function loadMore() {
  const source = sourceList()
  if (!source.length) return
  page.value += 1
  const next = [...source, ...source, ...source].slice(0, page.value * pageSize)
  listCache.value = next.map((item, idx) => ({ ...item, _copy: idx }))
  if (listCache.value.length >= page.value * pageSize && page.value >= 3) {
    hasMore.value = false
  }
}

function switchCategory(cat) {
  currentCategoryId.value = cat.id
  reload()
  uni.setNavigationBarTitle({ title: cat.name })
}

function goDetail(item) {
  // URL 传参跳转到详情页（标题 encodeURIComponent 防中文乱码）
  uni.navigateTo({
    url: `/pages/detail/detail?id=${item.id}&title=${encodeURIComponent(item.title)}`
  })
}

// 下拉刷新
onPullDownRefresh(() => {
  reload()
  uni.stopPullDownRefresh()
  uni.showToast({ title: '已刷新', icon: 'success' })
})

// 上拉加载更多
onReachBottom(() => {
  if (hasMore.value) {
    loadMore()
  }
})
</script>

<style scoped>
.page {
  padding: 24rpx;
}

.tab-scroll {
  white-space: nowrap;
  margin-bottom: 24rpx;
}

.tab-list {
  display: flex;
  flex-direction: row;
}

.tab-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12rpx 32rpx;
  margin-right: 16rpx;
  background-color: #ffffff;
  border-radius: 32rpx;
}

.tab-text {
  font-size: 26rpx;
  color: #666666;
}

.tab-item.active {
  background-color: #4C84FF;
}

.tab-item.active .tab-text {
  color: #ffffff;
}

.news-list {
  display: flex;
  flex-direction: column;
}

.load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0;
}

.load-more-text {
  font-size: 24rpx;
  color: #bbbbbb;
}
</style>
