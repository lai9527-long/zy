# 迭代日志 · 带购物车结算流程的商品详情页

> 项目：lab07　接口：`GET /api/goods/:id`　技术栈：Vue 3.4 + Vite 5 + Element Plus 2.7.8
> 记录方式：每轮固定三块 —— **提示词原文 / AI 输出要点 / 我的判断**。四轮按「需求澄清 → 生成 → 纠错 → 重构」推进。

---

## 第 1 轮 · 需求澄清

### 提示词

```
我要做一个商品详情页，包含商品图片轮播、规格选择、数量选择、加入购物车、立即购买五个功能。
请先向我提出 5~8 个澄清问题（如数据来源、规格数据结构、库存不足如何处理、是否需要登录），
不要直接给代码。
```

### AI 提出的澄清问题（原文照录）

1. 图片是单图还是多图轮播？图片数据来自接口，还是由父组件通过 props 传入？
2. 规格是单层（只有颜色）还是多层（颜色 × 容量）？不同组合是独立定价与独立库存，还是统一价？
3. 库存为 0 时怎么处理：置灰不可选、允许选中但下单时拦截、还是直接隐藏该选项？
4. 加入购物车与立即购买是否必须登录？未登录时跳转登录页还是就地提示？
5. 数量选择框的上限是当前 SKU 库存吗？是否还有额外的"每单限购 N 件"规则？
6. 加入购物车成功后：Toast 提示后停留当前页、跳转购物车，还是直接展开侧边购物车？
7. 是否需要展示优惠信息（满减、优惠券试算）？
8. 项目里是否已有统一的请求封装？Element Plus 是哪个版本？（决定用 `ElMessage` 还是 `this.$message`）

### 我的回答（逐条对应）

1. 多图轮播，本商品 4 张；数据来自 `GET /api/goods/1001`，组件自己请求，不接收 props 数据（`goodsId` 由路由参数注入）。
2. 两层规格：颜色（曜石黑 / 雾霾蓝）× 套装（标准版 / 充电盒套装）。**每个组合独立价格与独立库存**，走 SKU 表，字段约定 `{ id, specIds: string[], price: number, stock: number }`。
3. 库存为 0 的**组合**置灰不可选，同时在库存文案区提示"该规格组合暂时无货"。注意：单独看某个颜色仍有货时，不能因为别的套装没货就把这个颜色也置灰。
4. 两个按钮都必须登录。未登录用 `ElMessage.warning('请先登录后再操作')`，本实验无登录页，不做跳转。
5. 上限 = 当前 SKU 库存，无额外限购。
6. 停留当前页，`ElMessage.success` 提示。
7. 本期不做优惠。
8. 有 `src/utils/request.js`，响应体 `{ code, message, data, total }`，成功码为 0；Element Plus 2.7.8，用 `ElMessage` / `ElMessageBox` 按需引入。

### 我的判断

8 个问题里有 **4 个直接改变了实现结构**，不是措辞问题：

| 问题 | 如果我不回答，AI 的默认做法 | 造成的返工代价 |
| --- | --- | --- |
| ② 规格是否独立定价 | 大概率写成"基础价 + 单一库存" | SKU 表要重做，规格选择逻辑全部推倒 |
| ③ 库存 0 的粒度 | 大概率按"选项自身库存"判断 | 会出现"这个颜色明明有货却被置灰"的错判 |
| ④ 是否登录 | 大概率不校验 | 结算链路的入口少一道闸 |
| ⑧ 请求封装与版本 | 大概率直接 `import axios`，用 Vue2 的 `this.$message` | 全部接口调用与提示都要改 |

②③ 属于数据结构层，返工成本最高。这就是"先问再生成"最直接的收益——**把返工成本从"重写"降到"多聊两轮"**。

---

## 第 2 轮 · 生成第一版

### 提示词

```
根据你的回答（依次列出你的回答），现在生成 GoodsDetail.vue 的第一版代码，
只实现图片轮播与规格选择两个功能，其余留 TODO 注释。

我的回答：
1. 多图轮播 4 张，数据来自 GET /api/goods/:id，组件自己请求；
2. 两层规格 颜色×套装，每个组合独立价格与库存，SKU 字段 { id, specIds, price, stock }；
3. 库存为 0 的组合置灰不可选，并提示"该规格组合暂时无货"；
4. 加购与立即购买必须登录，未登录 ElMessage.warning 提示，不跳转；
5. 数量上限 = 当前 SKU 库存，无限购；
6. 成功后停留当前页，ElMessage.success 提示；
7. 本期不做优惠；
8. 用 src/utils/request.js，响应体 { code, message, data, total }，Element Plus 2.7.8。
```

