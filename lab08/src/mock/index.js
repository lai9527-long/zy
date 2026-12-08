/**
 * 本地 mock 适配器：模拟实验文档给出的后端接口。
 * 后端可用时，将 main.js 或环境变量切换为真实 axios adapter 即可，
 * api 层代码无需任何改动。
 */

const CATEGORIES = [
  { id: 1, name: '计算机' },
  { id: 2, name: '文学' },
  { id: 3, name: '经济管理' },
  { id: 4, name: '科幻' },
  { id: 5, name: '历史' },
]

let nextId = 21
const books = [
  { id: 1, title: '深入浅出Vue.js', author: '刘博文', price: 79.0, stock: 12, categoryId: 1, cover: '' },
  { id: 2, title: 'JavaScript高级程序设计（第4版）', author: 'Matt Frisbie', price: 129.0, stock: 5, categoryId: 1, cover: '' },
  { id: 3, title: '三体', author: '刘慈欣', price: 23.0, stock: 0, categoryId: 4, cover: '' },
  { id: 4, title: '活着', author: '余华', price: 28.0, stock: 18, categoryId: 2, cover: '' },
  { id: 5, title: '经济学原理', author: '曼昆', price: 98.0, stock: 7, categoryId: 3, cover: '' },
  { id: 6, title: '人类简史', author: '尤瓦尔·赫拉利', price: 68.0, stock: 3, categoryId: 5, cover: '' },
  { id: 7, title: '平凡的世界', author: '路遥', price: 108.0, stock: 0, categoryId: 2, cover: '' },
  { id: 8, title: '算法导论', author: 'Thomas H. Cormen', price: 128.0, stock: 4, categoryId: 1, cover: '' },
  { id: 9, title: '小王子', author: '圣埃克苏佩里', price: 20.0, stock: 25, categoryId: 2, cover: '' },
  { id: 10, title: '数据库系统概论', author: '王珊', price: 49.5, stock: 9, categoryId: 1, cover: '' },
  { id: 11, title: '黑暗森林', author: '刘慈欣', price: 32.0, stock: 6, categoryId: 4, cover: '' },
  { id: 12, title: '国富论', author: '亚当·斯密', price: 76.0, stock: 2, categoryId: 3, cover: '' },
  { id: 13, title: '明朝那些事儿', author: '当年明月', price: 55.0, stock: 11, categoryId: 5, cover: '' },
  { id: 14, title: '球状闪电', author: '刘慈欣', price: 25.0, stock: 0, categoryId: 4, cover: '' },
  { id: 15, title: '代码整洁之道', author: 'Robert C. Martin', price: 59.0, stock: 8, categoryId: 1, cover: '' },
  { id: 16, title: '百年孤独', author: '马尔克斯', price: 39.5, stock: 10, categoryId: 2, cover: '' },
  { id: 17, title: '薛兆丰经济学讲义', author: '薛兆丰', price: 65.0, stock: 5, categoryId: 3, cover: '' },
  { id: 18, title: '万历十五年', author: '黄仁宇', price: 45.0, stock: 6, categoryId: 5, cover: '' },
  { id: 19, title: '沙丘', author: '弗兰克·赫伯特', price: 89.0, stock: 3, categoryId: 4, cover: '' },
  { id: 20, title: '计算机网络：自顶向下方法', author: 'James F. Kurose', price: 89.0, stock: 14, categoryId: 1, cover: '' },
]

const CATEGORY_NAME = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]))

function paginate(list, pageNum = 1, pageSize = 10) {
  const total = list.length
  const records = list.slice((pageNum - 1) * pageSize, pageNum * pageSize)
  return { records, total }
}

export function createMockAdapter() {
  return function mockAdapter(config) {
    const { method = 'get', url = '', params = {}, data, baseURL = '' } = config
    const body = data ? JSON.parse(data) : {}

    // 归一化路径：去掉 baseURL 前缀与查询串，只留资源路径（如 /books、/categories）
    const path = String(url)
      .replace(baseURL, '')
      .split('?')[0]

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const respond = (status, payload) =>
          resolve({
            status,
            statusText: 'OK',
            headers: {},
            config,
            data: payload,
          })

        if (path === '/categories' && method === 'get') {
          return respond(200, { code: 200, message: 'ok', data: CATEGORIES })
        }

        if (path === '/books') {
          if (method === 'get') {
            const keyword = (params.keyword || '').trim()
            const categoryId = params.categoryId ? Number(params.categoryId) : null
            let list = books
            if (keyword) list = list.filter((b) => b.title.includes(keyword) || b.author.includes(keyword))
            if (categoryId) list = list.filter((b) => b.categoryId === categoryId)
            const { records, total } = paginate(list, params.pageNum, params.pageSize)
            return respond(200, {
              code: 200,
              message: 'ok',
              data: {
                records: records.map((b) => ({ ...b, categoryName: CATEGORY_NAME[b.categoryId] || '' })),
                total,
              },
            })
          }
          if (method === 'post') {
            const book = { id: nextId++, ...body }
            books.unshift(book)
            return respond(200, { code: 200, message: 'ok', data: book })
          }
        }

        const bookMatch = path.match(/^\/books\/(\d+)$/)
        if (bookMatch) {
          const id = Number(bookMatch[1])
          const index = books.findIndex((b) => b.id === id)
          if (index === -1) return respond(404, { code: 404, message: '图书不存在', data: null })
          if (method === 'put') {
            books[index] = { ...books[index], ...body }
            return respond(200, { code: 200, message: 'ok', data: books[index] })
          }
          if (method === 'delete') {
            books.splice(index, 1)
            return respond(200, { code: 200, message: 'ok', data: null })
          }
        }

        return reject(new Error(`Mock 未实现的请求: ${method.toUpperCase()} ${path}`))
      }, 120)
    })
  }
}
