import { createRouter, createWebHistory } from 'vue-router'

/**
 * 路由配置。
 * 侧边栏菜单采用「自定义菜单数组」方案：菜单文案与图标可以和路由解耦
 * （如隐藏某些路由、改显示名），比直接遍历 routes 更可控，见 Sidebar.vue。
 */
const routes = [
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Dashboard.vue'),
        meta: { title: '首页概览', icon: 'Odometer' },
      },
      {
        path: 'book/list',
        name: 'BookList',
        component: () => import('@/views/book/BookList.vue'),
        meta: { title: '图书列表', icon: 'Reading' },
      },
      {
        path: 'book/category',
        name: 'CategoryList',
        component: () => import('@/views/book/CategoryList.vue'),
        meta: { title: '分类管理', icon: 'FolderOpened' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.afterEach((to) => {
  document.title = to.meta?.title ? `${to.meta.title} - 图书管理系统` : '图书管理系统'
})

export default router
