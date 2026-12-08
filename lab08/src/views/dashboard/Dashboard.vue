<template>
  <div class="dashboard">
    <el-row :gutter="16">
      <el-col v-for="card in statCards" :key="card.label" :xs="12" :sm="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" :style="{ backgroundColor: card.bg }">
            <el-icon :size="22" :color="card.color"><component :is="card.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ card.value }}</div>
            <div class="stat-label">{{ card.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" class="chart-card">
      <template #header>图书分类分布（图表占位区）</template>
      <div class="chart-placeholder">
        <el-empty description="图表区域 —— 后续可接入 ECharts 渲染分类分布柱状图" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { getBooks } from '@/api/books'
import { getCategories } from '@/api/categories'

const total = ref(0)
const outOfStock = ref(0)
const categoryCount = ref(0)

const statCards = computed(() => [
  { label: '图书总数', value: total.value, icon: 'Reading', color: 'var(--primary-color)', bg: 'rgba(64,158,255,.12)' },
  { label: '分类数量', value: categoryCount.value, icon: 'FolderOpened', color: 'var(--success-color)', bg: 'rgba(103,194,58,.12)' },
  { label: '缺货图书', value: outOfStock.value, icon: 'Warning', color: 'var(--danger-color)', bg: 'rgba(245,108,108,.12)' },
  { label: '系统消息', value: 3, icon: 'Bell', color: 'var(--warning-color)', bg: 'rgba(230,162,60,.12)' },
])

onMounted(async () => {
  const [books, categories] = await Promise.all([
    getBooks({ pageNum: 1, pageSize: 1 }),
    getCategories(),
  ])
  total.value = books.total
  categoryCount.value = categories.length
  const all = await getBooks({ pageNum: 1, pageSize: 100 })
  outOfStock.value = all.records.filter((b) => Number(b.stock) === 0).length
})
</script>

<script>
export default { name: 'Dashboard' }
</script>

<style scoped>
.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}
.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}
.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}
.chart-card {
  margin-top: var(--spacing-md);
}
.chart-placeholder {
  height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-page);
  border-radius: 4px;
}
</style>
