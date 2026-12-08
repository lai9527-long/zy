<template>
  <section v-loading="loading" class="detail">
    <div class="detail__media">
      <ImageSwiper :list="goods.images" :alt="goods.name" @change="onImageChange" />
    </div>

    <div class="detail__info">
      <h2 class="detail__name">{{ goods.name }}</h2>
      <p class="detail__subtitle">{{ goods.subtitle }}</p>

      <div class="detail__price">
        <span class="detail__price-now">¥ {{ formatPrice(price) }}</span>
        <span class="detail__price-origin" v-if="goods.basePrice > price">¥ {{ formatPrice(goods.basePrice) }}</span>
      </div>

      <div v-for="group in specGroups" :key="group.name" class="detail__group">
        <span class="detail__group-label">{{ group.name }}</span>
        <div class="detail__options">
          <button
            v-for="option in group.options"
            :key="option.id"
            type="button"
            class="detail__option"
            :class="{
              'is-active': selected[group.name] === option.id,
              'is-soldout': isOptionSoldOut(goods.skus, selected, group.name, option.id)
            }"
            :disabled="isOptionSoldOut(goods.skus, selected, group.name, option.id)"
            @click="onSelect(group.name, option.id)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div class="detail__group">
        <span class="detail__group-label">数量</span>
        <div class="detail__options">
          <el-input-number
            v-model="quantity"
            :min="1"
            :max="Math.max(stock, 1)"
            :disabled="stock === 0"
            size="small"
          />
          <span class="detail__stock">{{ stockTip }}</span>
        </div>
      </div>

      <div class="detail__actions">
        <el-button type="primary" plain :disabled="!canBuy" @click="onAddToCart">加入购物车</el-button>
        <el-button type="danger" :disabled="!canBuy" @click="onBuyNow">立即购买</el-button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import ImageSwiper from '../components/ImageSwiper.vue'
import { fetchGoodsDetail } from '../api/goods'
import { formatPrice } from '../utils/format'
import { isOptionSoldOut, matchSku } from '../utils/spec'

const props = defineProps({
  /** 商品ID，真实项目由路由参数注入 */
  goodsId: { type: Number, default: 1001 }
})

/** 商品详情，初始给空壳，避免模板访问 undefined.images 报错 */
const goods = ref({ id: 0, name: '', subtitle: '', images: [], basePrice: 0, specs: [], skus: [] })
/** 加载态 */
const loading = ref(false)
/** 已选规格，形如 { 颜色: 'c1', 套装: 'k1' } */
const selected = ref({})
/** 购买数量 */
const quantity = ref(1)
/** 当前轮播图索引，仅用于埋点与调试展示 */
const activeImage = ref(0)

/** 规格组列表 */
const specGroups = computed(() => goods.value.specs || [])

/**
 * 当前命中的 SKU。
 * 动机：价格与库存都由它派生，改用 computed 后规格一变价格立刻跟着变，
 * 不再需要"在 change 事件里手动改 price"（第一版就漏了这一步）。
 */
const currentSku = computed(() => matchSku(goods.value.skus, selected.value))

/** 展示价：未选全时展示基础价 */
const price = computed(() => (currentSku.value ? currentSku.value.price : goods.value.basePrice))

/** 可售库存 */
const stock = computed(() => (currentSku.value ? currentSku.value.stock : 0))

/** 库存/选择状态提示文案 */
const stockTip = computed(() => {
  if (!currentSku.value) return '请选择完整规格'
  if (currentSku.value.stock === 0) return '该规格组合暂时无货'
  return `库存 ${currentSku.value.stock} 件`
})

/** 是否可下单：选全、有货、且数量不超库存 */
const canBuy = computed(
  () => Boolean(currentSku.value) && currentSku.value.stock > 0 && quantity.value <= currentSku.value.stock
)

/**
 * 选择规格。重复点击同一项视为取消选择，方便用户重新组合。
 * @param {string} groupName 规格组名
 * @param {string} optionId 选项 id
 */
function onSelect(groupName, optionId) {
  selected.value =
    selected.value[groupName] === optionId
      ? { ...selected.value, [groupName]: '' }
      : { ...selected.value, [groupName]: optionId }
}

/**
 * 轮播切换回调。
 * @param {number} index 当前图片索引
 */
function onImageChange(index) {
  activeImage.value = index
}

/**
 * 校验登录态。
 * 动机：加购与下单必须登录，这是澄清阶段确认过的业务约束。
 * @returns {boolean} 已登录返回 true
 */
function ensureLogin() {
  if (localStorage.getItem('token')) return true
  ElMessage.warning('请先登录后再操作')
  return false
}

/**
 * 加入购物车。
 */
function onAddToCart() {
  if (!ensureLogin() || !canBuy.value) return
  ElMessage.success(`已加入购物车：${goods.value.name} × ${quantity.value}`)
}

/**
 * 立即购买。
 */
function onBuyNow() {
  if (!ensureLogin() || !canBuy.value) return
  ElMessage.success(`进入结算：${goods.value.name}，应付 ¥ ${formatPrice(price.value * quantity.value)}`)
}

/**
 * 拉取详情，并把规格选择重置为未选状态。
 * @returns {Promise<void>}
 */
async function loadGoods() {
  loading.value = true
  try {
    const res = await fetchGoodsDetail(props.goodsId)
    goods.value = res.data
    selected.value = {}
    quantity.value = 1
    activeImage.value = 0
  } catch (error) {
    ElMessage.error(error.message || '商品详情加载失败')
  } finally {
    loading.value = false
  }
}

// SKU 变化后把数量收敛到合法区间：从"库存 12"切到"库存 3"时，数量若还是 10 就是脏数据
watch(currentSku, (sku) => {
  if (!sku) {
    quantity.value = 1
    return
  }
  if (quantity.value > sku.stock) quantity.value = Math.max(1, sku.stock)
})

onMounted(loadGoods)
</script>

<style scoped>
.detail {
  display: flex;
  gap: 28px;
  align-items: flex-start;
}
.detail__media {
  flex: 0 0 380px;
}
.detail__info {
  flex: 1;
  min-width: 0;
}
.detail__name {
  margin: 0 0 6px;
  font-size: 20px;
  color: #303133;
}
.detail__subtitle {
  margin: 0 0 16px;
  color: #909399;
  font-size: 13px;
}
.detail__price {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 8px;
  background: #fef0f0;
}
.detail__price-now {
  color: #f56c6c;
  font-size: 26px;
  font-weight: 600;
}
.detail__price-origin {
  color: #c0c4cc;
  font-size: 13px;
  text-decoration: line-through;
}
.detail__group {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
}
.detail__group-label {
  flex: 0 0 48px;
  color: #909399;
  font-size: 13px;
}
.detail__options {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.detail__option {
  padding: 6px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  color: #606266;
  font-size: 13px;
  cursor: pointer;
}
.detail__option.is-active {
  border-color: #f56c6c;
  color: #f56c6c;
  background: #fef0f0;
}
.detail__option.is-soldout {
  border-style: dashed;
  color: #c0c4cc;
  text-decoration: line-through;
  cursor: not-allowed;
}
.detail__stock {
  color: #909399;
  font-size: 12px;
}
.detail__actions {
  margin-top: 28px;
  display: flex;
  gap: 12px;
}
</style>
