import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// test 字段供 Vitest 读取：单元测试跑在 jsdom 环境（组件测试需要 DOM）
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    open: false
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.spec.js'],
    globals: true
  }
})
