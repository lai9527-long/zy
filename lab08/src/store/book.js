import { defineStore } from 'pinia'

/**
 * 图书模块状态：缓存列表数据与查询条件，刷新后保留分页状态。
 */
export const useBookStore = defineStore(
  'book',
  {
    state: () => ({
      records: [],
      total: 0,
      query: {
        keyword: '',
        categoryId: null,
        pageNum: 1,
        pageSize: 10,
      },
      loading: false,
    }),
    actions: {
      /** 拉取图书列表（带查询条件与分页） */
      async fetchBooks() {
        this.loading = true
        try {
          const data = await this._fetch()
          this.records = data.records
          this.total = data.total
        } finally {
          this.loading = false
        }
      },
      _fetch() {
        // 动态引入避免 store 与 api 循环依赖
        return import('@/api/books').then((m) => m.getBooks(this.query))
      },
      /** 重置查询条件回到第一页 */
      resetQuery() {
        this.query.keyword = ''
        this.query.categoryId = null
        this.query.pageNum = 1
      },
    },
    persist: {
      pick: ['query'],
    },
  },
)
