# lab07 · 实验七 面向代码生成的提示词工程实践

Vue 3.4 + Vite 5 + Element Plus 2.7.8。全项目使用 `<script setup>` + JavaScript，请求统一走 `src/utils/request.js`，项目规则见 `.lingma/rules`。

## 运行

```bash
npm install
npm run dev        # 本地预览，默认 http://localhost:5173
npm run test       # vitest 单元测试（22 例）
npm run build      # 生产构建
```

实验环境没有后端，`src/mock/index.js` 在 axios adapter 层拦截请求，返回与真实接口同构的 `{ code, message, data, total }`。设 `VITE_USE_MOCK=false` 可关闭 Mock、直连真实后端。

## 目录与任务的对应关系

| 实验任务 | 产物 |
| --- | --- |
| 任务 0 · 项目规则 | `.lingma/rules` |
| 任务 1 · 粗糙 vs 结构化 | `snapshots/GoodsTable.rough.vue`（粗糙版）、`src/views/GoodsTable.vue`（结构化版） |
| 任务 2 · 四步迭代 | `iteration-log.md`（四轮日志）、`snapshots/GoodsDetail.v1.vue`（第 2 轮产物）、`src/views/GoodsDetail.vue`（重构后）、`src/components/ImageSwiper.vue`、`src/utils/spec.js` |
| 任务 3 · 解释/注释/单测 | `src/utils/format.js`、`tests/format.spec.js`、`tests/spec.spec.js`、`tests/debounce.spec.js`、`vite.config.js` 的 `test` 字段 |
| 任务 4 · 缺陷审查 | `snapshots/GoodsSearch.defective.vue`（原始片段）、`src/views/GoodsSearch.vue`（修正后）、`tests/debounce.spec.js`（防抖行为验证） |
| 任务 5 · 版权协议 | 见实验报告 |

## 几个设计取舍

- **轮播索引收口到 `normalize()`**：`prev/next/go` 都走同一个取模函数，`loop=false` 时退化为夹紧。越界不是"某一处没判断"，而是"判断散落在多处"。
- **价格与库存一律 computed 派生**：不手工赋值，就不会漏赋值。这是第 3 轮纠错的根因修复。
- **`isOptionSoldOut` 用存在性判断**：只要存在一条同时包含该选项且有库存的 SKU 就算可选，不复用"选全才命中"的 `matchSku`。
- **Mock 放在 adapter 层**：组件仍然完整走请求封装与拦截器，"可运行"是真的可运行。
