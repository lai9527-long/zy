# 校园服务平台（综合大作业）

AIGC 驱动的跨平台交互应用：失物招领 + 活动报名 + 课表查询。

| 目录 | 说明 | 技术栈 |
| --- | --- | --- |
| `final-server/` | 后端 API | Express + SQLite(better-sqlite3) + JWT |
| `final-admin/` | PC 管理端 | Vue 3 + Element Plus + Pinia + ECharts (Vite) |
| `final-app/` | 移动端（H5） | uni-app（HBuilderX 运行） |
| `docs/` | 需求与设计说明书、接口自测报告、测试报告、AI 使用声明、素材清单与 prompts、录屏脚本 | — |

## 快速启动

```bash
# 1. 后端（端口 3000）
cd final-server
npm install
npm run seed    # 初始化数据库与演示数据（仅需一次）
npm start

# 2. PC 管理端（端口 5173，已配置 /api 代理）
cd final-admin
npm install
npm run dev

# 3. 移动端：用 HBuilderX 打开 final-app → 运行 → 运行到浏览器（H5）
```

## 演示账号

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| admin | admin123 | 管理员（PC 管理端） |
| test | 123456 | 学生（移动端） |

## 主要设计点

- 统一响应 `{ code, msg, data }`；JWT 鉴权，学生/管理员两级权限
- 活动报名幂等：`UNIQUE(activity_id, user_id)` + 事务内先查后写，重试/双击不重复计数
- 课表冲突检测、分页参数纠偏、上传白名单、bcrypt 密码哈希、全量参数化 SQL
- 6 件 AIGC 视觉素材（Logo/banner×3/头像/空状态），prompt 记录见 `docs/05`

## 仓库历史说明

本仓库同时包含本人网页前端技术课程的实验 6-11（lab06-lab11）与综合大作业（final-*）。
