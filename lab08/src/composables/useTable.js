import { ref } from 'vue'

/**
 * 列表页通用逻辑：查询、分页、loading。
 * 由任务5重构抽出，供多个页面复用分页逻辑。
 *
 * @param {(query: Object) => Promise<{records: Array, total: number}>} fetchFn 数据获取函数
 * @param {Object} defaultQuery 默认查询条件
 */
export function useTable(fetchFn, defaultQuery = {}) {
  const query = ref({ pageNum: 1, pageSize: 10, ...defaultQuery })
  const records = ref([])
  const total = ref(0)
  const loading = ref(false)

  async function loadData() {
    loading.value = true
    try {
      const data = await fetchFn(query.value)
      records.value = data.records
      total.value = data.total
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    query.value.pageNum = 1
    loadData()
  }

  function handleReset(defaults = {}) {
    query.value = { pageNum: 1, pageSize: 10, ...defaultQuery, ...defaults }
    loadData()
  }

  function handlePageChange(pageNum) {
    query.value.pageNum = pageNum
    loadData()
  }

  function handleSizeChange(pageSize) {
    query.value.pageSize = pageSize
    query.value.pageNum = 1
    loadData()
  }

  return {
    query,
    records,
    total,
    loading,
    loadData,
    handleSearch,
    handleReset,
    handlePageChange,
    handleSizeChange,
  }
}
