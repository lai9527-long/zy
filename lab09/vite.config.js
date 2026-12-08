import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// test 字段供 Vitest 读取：懒加载依赖 IntersectionObserver，组件测试需要 DOM 环境
export default defineConfig({
  plugins: [vue()],
  server: { port: 5174, open: false },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.spec.js'],
    globals: true
  }
})
