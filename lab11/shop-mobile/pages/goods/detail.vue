<template>
  <view class="page" v-if="goods.id">
    <!-- 顶部轮播图 -->
    <swiper class="swiper" indicator-dots circular autoplay interval="3500">
      <swiper-item v-for="(img, idx) in swiperImages" :key="idx">
        <image class="swiper-img" :src="img" mode="aspectFill" @error="onImgError(idx)" />
      </swiper-item>
    </swiper>

    <!-- 价格与名称 -->
    <view class="head-card">
      <text class="price">¥{{ goods.gprice }}</text>
      <text class="name">{{ goods.gname }}</text>
      <view class="meta">
        <text>分类：{{ goods.category }}</text>
        <text>库存：{{ goods.stock }} 件</text>
        <text>编号：{{ goods.supplier_masked }}</text>
      </view>
    </view>

    <!-- 规格选择 -->
    <view class="spec-card">
      <text class="section-title">选择规格</text>
      <view class="spec-list">
        <view
          v-for="(spec, idx) in goods.specs"
          :key="idx"
          class="spec-tag"
          :class="{ active: idx === specIndex }"
          @click="specIndex = idx"
        >{{ spec }}</view>
      </view>
    </view>

    <!-- 商品描述 -->
    <view class="desc-card">
      <text class="section-title">商品详情</text>
      <text class="desc-text">{{ goods.description }}</text>
    </view>

    <!-- 底部操作栏：本实验按钮只做提示，不实现下单 -->
    <view class="footer">
      <button class="btn cart" @click="addToCart">加入购物车</button>
      <button class="btn buy" @click="buyNow">立即购买</button>
    </view>
  </view>
</template>

<script>
import { getGoodsDetail } from '@/services/goods.js';

export default {
  data() {
    return {
      goods: {},
      specIndex: 0,   // 当前选中的规格下标
      fallback: 'https://picsum.photos/seed/placeholder/400/400'
    };
  },

  computed: {
    // 轮播图：主图 + 由规格生成的两张展示图（演示用）
    swiperImages() {
      const base = this.goods.thumb || this.fallback;
      return [base, `${base}?v=2`, `${base}?v=3`];
    }
  },

  onLoad(query) {
    this.loadDetail(query.id);
  },

  methods: {
    async loadDetail(id) {
      try {
        const res = await getGoodsDetail(id);
        this.goods = res.data;
        uni.setNavigationBarTitle({ title: this.goods.gname });
      } catch (e) {
        console.error('加载详情失败', e);
        // 404 时友好返回
        uni.showToast({ title: '商品不存在或已下架', icon: 'none' });
        setTimeout(() => uni.navigateBack(), 1000);
      }
    },

    onImgError(idx) {
      this.swiperImages[idx] = this.fallback;
    },

    // 本实验按钮只需提示，不实现下单
    addToCart() {
      uni.showToast({
        title: `已加入购物车：${this.goods.specs[this.specIndex]}`,
        icon: 'success'
      });
    },

    buyNow() {
      uni.showToast({ title: '演示项目：下单功能未实现', icon: 'none' });
    }
  }
};
</script>

<style scoped>
.page {
  padding-bottom: 140rpx;
}

.swiper {
  width: 750rpx;
  height: 600rpx;
}
.swiper-img {
  width: 100%;
  height: 100%;
}

.head-card {
  background-color: #ffffff;
  margin: 20rpx 24rpx 0;
  padding: 24rpx;
  border-radius: 16rpx;
}
.price {
  font-size: 44rpx;
  font-weight: bold;
  color: #e64340;
}
.name {
  display: block;
  margin-top: 12rpx;
  font-size: 32rpx;
  color: #333;
  line-height: 1.5;
}
.meta {
  display: flex;
  justify-content: space-between;
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #999;
}

.spec-card,
.desc-card {
  background-color: #ffffff;
  margin: 20rpx 24rpx 0;
  padding: 24rpx;
  border-radius: 16rpx;
}
.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}
.spec-list {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20rpx;
}
.spec-tag {
  padding: 12rpx 36rpx;
  margin: 0 20rpx 16rpx 0;
  font-size: 26rpx;
  background-color: #f0f1f5;
  color: #666;
  border: 2rpx solid transparent;
  border-radius: 8rpx;
}
.spec-tag.active {
  color: #007aff;
  border-color: #007aff;
  background-color: #e8f3ff;
}
.desc-text {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #666;
  line-height: 1.7;
}

/* 底部固定操作栏 */
.footer {
  position: fixed;
  left: 0;
  bottom: 0;
  width: 750rpx;
  display: flex;
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}
.btn {
  flex: 1;
  margin: 0 12rpx;
  font-size: 30rpx;
  color: #ffffff;
  border-radius: 44rpx;
}
.btn.cart {
  background-color: #ff9900;
}
.btn.buy {
  background-color: #e64340;
}
</style>
