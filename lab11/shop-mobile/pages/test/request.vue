<template>
  <view class="page">
    <view class="tip">任务1步骤3：小页面验证 request 封装可用（四方法 / loading / 超时 / abort）</view>

    <view class="btn-group">
      <button class="btn" @click="testGet">1. GET 列表（code=200 拆壳）</button>
      <button class="btn" @click="testGetDetail">2. GET 详情（含 404 场景）</button>
      <button class="btn" @click="testPost">3. POST（方法验证）</button>
      <button class="btn" @click="testTimeout">4. 超时验证（故意超时 1ms）</button>
      <button class="btn" @click="testAbort">5. abort 取消请求</button>
      <button class="btn" @click="testNoLoading">6. 关闭 loading 的请求</button>
    </view>

    <view v-if="logs.length" class="logs">
      <text class="log-title">请求日志（控制台同打印）</text>
      <view v-for="(l, i) in logs" :key="i" class="log-line">{{ l }}</view>
    </view>
  </view>
</template>

<script>
import request from '@/utils/request.js';

export default {
  data() {
    return {
      logs: [],
      pendingAbort: null
    };
  },

  methods: {
    log(msg) {
      this.logs.unshift(`[${new Date().toLocaleTimeString()}] ${msg}`);
      if (this.logs.length > 20) this.logs.pop();
    },

    // 正常 GET：应返回拆壳后的 { data, total }
    async testGet() {
      const res = await request.get('/api/mobile/goods', { page: 1, size: 5 });
      this.log(`GET /api/mobile/goods ✓ code=200 total=${res.total} 条数=${res.data.length}`);
    },

    // 详情：id=1 正常，随后请求一个不存在的 id 验证业务 404 toast
    async testGetDetail() {
      const ok = await request.get('/api/mobile/goods/1');
      this.log(`GET /api/mobile/goods/1 ✓ ${ok.data.gname}`);
      try {
        await request.get('/api/mobile/goods/99999');
      } catch (e) {
        this.log(`GET /api/mobile/goods/99999 → 业务404 已统一提示："${e.message}"`);
      }
    },

    // POST：后端没有 POST 路由，预期收到 404 统一提示（验证错误分支）
    async testPost() {
      try {
        await request.post('/api/echo', { hello: 'world' });
        this.log('POST /api/echo ✓（不应出现）');
      } catch (e) {
        this.log(`POST /api/echo → HTTP ${e.statusCode || e.code}，统一 toast 已触发`);
      }
    },

    // 故意 1ms 超时：验证超时提示"请求超时，请检查网络"
    async testTimeout() {
      try {
        await request.get('/api/mobile/goods', {}, { timeout: 1 });
      } catch (e) {
        this.log(`超时验证 ✓ errMsg=${e.errMsg}`);
      }
    },

    // abort：发起请求后立刻取消，不弹任何 toast
    testAbort() {
      const p = request.get('/api/mobile/goods');
      p.abort();
      p.catch(() => this.log('abort ✓ 请求已取消（无 toast）'));
    },

    // showLoading: false 的请求：不出现全局 loading
    async testNoLoading() {
      await request.get('/api/mobile/categories', {}, { showLoading: false });
      this.log('GET /api/mobile/categories ✓ showLoading=false 生效');
    }
  }
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.tip {
  font-size: 26rpx;
  color: #666;
  background-color: #fff;
  padding: 20rpx;
  border-radius: 12rpx;
  margin-bottom: 24rpx;
}
.btn-group {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.btn {
  font-size: 28rpx;
  background-color: #007aff;
  color: #fff;
  border-radius: 12rpx;
}
.logs {
  margin-top: 30rpx;
  background-color: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
}
.log-title {
  font-size: 26rpx;
  font-weight: bold;
  color: #333;
}
.log-line {
  font-size: 24rpx;
  color: #666;
  padding: 10rpx 0;
  border-bottom: 1rpx dashed #eee;
}
</style>
