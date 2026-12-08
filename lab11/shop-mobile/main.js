import App from './App';
import { createSSRApp } from 'vue';
import request from './utils/request.js';

export function createApp() {
  const app = createSSRApp(App);

  // 任务1步骤3：挂载为全局属性，页面内可通过 this.$request 使用；
  // 也可以在页面中 import 按需引入（本项目页面均用 import 引入）
  app.config.globalProperties.$request = request;

  return { app };
}
