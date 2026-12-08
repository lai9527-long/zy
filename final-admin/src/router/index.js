import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/login', component: () => import('../views/Login.vue') },
  {
    path: '/',
    component: () => import('../layout/Index.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '数据看板' } },
      { path: 'lost-found', component: () => import('../views/LostFound.vue'), meta: { title: '失物招领管理' } },
      { path: 'activities', component: () => import('../views/Activities.vue'), meta: { title: '活动管理' } },
      { path: 'notices', component: () => import('../views/Notices.vue'), meta: { title: '公告管理' } },
      { path: 'users', component: () => import('../views/Users.vue'), meta: { title: '用户管理' } }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  if (!token && to.path !== '/login') return '/login'
  if (token && to.path === '/login') return '/'
  document.title = (to.meta.title ? to.meta.title + ' · ' : '') + '校园服务平台管理端'
})

export default router
