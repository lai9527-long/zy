import { createApp } from 'vue'
import lazyPlugin from './directives/lazy'
import App from './App.vue'

const app = createApp(App)
// 全局注册 v-lazy：页面里所有 <img v-lazy data-src="..."> 都能直接用
app.use(lazyPlugin)
app.mount('#app')