### AI 输出要点

产物：`snapshots/GoodsDetail.v1.vue`

- 用 `<script setup>` + `ref`，`onMounted` 里请求详情并渲染。
- 轮播用 `<img src>` + 一个"下一张"按钮 + 计数器 `1 / 4`，没有独立子组件。
- 规格选择用 `selected` 对象记录，`select()` 直接改 `selected.value[groupName]`。
- 价格与库存：`onMounted` 里取 `skus[0]` 的 `price`、`stock` 赋给两个 `ref`。
- 数量、加购、立即购买留了三行 `<!-- TODO -->`。

### 我的判断

功能面符合要求，但代码里已经埋了两个隐患，静态读代码就能看出来：

1. `price` 是普通 `ref`，只在 `onMounted` 里赋值一次。`select()` 里没有、也无法重新计算价格 —— **规格切换后价格不更新**。
2. `next()` 写的是 `index.value++`，没有取模。到第 4 张再点，`index` 变成 4，`images[4]` 是 `undefined` —— **轮播图空白（索引越界）**。

这正是"生成先行"的典型结果：**骨架对，状态派生关系错**。先跑起来，再让问题自己暴露。

---

## 第 3 轮 · 纠错（只改这两处）

### 提示词

```
下面是运行中发现的问题（列出问题与报错）。请只针对这些问题修改代码，不要重写整个组件，
并用注释标出每一处改动。

问题 1：切换规格后价格不更新
- 复现：打开 /goods/1001 → 点「雾霾蓝」→ 点「标准版」
- 现象：价格一直显示 ¥ 899.00，库存一直显示 12 件
- 期望：应显示 ¥ 949.00，库存 5 件
- 初步定位：price / stock 是普通 ref，只在 onMounted 里取 skus[0] 赋过一次值，select() 之后没有重算

问题 2：轮播图索引越界
- 复现：连点 4 次「下一张」
- 现象：图片区域变成空白，计数器显示 5 / 4，控制台无报错
- 期望：第 4 张之后回到第 1 张，计数器为 1 / 4

另外：库存置灰请按"规格组合"判断，不要按单个选项自身的库存判断——
曜石黑单独有货，但「曜石黑 + 充电盒套装」没货，此时只应置灰充电盒套装。
```

### AI 输出（只改两处，diff 标注）

```diff
-import { onMounted, ref } from 'vue'
+import { computed, onMounted, ref } from 'vue'
+import { isOptionSoldOut, matchSku } from '../utils/spec'

 const goods = ref({ name: '', images: [], specs: [], skus: [] })
 const index = ref(0)
 const selected = ref({})
-const price = ref(0)
-const stock = ref(0)
+
+// 改动 1：价格与库存不再手工赋值，改为从 SKU 表派生 —— 规格一变，computed 自动重算
+const currentSku = computed(() => matchSku(goods.value.skus, selected.value))
+const price = computed(() => (currentSku.value ? currentSku.value.price : goods.value.basePrice))
+const stock = computed(() => (currentSku.value ? currentSku.value.stock : 0))

-function next() {
-  index.value++
-}
+// 改动 2：索引取模，最后一张之后回到第 1 张，避免 images[len] 取到 undefined
+function next() {
+  const len = goods.value.images.length
+  index.value = len ? (index.value + 1) % len : 0
+}

 function select(groupName, optionId) {
-  selected.value[groupName] = optionId
+  // 改动 3：整体替换对象，保证依赖 selected 的 computed 一定被触发
+  selected.value = { ...selected.value, [groupName]: optionId }
 }

 onMounted(async () => {
   const res = await request.get('/goods/1001')
   goods.value = res.data.data
-  const sku = goods.value.skus[0]
-  price.value = sku.price
-  stock.value = sku.stock
 })
```

模板侧对应改动（库存置灰）：

```diff
 <button
   v-for="option in group.options"
   :key="option.id"
   :class="{ active: selected[group.name] === option.id }"
+  :disabled="isOptionSoldOut(goods.skus, selected, group.name, option.id)"
+  :class="{ soldout: isOptionSoldOut(goods.skus, selected, group.name, option.id) }"
   @click="select(group.name, option.id)"
 >
```

