<template>
  <section class="goods-table">
    <div class="goods-table__toolbar">
      <el-input
        v-model="keyword"
        class="goods-table__search"
        placeholder="搜索商品名称 / ID"
        clearable
        @input="onKeywordInput"
        @clear="onKeywordInput"
      />
      <el-select
        v-model="category"
        class="goods-table__select"
        placeholder="全部分类"
        clearable
        @change="onFilterChange"
      >
        <el-option v-for="item in CATEGORIES" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <el-table
      v-loading="loading"
      :data="list"
      :row-class-name="rowClassName"
      border
      stripe
      class="goods-table__table"
    >
      <el-table-column prop="id" label="商品ID" width="100" />
      <el-table-column prop="name" label="名称" min-width="200" show-overflow-tooltip />
      <el-table-column label="价格" width="140" align="right">
        <template #default="{ row }">¥ {{ formatPrice(row.price) }}</template>
      </el-table-column>
      <el-table-column label="库存" width="110" align="center">
        <template #default="{ row }">
          <span v-if="row.stock === 0" class="goods-table__soldout">已售罄</span>
          <span v-else>{{ row.stock }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" align="center">
        <template #default="{ row }">
          <el-button link type="primary" @click="onEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="onDelete(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="没有符合条件的商品" :image-size="80" />
      </template>
    </el-table>

    <div class="goods-table__pager">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[5, 10, 20]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="onSizeChange"
        @current-change="reload"
      />
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deleteGoods, fetchGoodsList } from '../api/goods'
import { formatPrice } from '../utils/format'
import { debounce } from '../utils/debounce'

/** 分类字典，正式项目应由字典接口下发，这里先内置 */
const CATEGORIES = [
  { label: '数码', value: 1 },
  { label: '家居', value: 2 },
  { label: '食品', value: 3 }
]

/** 搜索关键字（输入即变，实际请求由防抖控制） */
const keyword = ref('')
/** 当前分类，空值表示全部 */
const category = ref('')
/** 当前页码 */
const page = ref(1)
/** 每页条数，默认 10 */
const pageSize = ref(10)
/** 总条数 */
const total = ref(0)
/** 列表数据 */
const list = ref([])
/** 加载态，防止用户以为页面卡死 */
const loading = ref(false)

/**
 * 拉取列表。
 * 动机：搜索、筛选、翻页、改页长四个入口都要重新取数，统一收敛到一个函数。
 * @returns {Promise<void>}
 */
async function reload() {
  loading.value = true
  try {
    const res = await fetchGoodsList({
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value.trim(),
      category: category.value
    })
    list.value = res.data || []
    total.value = res.total || 0
  } catch (error) {
    // 失败时给出明确提示，同时清空列表避免展示上一次的数据造成误导
    list.value = []
    total.value = 0
    ElMessage.error(error.message || '商品列表加载失败')
  } finally {
    loading.value = false
  }
}

/**
 * 关键字变化处理，300ms 防抖后再请求。
 * 动机：逐字请求会把后端打满，且先发的慢响应可能覆盖后发的快响应。
 */
const onKeywordInput = debounce(() => {
  page.value = 1
  reload()
}, 300)

/**
 * 分类筛选变化。
 */
function onFilterChange() {
  page.value = 1
  reload()
}

/**
 * 每页条数变化时回到第一页，否则可能落到空页。
 */
function onSizeChange() {
  page.value = 1
  reload()
}

/**
 * 行样式：库存为 0 的行整行标红。
 * @param {{row:object}} param0 Element Plus 传入的行信息
 * @returns {string} 追加的 class 名
 */
function rowClassName({ row }) {
  return row.stock === 0 ? 'goods-table__row--soldout' : ''
}

/**
 * 编辑入口。本实验只做占位，真实项目跳转编辑页。
 * @param {object} row 行数据
 */
function onEdit(row) {
  ElMessage.info(`编辑商品：${row.name}（示例占位）`)
}

/**
 * 删除商品，必须二次确认。
 * @param {object} row 行数据
 * @returns {Promise<void>}
 */
async function onDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除商品「${row.name}」吗？删除后不可恢复。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确定删除',
      cancelButtonText: '取消'
    })
  } catch {
    // 用户取消，属于正常分支，不做提示
    return
  }

  try {
    await deleteGoods(row.id)
    ElMessage.success('已删除')
    // 删掉当前页最后一条时回退一页，避免停在空页
    if (list.value.length === 1 && page.value > 1) page.value -= 1
    reload()
  } catch (error) {
    ElMessage.error(error.message || '删除失败')
  }
}

onMounted(reload)

// 组件卸载时清掉未触发的防抖定时器，避免对已销毁组件写入响应式数据
onBeforeUnmount(() => {
  if (typeof onKeywordInput.cancel === 'function') onKeywordInput.cancel()
})
</script>

<style scoped>
.goods-table__toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.goods-table__search {
  width: 260px;
}
.goods-table__select {
  width: 160px;
}
.goods-table__table {
  width: 100%;
}
.goods-table__soldout {
  color: #f56c6c;
}
.goods-table__pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
/* 售罄行整行标红：用 :deep 穿透，否则 scoped 作用不到 Element Plus 内部行节点 */
.goods-table__table :deep(.goods-table__row--soldout) {
  background-color: #fef0f0;
}
.goods-table__table :deep(.goods-table__row--soldout td) {
  color: #f56c6c;
}
</style>
