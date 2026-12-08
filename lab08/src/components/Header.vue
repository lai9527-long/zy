<template>
  <el-header class="header">
    <div class="header-left">
      <el-icon class="collapse-btn" :size="20" @click="toggleCollapse">
        <Expand v-if="collapse" />
        <Fold v-else />
      </el-icon>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item
          v-for="item in breadcrumbs"
          :key="item.path"
          :to="item.path"
        >
          {{ item.title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="header-right">
      <el-dropdown @command="handleCommand">
        <span class="user-info">
          <el-avatar :size="32" icon="UserFilled" />
          <span class="user-name">admin</span>
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">个人中心</el-dropdown-item>
            <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </el-header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const props = defineProps({
  collapse: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['update:collapse'])

const route = useRoute()
const router = useRouter()

// 面包屑根据 matched 生成
const breadcrumbs = computed(() =>
  route.matched
    .filter((item) => item.meta?.title)
    .map((item) => ({ path: item.path, title: item.meta.title })),
)

function toggleCollapse() {
  emit('update:collapse', !props.collapse)
}

function handleCommand(command) {
  if (command === 'profile') {
    ElMessage.info('个人中心（演示）')
  } else if (command === 'logout') {
    ElMessage.success('已退出登录（演示）')
    router.push('/dashboard')
  }
}
</script>

<style scoped>
.header {
  height: 60px;
  background-color: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-md);
}
.header-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}
.collapse-btn {
  cursor: pointer;
  color: var(--text-regular);
}
.user-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
}
.user-name {
  color: var(--text-primary);
}
</style>
