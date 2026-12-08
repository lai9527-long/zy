<template>
  <el-container class="layout">
    <el-aside width="220px">
      <div class="side-brand">
        <img src="/assets/logo.png" alt="logo" />
        <span>校园服务平台</span>
      </div>
      <el-menu :default-active="$route.path" router background-color="#001529" text-color="#a6adb4"
        active-text-color="#fff">
        <el-menu-item index="/dashboard"><el-icon><DataAnalysis /></el-icon>数据看板</el-menu-item>
        <el-menu-item index="/lost-found"><el-icon><Search /></el-icon>失物招领管理</el-menu-item>
        <el-menu-item index="/activities"><el-icon><Calendar /></el-icon>活动管理</el-menu-item>
        <el-menu-item index="/notices"><el-icon><Bell /></el-icon>公告管理</el-menu-item>
        <el-menu-item index="/users"><el-icon><User /></el-icon>用户管理</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span class="title">{{ $route.meta.title }}</span>
        <el-dropdown @command="onCommand">
          <span class="user">
            <el-avatar :size="30" src="/assets/default-avatar.png" />
            {{ store.user?.name }}（管理员）<el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <el-main><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const store = useUserStore()
function onCommand(cmd) {
  if (cmd === 'logout') {
    store.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.layout { height: 100vh; }
.el-aside { background: #001529; }
.side-brand {
  display: flex; align-items: center; gap: 10px;
  padding: 16px; color: #fff; font-weight: 600;
}
.side-brand img { width: 32px; height: 32px; border-radius: 8px; }
.el-menu { border-right: none; }
.header {
  display: flex; align-items: center; justify-content: space-between;
  background: #fff; box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}
.title { font-size: 16px; font-weight: 600; }
.user { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.el-main { background: #f0f2f5; }
</style>
