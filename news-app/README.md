# news-app —— 实验十：借助 AIGC 开发 uni-app 跨平台资讯应用

Vue 3 + uni-app 默认模板结构，数据为本地 mock，可直接用 HBuilderX 运行。

## 一、怎么运行

1. HBuilderX：文件 → 打开目录 → 选择本文件夹（`news-app`）
2. 运行 → 运行到浏览器 → Chrome（Web 端）
3. 运行 → 运行到小程序模拟器 → 微信开发者工具（需先在开发者工具「设置 → 安全」打开服务端口；`manifest.json` 里已填测试号 appid `touristappid`）
4. 运行 → 运行到手机或模拟器（App 端）

## 二、项目结构

| 路径 | 说明 |
|---|---|
| `pages/index/index.vue` | 首页：搜索框、swiper 轮播、分类宫格、推荐资讯列表 |
| `pages/list/list.vue` | 列表页：分类切换、下拉刷新、上拉加载更多 |
| `pages/detail/detail.vue` | 详情页：正文 + AI 配音播放器（createInnerAudioContext） |
| `pages/mine/mine.vue` | 「我的」tabBar 页 |
| `components/NewsCard.vue` | 资讯卡片组件（封面带「AI 生成」标识） |
| `components/CategoryGrid.vue` | 分类宫格组件（点击跳列表页并传分类 id） |
| `common/mock.js` | 本地模拟数据（4 分类 / 8 篇资讯） |
| `common/config.js` | 条件编译示例（H5 / MP-WEIXIN / APP-PLUS 三端 baseUrl） |
| `static/images/cover1-4.png` | AIGC 生成封面图（4 张） |
| `static/audio/news-voice.wav` | 配音音频（30 秒占位音轨） |

## 三、对应实验任务

- **任务1 页面与组件**：全部使用 view/text/image/swiper/scroll-view 等内置组件，无 div/span/img，样式全 rpx + scoped
- **任务2 路由与传参**：列表→详情 URL 传参（id + encodeURIComponent 标题）；五种跳转 API 场景见实验文档表格
- **任务3 素材集成**：4 张 AIGC 封面 + 配音播放器（播放/暂停、进度显示、slider seek、onEnded 重置、onUnload destroy）；图片与音频旁均有「AI 生成」标识
- **任务4 多端运行**：三个端直接运行即可，运行现象填入实验文档表格
- **任务5 兼容处理**：`common/config.js` 与 `App.vue` 内含条件编译示例

## 四、需要你自己做的两件事

1. **配音**：`static/audio/news-voice.wav` 是占位音轨，按实验要求用实验九的 AI 配音方法重新生成一段，替换后如改为 mp3，记得同步修改 `pages/detail/detail.vue` 里的 `audioContext.src`
2. **运行记录**：三端各跑一遍，把实际现象补充进实验文档的检查结果表，比模板答案更像你自己做的

## 五、提示词记录（写进实验报告用）

- 页面规划提示词：见实验文档任务1步骤1（已按要求声明 uni-app + Vue3 + 内置组件 + rpx）
- 播放器提示词：见实验文档任务3步骤3
