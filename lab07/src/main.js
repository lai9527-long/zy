import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'

// 实验环境无后端：默认挂载本地 Mock，设置 VITE_USE_MOCK=false 可关闭
async function bootstrap() {
  if (import.meta.env.VITE_USE_MOCK !== 'false') {
    const { installMock } = await import('./mock/index.js')
    installMock()
  }

  const app = createApp(App)
  app.use(createPinia())
  app.use(ElementPlus)
  app.mount('#app')
}

bootstrap()
