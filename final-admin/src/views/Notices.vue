<template>
  <el-card shadow="never">
    <div class="bar">
      <el-button type="primary" icon="Plus" @click="openEdit()">发布公告</el-button>
    </div>
    <el-table :data="rows" v-loading="loading" stripe>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="publisher" label="发布人" width="110" />
      <el-table-column prop="created_at" label="发布时间" width="170" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" link @click="openEdit(row)">编辑</el-button>
          <el-popconfirm title="确认删除该公告？" @confirm="remove(row)">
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

    <el-dialog v-model="dialog" :title="form.id ? '编辑公告' : '发布公告'" width="560px">
      <el-form :model="form" label-width="70px">
        <el-form-item label="标题" required>
          <el-input v-model="form.title" maxlength="100" />
        </el-form-item>
        <el-form-item label="内容">
          <el-input v-model="form.content" type="textarea" :rows="6" />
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
const loading = ref(false)
const dialog = ref(false)
const saving = ref(false)
const form = reactive({ id: null, title: '', content: '' })

async function load(p) {
  if (p) page.value = p
  loading.value = true
  try {
    const { data } = await request.get('/notices', { params: { page: page.value, size } })
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function openEdit(row) {
  Object.assign(form, row ? { id: row.id, title: row.title, content: row.content } : { id: null, title: '', content: '' })
  dialog.value = true
}

async function save() {
  if (!form.title) return ElMessage.warning('标题不能为空')
  saving.value = true
  try {
    if (form.id) await request.put(`/notices/${form.id}`, form)
    else await request.post('/notices', form)
    ElMessage.success('保存成功')
    dialog.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row) {
  await request.delete(`/notices/${row.id}`)
  ElMessage.success('删除成功')
  load()
}

onMounted(() => load())
</script>

<style scoped>
.bar { margin-bottom: 12px; }
</style>
