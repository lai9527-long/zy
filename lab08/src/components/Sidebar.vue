<template>
  <el-aside :width="collapse ? '64px' : '210px'" class="sidebar">
    <div class="sidebar-logo">
      <el-icon :size="22" color="var(--primary-color)"><Reading /></el-icon>
      <span v-show="!collapse" class="sidebar-title">图书管理系统</span>
    </div>
    <el-menu
      class="sidebar-menu"
      :default-active="route.path"
      :collapse="collapse"
      :collapse-transition="false"
      router
      background-color="var(--bg-sidebar)"
      text-color="var(--text-sidebar)"
      active-text-color="var(--primary-color)"
    >
      <el-menu-item v-for="menu in menus" :key="menu.path" :index="menu.path">
        <el-icon><component :is="menu.icon" /></el-icon>
        <template #title>{{ menu.title }}</template>
      </el-menu-item>
    </el-menu>
  </el-aside>
</template>

<script setup>
import { useRoute } from 'vue-router'

defineProps({
  menus: {
    type: Array,
    required: true,
  },
  collapse: {
    type: Boolean,
    default: false,
  },
})

const route = useRoute()
</script>

<style scoped>
.sidebar {
  height: 100vh;
  background-color: var(--bg-sidebar);
  transition: width 0.2s;
  overflow-x: hidden;
}
.sidebar-logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  color: var(--text-sidebar);
}
.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}
.sidebar-menu {
  border-right: none;
  height: calc(100vh - 60px);
}
</style>
