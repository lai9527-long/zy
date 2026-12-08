<template>
  <section class="search">
    <el-input v-model="keyword" placeholder="输入商品名称搜索" clearable @input="onInput" />

    <div v-loading="loading" class="search__list">
      <p v-if="errorMsg" class="search__error">{{ errorMsg }}</p>

      <ul v-else-if="list.length" class="search__items">
        <li v-for="item in list" :key="item.id" class="search__item">
          <span class="search__name">{{ item.name }}</span>
          <!-- 描述是后端富文本字段，这里只做纯文本插值；确需富文本时走白名单过滤，不用 v-html -->
          <span class="search__desc">{{ item.description }}</span>
        </li>
      </ul>

      <el-empty v-else-if="!loading" description="没有找到相关商品" :image-size="80" />
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { get } from '../utils/request'
import { debounce } from '../utils/debounce'

/** 搜索关键字 */
const keyword = ref('')
/** 搜索结果 */
const list = ref([])
/** 加载态：原版无此状态，用户点了没反应会以为页面坏了 */
const loading = ref(false)
/** 错误提示：原版无 catch，接口挂了就是一片空白 */
const errorMsg = ref('')

/**
 * 按当前关键字请求列表。
 * @returns {Promise<void>}
 */
async function fetchList() {
  loading.value = true
  errorMsg.value = ''
  try {
    // 入参交给 axios 编码，不再手工拼 `?keyword=` + value
    const res = await get('/goods', { keyword: keyword.value, page: 1, pageSize: 20 })
    // 响应体约定为 { code, message, data, total }，列表取 data 而不是整个响应
    list.value = res.data || []
  } catch (error) {
    list.value = []
    errorMsg.value = error.message || '搜索失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

/**
 * 输入处理：300ms 防抖，替代原版每 300ms 轮询一次的 setInterval。
 */
const debouncedFetch = debounce(fetchList, 300)

function onInput() {
  debouncedFetch()
}

// 卸载时清掉未触发的定时器，防止内存泄漏与"对已销毁组件写值"的告警
onBeforeUnmount(() => {
  debouncedFetch.cancel()
})
</script>

<style scoped>
.search__list {
  margin-top: 16px;
  min-height: 120px;
}
.search__items {
  margin: 0;
  padding: 0;
  list-style: none;
}
.search__item {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 4px;
  border-bottom: 1px solid #f2f6fc;
}
.search__name {
  color: #303133;
  font-size: 14px;
}
.search__desc {
  color: #909399;
  font-size: 12px;
}
.search__error {
  padding: 12px;
  border-radius: 4px;
  background: #fef0f0;
  color: #f56c6c;
  font-size: 13px;
}
</style>
