<template>
  <div v-loading="loading">
    <el-row :gutter="16">
      <el-col :span="4" v-for="card in cards" :key="card.label">
        <el-card shadow="hover" class="stat-card">
          <div class="num" :style="{ color: card.color }">{{ card.value }}</div>
          <div class="label">{{ card.label }}</div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>近 7 天失物/招领发布趋势</template>
          <div ref="trendRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <template #header>物品分类分布</template>
          <div ref="pieRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <template #header>热门活动 TOP5</template>
          <el-table :data="stats.hotActivities" size="small" :show-header="false">
            <el-table-column prop="title" show-overflow-tooltip />
            <el-table-column width="90" align="right">
              <template #default="{ row }">
                {{ row.enrolled }}{{ row.quota ? '/' + row.quota : '' }} 人
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import request from '../utils/request'

const loading = ref(false)
const stats = ref({ trend: [], categories: [], hotActivities: [] })
const trendRef = ref()
const pieRef = ref()

const cards = computed(() => [
  { label: '注册用户', value: stats.value.users ?? '-', color: '#409eff' },
  { label: '待认领失物', value: stats.value.lostOpen ?? '-', color: '#e6a23c' },
  { label: '待认领招领', value: stats.value.foundOpen ?? '-', color: '#67c23a' },
  { label: '已成功对接', value: stats.value.resolved ?? '-', color: '#909399' },
  { label: '进行中活动', value: stats.value.activities ?? '-', color: '#f56c6c' },
  { label: '活动报名人次', value: stats.value.enrollments ?? '-', color: '#9b59b6' }
])

onMounted(async () => {
  loading.value = true
  try {
    const { data } = await request.get('/admin/stats')
    stats.value = data
    await nextTick()
    renderTrend(data.trend)
    renderPie(data.categories)
  } finally {
    loading.value = false
  }
})

function renderTrend(trend) {
  const chart = echarts.init(trendRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['失物', '招领'] },
    grid: { left: 40, right: 20, top: 40, bottom: 30 },
    xAxis: { type: 'category', data: trend.map(t => t.day.slice(5)) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      { name: '失物', type: 'line', smooth: true, areaStyle: {}, data: trend.map(t => t.lost) },
      { name: '招领', type: 'line', smooth: true, areaStyle: {}, data: trend.map(t => t.found) }
    ]
  })
}

function renderPie(categories) {
  const chart = echarts.init(pieRef.value)
  chart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: ['40%', '65%'],
      center: ['50%', '45%'],
      data: categories.map(c => ({ name: c.category, value: c.count }))
    }]
  })
}
</script>

<style scoped>
.stat-card { text-align: center; }
.num { font-size: 28px; font-weight: 700; }
.label { color: #909399; font-size: 13px; margin-top: 4px; }
.chart { height: 280px; }
</style>
