<template>
  <div class="login">
    <h2>登录</h2>
    <div>
      <input v-model="form.account" placeholder="账号：student / teacher / root" />
    </div>
    <div>
      <input v-model="form.password" type="password" placeholder="密码 123456" />
    </div>
    <button @click="handleLogin">登录</button>
    <p v-if="msg" style="color:red">{{ msg }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from './store/user'

const router = useRouter()
const userStore = useUserStore()
const form = ref({ account: '', password: '' })
const msg = ref('')

const handleLogin = async () => {
  // 调用 Pinia 里的登录方法
  const res = await userStore.login(form.value)
  if (res.success) {
    msg.value = ''
    // 登录成功，跳转到首页
    router.push('/home')
  } else {
    msg.value = res.message
  }
}
</script>
