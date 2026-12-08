# 项目约定（供 AI 生成代码时遵循）

## 技术栈
- Vue 3 `<script setup>` 组合式 API + Vite
- Element Plus（全局引入，图标全局注册）+ Pinia（持久化插件）+ Vue Router 4 + Axios

## 命名规范
- 组件：PascalCase（BookList.vue / BookForm.vue），并通过 `name` 选项显式命名
- composables：`useXxx.js`；api 文件：资源名复数（books.js）
- 事件名：`submit` / `update:visible` 等小写 kebab 风格；查询/重置回调 `handleXxx`

## 接口层约定
- 所有请求一律从 `@/utils/request` 导入统一 axios 实例，禁止自行 `axios.create()`
- api 函数以 `getXxx / addXxx / updateXxx / deleteXxx` 命名，带 JSDoc，路径以 `/books`、`/categories` 开头
- 分页返回结构：`{ records, total }`；响应统一 `{ code, message, data }`，拦截器剥壳

## 样式要求
- 所有颜色/间距使用 `src/styles/variables.css` 的 CSS 变量，禁止硬编码颜色
- 页面组件使用 `scoped` 样式；统一间距 sm=8px / md=16px / lg=24px
- 后台侧边栏固定 210px，折叠 64px，高度 100vh

## 生成策略
- 一次只生成一个文件/页面，字段与交互在提示词中给全，避免风格漂移
- 每生成一个组件立即运行验证，不攒到最后
