<template>
  <div class="lab">
    <header class="lab__header">
      <h1>实验七 · 面向代码生成的提示词工程实践</h1>
      <el-radio-group v-model="tab" size="small">
        <el-radio-button value="detail">任务2 商品详情</el-radio-button>
        <el-radio-button value="table">任务1 商品列表</el-radio-button>
        <el-radio-button value="search">任务4 缺陷修正</el-radio-button>
      </el-radio-group>
    </header>

    <main class="lab__body">
      <GoodsDetail v-if="tab === 'detail'" />
      <GoodsTable v-else-if="tab === 'table'" />
      <GoodsSearch v-else />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import GoodsDetail from './views/GoodsDetail.vue'
import GoodsTable from './views/GoodsTable.vue'
import GoodsSearch from './views/GoodsSearch.vue'

/** 当前展示的实验产物，默认看任务2 的商品详情页 */
const tab = ref('detail')
</script>

<style scoped>
.lab {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 16px 64px;
}
.lab__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}
.lab__header h1 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}
.lab__body {
  padding-top: 20px;
}
</style>
