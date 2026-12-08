<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <img src="/assets/logo.png" alt="logo" class="logo" />
        <h2>校园服务平台 · 管理端</h2>
        <p>失物招领 / 活动报名 / 课表查询 后台管理</p>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" size="large" @keyup.enter="submit">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="管理员账号" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" prefix-icon="Lock" show-password />
        </el-form-item>
        <el-button type="primary" class="submit" :loading="loading" @click="submit">登 录</el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../store/user'

const router = useRouter()
const store = useUserStore()
const formRef = ref()
const loading = ref(false)
const form = reactive({ username: 'admin', password: '' })
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function submit() {
  await formRef.value.validate()
  loading.value = true
  try {
    await store.login(form.username, form.password)
    if (!store.isAdmin) {
      ElMessage.warning('该账号不是管理员，无法进入管理端')
      store.logout()
      return
    }
    ElMessage.success('登录成功')
    router.push('/')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f3c88 0%, #409eff 100%);
}
.login-card {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
}
.brand { text-align: center; margin-bottom: 28px; }
.logo { width: 72px; height: 72px; border-radius: 16px; }
.brand h2 { margin: 12px 0 6px; font-size: 20px; color: #303133; }
.brand p { margin: 0; font-size: 13px; color: #909399; }
.submit { width: 100%; }
</style>
