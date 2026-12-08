<template>
  <view class="page">
    <!-- 顶部搜索框：输入防抖 300ms，点击搜索按钮立即触发 -->
    <view class="search-bar">
      <input
        class="search-input"
        v-model="keyword"
        placeholder="搜索商品名称"
        confirm-type="search"
        @input="onSearchInput"
        @confirm="onSearchBtnClick"
      />
      <button class="search-btn" size="mini" @click="onSearchBtnClick">搜索</button>
    </view>

    <!-- 分类横向滚动标签栏 -->
    <scroll-view class="cate-scroll" scroll-x enable-flex>
      <view
        v-for="cate in categories"
        :key="cate"
        class="cate-tag"
        :class="{ active: cate === activeCategory }"
        @click="switchCategory(cate)"
      >{{ cate }}</view>
    </scroll-view>

    <!-- 商品列表：页面滚动 + onReachBottom 上拉加载 -->
    <view class="goods-list">
      <view
        v-for="item in goodsList"
        :key="item.id"
        class="goods-item"
        @click="goDetail(item.id)"
      >
        <!-- 左：缩略图，加载失败显示占位图 -->
        <image
          class="goods-thumb"
          :src="item.thumb"
          mode="aspectFill"
          lazy-load
          @error="onThumbError(item)"
        />
        <!-- 右：名称最多 2 行超出省略 + 红色加粗价格 + 库存 -->
        <view class="goods-info">
          <text class="goods-name">{{ item.gname }}</text>
          <text class="goods-price">¥{{ item.gprice }}</text>
          <text class="goods-stock">库存 {{ item.stock }} 件</text>
        </view>
      </view>

      <!-- 状态提示：加载中 / 没有更多了 / 空态 -->
      <view v-if="loading && goodsList.length" class="list-tip">加载中...</view>
      <view v-if="!hasMore && goodsList.length" class="list-tip">— 没有更多了 —</view>

      <view v-if="!loading && goodsList.length === 0" class="empty">
        <text class="empty-icon">📦</text>
        <text class="empty-text">暂无相关商品</text>
        <text class="empty-sub">换个关键词或分类试试吧</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getGoodsList, getCategories } from '@/services/goods.js';

const PAGE_SIZE = 10;

export default {
  data() {
    return {
      keyword: '',          // 搜索关键词
      activeCategory: '',   // 当前分类（空 = 全部）
      categories: [],
      goodsList: [],
      page: 1,
      total: 0,
      hasMore: true,
      loading: false,
      debounceTimer: null,  // 输入防抖定时器
      thumbFallback: 'https://picsum.photos/seed/placeholder/400/400'
    };
  },

  onLoad() {
    this.loadCategories();
    this.refreshList();
  },

  onPullDownRefresh() {
    // 下拉刷新：重置列表后停止刷新动画
    this.refreshList().finally(() => uni.stopPullDownRefresh());
  },

  onReachBottom() {
    // 上拉触底：还有数据且不在加载中才加载下一页
    if (this.hasMore && !this.loading) {
      this.loadList();
    }
  },

  methods: {
    async loadCategories() {
      const res = await getCategories();
      // 前面加一个"全部"标签方便切回全部商品
      this.categories = ['全部', ...res.data];
    },

    async refreshList() {
      this.page = 1;
      this.hasMore = true;
      this.goodsList = [];
      await this.loadList();
    },

    async loadList() {
      if (this.loading) return;
      this.loading = true;
      try {
        const category = this.activeCategory === '全部' ? '' : this.activeCategory;
        const res = await getGoodsList({
          keyword: this.keyword,
          category,
          page: this.page,
          size: PAGE_SIZE
        });
        this.goodsList = [...this.goodsList, ...res.data];
        this.total = res.total;
        // 总数达到 total 或本页返回空，说明没有更多了
        this.hasMore = this.goodsList.length < res.total && res.data.length > 0;
        this.page += 1;
      } catch (e) {
        // 错误提示已由 request 封装统一处理
        console.error('加载商品列表失败', e);
      } finally {
        this.loading = false;
      }
    },

    // 输入防抖 300ms：停止输入 300ms 后自动查询
    onSearchInput() {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.refreshList();
      }, 300);
    },

    // 点击搜索按钮：立即查询并清除未触发的防抖
    onSearchBtnClick() {
      clearTimeout(this.debounceTimer);
      this.refreshList();
    },

    // 切换分类：重置列表
    switchCategory(cate) {
      if (this.activeCategory === cate) return;
      this.activeCategory = cate;
      this.refreshList();
    },

    // 图片加载失败 → 换占位图
    onThumbError(item) {
      item.thumb = this.thumbFallback;
    },

    goDetail(id) {
      uni.navigateTo({ url: `/pages/goods/detail?id=${id}` });
    }
  }
};
</script>

<style scoped>
.page {
  padding-bottom: 30rpx;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background-color: #ffffff;
}
.search-input {
  flex: 1;
  height: 64rpx;
  padding: 0 24rpx;
  background-color: #f0f1f5;
  border-radius: 32rpx;
  font-size: 28rpx;
}
.search-btn {
  margin-left: 16rpx;
  background-color: #007aff;
  color: #ffffff;
  font-size: 26rpx;
}

/* 分类标签栏 */
.cate-scroll {
  white-space: nowrap;
  background-color: #ffffff;
  padding: 16rpx 24rpx;
  border-bottom: 1rpx solid #eee;
}
.cate-tag {
  display: inline-block;
  padding: 10rpx 32rpx;
  margin-right: 16rpx;
  font-size: 26rpx;
  color: #666;
  background-color: #f0f1f5;
  border-radius: 28rpx;
}
.cate-tag.active {
  color: #ffffff;
  background-color: #007aff;
}

/* 商品列表 */
.goods-item {
  display: flex;
  margin: 16rpx 24rpx 0;
  padding: 20rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
}
.goods-thumb {
  width: 180rpx;
  height: 180rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
  background-color: #f0f1f5;
}
.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-left: 20rpx;
  min-width: 0;
}
.goods-name {
  font-size: 28rpx;
  color: #333;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;   /* 最多 2 行，超出省略 */
  overflow: hidden;
}
.goods-price {
  font-size: 34rpx;
  font-weight: bold;
  color: #e64340;          /* 价格红色加粗 */
}
.goods-stock {
  font-size: 24rpx;
  color: #999;
}

/* 列表状态 */
.list-tip {
  text-align: center;
  padding: 24rpx 0;
  font-size: 24rpx;
  color: #999;
}
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 160rpx 0;
}
.empty-icon {
  font-size: 88rpx;
}
.empty-text {
  margin-top: 20rpx;
  font-size: 30rpx;
  color: #666;
}
.empty-sub {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #bbb;
}
</style>
