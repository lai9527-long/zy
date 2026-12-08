<template>
  <el-card shadow="never">
    <el-form inline>
      <el-form-item label="类型">
        <el-select v-model="query.type" placeholder="全部" clearable style="width: 110px">
          <el-option label="失物" value="lost" />
          <el-option label="招领" value="found" />
        </el-select>
      </el-form-item>
      <el-form-item label="分类">
        <el-select v-model="query.category" placeholder="全部" clearable style="width: 130px">
          <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="query.status" placeholder="全部" clearable style="width: 110px">
          <el-option label="进行中" value="open" />
          <el-option label="已对接" value="resolved" />
          <el-option label="已关闭" value="closed" />
        </el-select>
      </el-form-item>
      <el-form-item label="关键词">
        <el-input v-model="query.keyword" placeholder="标题/描述/地点" clearable style="width: 180px" @keyup.enter="load(1)" />
      </el-form-item>
      <el-button type="primary" icon="Search" @click="load(1)">查询</el-button>
      <el-button icon="Refresh" @click="reset">重置</el-button>
    </el-form>

    <el-table :data="rows" v-loading="loading" stripe>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column label="类型" width="80">
        <template #default="{ row }">
          <el-tag :type="row.type === 'lost' ? 'warning' : 'success'">{{ row.type === 'lost' ? '失物' : '招领' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="标题" min-width="160" show-overflow-tooltip />
      <el-table-column prop="category" label="分类" width="100" />
      <el-table-column prop="location" label="地点" width="130" show-overflow-tooltip />
      <el-table-column prop="publisher" label="发布人" width="90" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" effect="plain">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="发布时间" width="160" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 'open'" size="small" type="success" link @click="setStatus(row, 'resolved')">标记对接</el-button>
          <el-button v-if="row.status !== 'closed'" size="small" type="info" link @click="setStatus(row, 'closed')">关闭</el-button>
          <el-popconfirm title="确认删除该信息？" @confirm="remove(row)">
            <template #reference>
              <el-button size="small" type="danger" link>删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无数据">
          <template #image><img src="/assets/empty-box.png" style="width: 120px" /></template>
        </el-empty>
      </template>
    </el-table>

    <el-pagination style="margin-top: 16px; justify-content: flex-end" background
      layout="total, prev, pager, next" :total="total" :page-size="query.size"
      :current-page="query.page" @current-change="load" />
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '../utils/request'

const rows = ref([])
const total = ref(0)
const loading = ref(false)
const categories = ref([])
const query = reactive({ type: '', category: '', status: '', keyword: '', page: 1, size: 10 })

const statusText = (s) => ({ open: '进行中', resolved: '已对接', closed: '已关闭' }[s] || s)
const statusType = (s) => ({ open: 'primary', resolved: 'success', closed: 'info' }[s])

async function load(page) {
  if (page) query.page = page
  loading.value = true
  try {
    const { data } = await request.get('/lost-found', { params: query })
    rows.value = data.list
    total.value = data.total
    categories.value = data.categories
  } finally {
    loading.value = false
  }
}

function reset() {
  Object.assign(query, { type: '', category: '', status: '', keyword: '', page: 1 })
  load()
}

async function setStatus(row, status) {
  await request.put(`/lost-found/${row.id}`, { status })
  ElMessage.success('操作成功')
  load()
}

async function remove(row) {
  await request.delete(`/lost-found/${row.id}`)
  ElMessage.success('删除成功')
  load()
}

onMounted(() => load())
</script>
