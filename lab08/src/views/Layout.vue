<template>
  <el-container class="layout">
    <Sidebar :menus="menus" v-model:collapse="isCollapse" />
    <el-container class="layout-right">
      <Header v-model:collapse="isCollapse" />
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref } from 'vue'
import Sidebar from '@/components/Sidebar.vue'
import Header from '@/components/Header.vue'

// 菜单数组：文案与图标可和路由 meta 解耦，顺序即显示顺序
const menus = ref([
  { path: '/dashboard', title: '首页概览', icon: 'Odometer' },
  { path: '/book/list', title: '图书列表', icon: 'Reading' },
  { path: '/book/category', title: '分类管理', icon: 'FolderOpened' },
])

const isCollapse = ref(false)
</script>

<style scoped>
.layout {
  height: 100vh;
}
.layout-right {
  flex-direction: column;
  min-width: 0;
}
.layout-main {
  background-color: var(--bg-page);
  overflow: auto;
}
</style>
