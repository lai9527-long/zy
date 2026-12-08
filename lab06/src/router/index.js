import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '../store/user'
import Login from '../Login.vue'
import Home from '../Home.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/home', component: Home }
]

const router = createRouter({
  // 用 hash 模式，本地运行不会出现路径 404 问题
  history: createWebHashHistory(),
  routes
})

// 路由守卫：token 过期校验
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  // 登录页直接放行
  if (to.path === '/login') {
    next()
    return
  }
  // 检查是否过期/未登录，过期则跳回登录页
  const isExpired = userStore.checkExpired()
  if (isExpired) {
    next('/login')
  } else {
    next()
  }
})

export default router
