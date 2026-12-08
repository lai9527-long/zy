<template>
  <el-card shadow="never">
    <el-table :data="rows" v-loading="loading" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="username" label="用户名" width="150" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column label="角色" width="110">
        <template #default="{ row }">
          <el-tag :type="row.role === 'admin' ? 'danger' : 'primary'" effect="plain">
            {{ row.role === 'admin' ? '管理员' : '学生' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="注册时间" />
    </el-table>
    <el-pagination style="margin-top: 16px; justify-content: flex-end" background
      layout="total, prev, pager, next" :total="total" :page-size="size"
      :current-page="page" @current-change="load" />
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '../utils/request'

const rows = ref([])
const total = ref(0)
const page = ref(1)
const size = 10
const loading = ref(false)

async function load(p) {
  if (p) page.value = p
  loading.value = true
  try {
    const { data } = await request.get('/admin/users', { params: { page: page.value, size } })
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

onMounted(() => load())
</script>
