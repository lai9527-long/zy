<template>
  <div class="category-list">
    <el-card shadow="never">
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="输入分类名搜索"
          clearable
          class="toolbar-input"
        />
        <el-button type="primary" :icon="Plus" @click="dialog.open()">新增分类</el-button>
      </div>
      <el-table :data="filtered" border stripe>
        <el-table-column prop="id" label="ID" width="100" align="center" />
        <el-table-column prop="name" label="分类名称" min-width="200" />
        <el-table-column label="操作" width="120" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="dialog.open(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialog.visible.value"
      :title="dialog.mode.value === 'edit' ? '编辑分类' : '新增分类'"
      width="420px"
    >
      <el-form label-width="80px">
        <el-form-item label="分类名称">
          <el-input v-model="dialog.formData.value.name" placeholder="请输入分类名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog.close()">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getCategories } from '@/api/categories'
import { useFormDialog } from '@/composables/useFormDialog'

const categories = ref([])
const keyword = ref('')

const filtered = computed(() =>
  categories.value.filter((c) => c.name.includes(keyword.value.trim())),
)

const dialog = useFormDialog({
  submit: async (data) => {
    // 分类接口实验未要求持久化，此处做前端演示保存
    const target = categories.value.find((c) => c.id === data.id)
    if (target) target.name = data.name
    ElMessage.success('保存成功')
  },
})

async function load() {
  categories.value = await getCategories()
}

function handleSave() {
  dialog.handleSave({ ...dialog.formData.value })
}

onMounted(load)
</script>

<script>
export default { name: 'CategoryList' }
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-md);
}
.toolbar-input {
  width: 220px;
}
</style>
