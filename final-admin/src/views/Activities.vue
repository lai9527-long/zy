<template>
  <el-card shadow="never">
    <div class="bar">
      <el-input v-model="keyword" placeholder="搜索活动标题/地点" clearable style="width: 220px" @keyup.enter="load(1)" />
      <el-button type="primary" icon="Search" @click="load(1)">查询</el-button>
      <el-button type="primary" icon="Plus" style="margin-left: auto" @click="openEdit()">新建活动</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" stripe>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column label="封面" width="110">
        <template #default="{ row }">
          <el-image v-if="row.cover" :src="row.cover" fit="cover" style="width: 90px; height: 54px; border-radius: 4px" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="活动标题" min-width="180" show-overflow-tooltip />
      <el-table-column prop="location" label="地点" width="140" show-overflow-tooltip />
      <el-table-column prop="start_time" label="开始时间" width="160" />
      <el-table-column label="报名" width="100">
        <template #default="{ row }">{{ row.enrolled }}{{ row.quota ? ' / ' + row.quota : ' / 不限' }}</template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" link @click="openEdit(row)">编辑</el-button>
          <el-popconfirm title="删除活动将同时删除报名记录，确认？" @confirm="remove(row)">
            <template #reference>
              <el-button size="small" type="danger" link>删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination style="margin-top: 16px; justify-content: flex-end" background
      layout="total, prev, pager, next" :total="total" :page-size="size"
      :current-page="page" @current-change="load" />

    <el-dialog v-model="dialog" :title="form.id ? '编辑活动' : '新建活动'" width="560px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="标题" required>
          <el-input v-model="form.title" maxlength="100" />
        </el-form-item>
        <el-form-item label="封面">
          <el-select v-model="form.cover" placeholder="选择 AIGC 素材封面" style="width: 100%">
            <el-option v-for="c in covers" :key="c.value" :label="c.label" :value="c.value">
              <div style="display: flex; align-items: center; gap: 8px">
                <img :src="c.value" style="width: 48px; height: 30px; object-fit: cover; border-radius: 3px" />
                {{ c.label }}
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="地点">
          <el-input v-model="form.location" />
        </el-form-item>
        <el-form-item label="时间" required>
          <el-date-picker v-model="range" type="datetimerange" range-separator="至"
            start-placeholder="开始时间" end-placeholder="结束时间" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="名额">
          <el-input-number v-model="form.quota" :min="0" :max="9999" />
          <span class="tip">0 表示不限名额</span>
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '../utils/request'

const rows = ref([])
const total = ref(0)
const page = ref(1)
const size = 10
const keyword = ref('')
const loading = ref(false)
const dialog = ref(false)
const saving = ref(false)
const range = ref([])
const form = reactive({ id: null, title: '', cover: '', location: '', description: '', quota: 0 })

const covers = [
  { label: '技术分享（AIGC）', value: '/assets/banner-tech.png' },
  { label: '音乐演出（AIGC）', value: '/assets/banner-music.png' },
  { label: '志愿公益（AIGC）', value: '/assets/banner-volunteer.png' }
]

async function load(p) {
  if (p) page.value = p
  loading.value = true
  try {
    const { data } = await request.get('/activities', {
      params: { keyword: keyword.value, page: page.value, size }
    })
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function openEdit(row) {
  if (row) {
    Object.assign(form, { id: row.id, title: row.title, cover: row.cover, location: row.location, description: row.description, quota: row.quota })
    range.value = [row.start_time, row.end_time]
  } else {
    Object.assign(form, { id: null, title: '', cover: '', location: '', description: '', quota: 0 })
    range.value = []
  }
  dialog.value = true
}

async function save() {
  if (!form.title || !range.value?.length) return ElMessage.warning('标题与时间为必填项')
  saving.value = true
  try {
    const payload = { ...form, start_time: range.value[0], end_time: range.value[1] }
    if (form.id) await request.put(`/activities/${form.id}`, payload)
    else await request.post('/activities', payload)
    ElMessage.success('保存成功')
    dialog.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row) {
  await request.delete(`/activities/${row.id}`)
  ElMessage.success('删除成功')
  load()
}

onMounted(() => load())
</script>

<style scoped>
.bar { display: flex; gap: 8px; margin-bottom: 12px; }
.tip { margin-left: 10px; color: #909399; font-size: 12px; }
</style>
