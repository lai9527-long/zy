<template>
  <div class="book-list">
    <el-card shadow="never" class="list-card">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input
          v-model="query.keyword"
          placeholder="输入书名或作者"
          clearable
          class="search-input"
          @keyup.enter="handleSearch"
        />
        <el-select
          v-model="query.categoryId"
          placeholder="全部分类"
          clearable
          class="search-select"
        >
          <el-option
            v-for="cate in categories"
            :key="cate.id"
            :label="cate.name"
            :value="cate.id"
          />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <el-button
          type="primary"
          plain
          class="add-btn"
          :icon="Plus"
          @click="formDialog.open()"
        >
          新增图书
        </el-button>
      </div>

      <!-- 列表 -->
      <el-table :data="records" v-loading="loading" border stripe>
        <el-table-column label="封面" width="90" align="center">
          <template #default="{ row }">
            <el-image
              v-if="row.cover"
              :src="row.cover"
              :preview-src-list="[row.cover]"
              preview-teleported
              fit="cover"
              class="cover-img"
            />
            <div v-else class="cover-placeholder">
              <el-icon><Picture /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="书名" min-width="180" show-overflow-tooltip />
        <el-table-column prop="author" label="作者" width="140" show-overflow-tooltip />
        <el-table-column label="价格" width="100" align="right">
          <template #default="{ row }">￥{{ Number(row.price).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="库存" width="90" align="center">
          <template #default="{ row }">
            <el-tag v-if="Number(row.stock) === 0" type="danger">缺货</el-tag>
            <span v-else>{{ row.stock }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="110" align="center" />
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :page-sizes="[5, 10, 20]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <BookForm
      v-model:visible="formDialog.visible.value"
      :form-data="formDialog.formData.value"
      :categories="categories"
      @submit="formDialog.handleSave"
    />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { getBooks, addBook, updateBook, deleteBook } from '@/api/books'
import { getCategories } from '@/api/categories'
import { useTable } from '@/composables/useTable'
import { useFormDialog } from '@/composables/useFormDialog'
import BookForm from './BookForm.vue'

const {
  query,
  records,
  total,
  loading,
  loadData,
  handleSearch,
  handleReset,
  handlePageChange,
  handleSizeChange,
} = useTable((q) => getBooks(q), { keyword: '', categoryId: null })

const categories = ref([])
const formDialog = useFormDialog({
  submit: (data) => (data.id ? updateBook(data.id, data) : addBook(data)),
  onSuccess: loadData,
})

async function loadCategories() {
  categories.value = await getCategories()
}

function handleEdit(row) {
  formDialog.open(row)
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除《${row.title}》吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消',
  })
  await deleteBook(row.id)
  ElMessage.success('删除成功')
  await loadData()
}

onMounted(() => {
  loadCategories()
  loadData()
})
</script>

<script>
export default { name: 'BookList' }
</script>

<style scoped>
.list-card {
  border-radius: 4px;
}
.search-bar {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}
.search-input {
  width: 220px;
}
.search-select {
  width: 160px;
}
.add-btn {
  margin-left: auto;
}
.cover-img {
  width: 56px;
  height: 72px;
  display: block;
  margin: 0 auto;
  border-radius: 2px;
}
.cover-placeholder {
  width: 56px;
  height: 72px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-page);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: 2px;
}
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--spacing-md);
}
</style>
