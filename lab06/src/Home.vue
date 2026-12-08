<template>
  <div>
    <h2>Home 首页</h2>
    <p>✅ 登录状态：{{ userStore.isLogin ? "已登录" : "未登录" }}</p>
    <p>👤 当前用户：{{ userStore.displayName }}</p>
    <p>🎭 用户角色：{{ userStore.userInfo?.role }}</p>
    <p>📱 脱敏手机号：{{ maskPhone(userStore.userInfo?.phone) }}</p>
    <p>🔑 token：{{ userStore.token }}</p>
    <button @click="handleLogout">退出登录</button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from './store/user'
import { maskPhone } from './utils/mask'

const router = useRouter()
const userStore = useUserStore()

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>