### 我的判断

改动 1 是**根因修复**：价格不是"被谁赋值"的，而是"从选择里派生"的。只要派生关系正确，任何一次规格变化都会自动带动价格、库存、可售状态，不需要在每个事件里逐个补赋值 —— 这类"漏一处就不对"的写法，正是 AI 生成代码里最常见的逻辑缺陷形态。

改动 3 是改动 1 的必要配套：`selected.value[groupName] = optionId` 只是给对象加属性，如果该 key 原本不存在，Vue 3 的 Proxy 能追踪到，但整体替换对象更符合"不可变更新"的习惯，也让后续对比新旧选择更容易。这条是我自己补的，AI 原方案没提。

---

## 第 4 轮 · 重构

### 提示词

```
现在功能已正常。请对代码做重构：
1. 把规格计算逻辑抽成独立的 computed 或工具函数；
2. 把轮播逻辑抽成子组件 ImageSwiper.vue；
3. 补齐 JSDoc 注释；
4. 检查是否有未清理的事件监听或定时器；
5. 确认所有 TODO 已实现或明确标注未完成原因。
请给出重构后的文件清单与代码。
```

### AI 输出：文件清单

| 文件 | 变化 | 说明 |
| --- | --- | --- |
| `src/components/ImageSwiper.vue` | 新增 | 轮播组件，props `list / loop / alt`，emit `change`；索引统一走 `normalize()` 取模收口 |
| `src/utils/spec.js` | 新增 | `matchSku` / `isOptionSoldOut` 两个纯函数，与组件解耦，可单测 |
| `src/views/GoodsDetail.vue` | 重写 | 只保留编排：取数、选择、数量收敛、加购校验；价格/库存/可售状态全部 computed |
| `src/views/GoodsDetail.vue` 中的 `watch(currentSku)` | 新增 | SKU 变化后把数量收敛到 `1..stock`，修复"从库存 12 切到库存 3，数量还是 10"的脏数据 |
| TODO | 全部实现 | 数量用 `el-input-number`（`max` 绑库存）；加购/立即购买带登录校验与 `canBuy` 闸门 |
| 事件监听/定时器 | 无泄漏 | 本组件未注册 `addEventListener` / `setInterval`；轮播的索引收敛用 `watch(list.length)` 而非定时器 |

### 重构中发现的一个新缺陷（自己补的）

抽 `isOptionSoldOut` 时，我第一版是直接复用 `matchSku` 来判断"这个选项有没有货"：

```js
// 错误写法
const sku = matchSku(skus, { ...selection, [groupName]: optionId })
return !sku || sku.stock <= 0
```

`matchSku` 的前提是"规格选全才命中"。规格还没选全时它一定返回 `null`，于是**所有选项都被判为无货，整个详情页点不动**。

这个问题是组件测试抓出来的（`tests/goodsDetail.spec.js` 第 2、3 条断言同时失败）。正确写法是"存在性判断"：

```js
const candidates = skus.filter((sku) => picked.every((id) => sku.specIds.includes(id)))
return candidates.length === 0 || candidates.every((sku) => sku.stock <= 0)
```

**这一条值得单独记：AI 重构时把逻辑抽成函数，很容易把原来"场景专用"的判断沉淀成"通用但语义不对"的工具函数。抽函数之后必须重新给它补边界用例，否则抽象本身就是新缺陷的入口。**

### 最终校验

```
$ npx vitest run
 ✓ tests/debounce.spec.js   (3 tests)
 ✓ tests/format.spec.js     (10 tests)
 ✓ tests/spec.spec.js       (5 tests)
 ✓ tests/goodsDetail.spec.js (4 tests)
 Test Files  4 passed (4)
      Tests  22 passed (22)

$ npx vite build
 ✓ 1493 modules transformed.
 ✓ built in 6.58s
```

`tests/goodsDetail.spec.js` 里两条断言直接对应本轮修的两个缺陷：

- 「规格切换后价格与库存同步更新」：点「雾霾蓝」+「标准版」后断言价格 `949.00`、库存文案 `库存 5 件`；
- 「轮播到最后一张继续下一页会回到第 1 张，不出现空白」：连点 4 次后断言计数器回到 `1 / 4` 且 `img[src]` 非空。

两个断言在修复前都是失败的，修复后通过 —— 这才算"缺陷真的被修掉了"，而不是"看起来改好了"。
