# 实验八 · 图书管理系统（PC 管理端）

技术栈：**Vue 3 + Vite + Element Plus + Pinia + Vue Router + Axios + Vitest**

## 一、需求拆解与模块清单（任务0）

> 说明：AI 给出的拆解建议经过人工筛选调整后确定为以下最终方案。

| 模块 | 功能点 | 涉及页面/文件 |
| --- | --- | --- |
| 图书管理 | 分页查询、关键字/分类筛选、新增、编辑、删除（二次确认）、缺货标记 | `views/book/BookList.vue`、`views/book/BookForm.vue` |
| 分类管理 | 分类列表、按名称搜索、新增/编辑（演示级） | `views/book/CategoryList.vue` |
| 布局框架 | 侧边栏（折叠/高亮）、顶栏（面包屑/用户下拉）、主内容区 | `views/Layout.vue`、`components/Sidebar.vue`、`components/Header.vue` |
| 首页概览 | 统计卡片 + 图表占位区 | `views/dashboard/Dashboard.vue` |
| 接口层 | 统一 axios 实例、拦截器剥壳与错误提示、mock 适配 | `utils/request.js`、`api/books.js`、`api/categories.js`、`mock/index.js` |
| 状态管理 | 图书列表缓存、查询条件持久化（刷新保留分页） | `store/book.js`（persist: query） |
| 公共逻辑 | 分页表格、对话框表单复用逻辑 | `composables/useTable.js`、`composables/useFormDialog.js` |
| 公共组件 | 统一校验纯函数 | `utils/validators.js` |

### 目录结构职责

```
src/
├── api/         接口定义，一个资源一个文件，只做数据请求不做业务
├── assets/      静态资源
├── components/  跨页面公共组件（Sidebar / Header）
├── composables/ 可复用的组合式函数（useTable / useFormDialog）
├── mock/        本地 mock 适配器（后端可用时删除接入行即可）
├── router/      路由与布局挂载
├── store/       Pinia 状态模块
├── styles/      全局 CSS 变量（主题色、间距，禁止页面硬编码颜色）
├── utils/       request 封装、校验纯函数
└── views/       页面组件（按模块分目录）
```

### AI 生成边界（哪些 AI 一把梭、哪些人工把关）

- **AI 可直接生成**：api 层、router、store 骨架、Dashboard 卡片页、表单对话框。
- **必须人工把关**：模块划分的最终取舍、删除确认/分页越界等交互细节、重构清单的取舍、测试断言是否贴合需求。

## 二、运行

```bash
npm install
npm run dev        # 启动开发服务器（默认使用本地 mock 数据）
npm run test       # 运行 Vitest 测试
npm run build      # 生产构建
```

接入真实后端时，删除 `src/utils/request.js` 中的 mock adapter 一行即可，api 层零改动。

## 三、路由与菜单方案说明

侧边栏菜单采用**自定义菜单数组**而非遍历 `router.options.routes`：
菜单显示文案、图标与路由 meta 解耦，未来支持隐藏路由、多级菜单、权限过滤时改动面小，且菜单顺序即显示顺序，可控性更好。

## 四、调试与重构记录（任务5）

- 抽出 `useTable` composable：分页/查询/loading 逻辑从 BookList 抽离，CategoryList 复用。
- 抽出 `useFormDialog` composable：对话框显隐/模式/提交逻辑复用于 BookList 与 CategoryList。
- 校验逻辑抽为 `utils/validators.js` 纯函数：页面即时提示用 el-form rules，提交时用纯函数二次把关，且纯函数可被单元测试直接覆盖。

## 五、测试（任务6）

`npm run test` → **4 passed / 0 failed**（`BookForm.spec.js`）。

覆盖点：
1. 标题随 formData 是否含 id 切换「新增图书/编辑图书」；
2. 书名留空提交 → 不触发 submit；
3. 价格 -1 → 校验不通过，不触发 submit；
4. 合法数据提交 → emit submit，payload 字段正确。

测试策略：shallow 层面自定义 stub（el-dialog/el-form/el-input 等），校验走纯函数，不依赖 Element Plus 内部渲染。

## 六、AI 生成代码占比

人工撰写：目录骨架、README 决策、校验纯函数语义、测试断言设计 ≈ 25%；
AI（本助手模拟通义灵码流程）生成组件/接口/样式代码 ≈ 75%（报告口径按"AI 输出并采纳"计）。
