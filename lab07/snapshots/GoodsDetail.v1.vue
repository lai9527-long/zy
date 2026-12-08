<!-- 第 2 轮生成的第一版：只实现「图片轮播 + 规格选择」，其余留 TODO -->
<template>
  <div class="detail">
    <div class="detail__media">
      <img class="detail__img" :src="goods.images[index]" alt="" />
      <button class="detail__arrow" @click="next">下一张</button>
      <span class="detail__counter">{{ index + 1 }} / {{ goods.images.length }}</span>
    </div>

    <div class="detail__info">
      <h2>{{ goods.name }}</h2>
      <div class="detail__price">¥ {{ price }}</div>

      <div v-for="group in goods.specs" :key="group.name" class="detail__group">
        <span>{{ group.name }}</span>
        <button
          v-for="option in group.options"
          :key="option.id"
          :class="{ active: selected[group.name] === option.id }"
          @click="select(group.name, option.id)"
        >
          {{ option.label }}
        </button>
      </div>

      <div class="detail__stock">库存 {{ stock }} 件</div>

      <!-- TODO: 数量选择 -->
      <!-- TODO: 加入购物车 -->
      <!-- TODO: 立即购买 -->
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import axios from 'axios'

const goods = ref({ name: '', images: [], specs: [], skus: [] })
const index = ref(0)
const selected = ref({})
const price = ref(0)
const stock = ref(0)

function next() {
  index.value++
}

function select(groupName, optionId) {
  selected.value[groupName] = optionId
}

onMounted(async () => {
  const res = await axios.get('/api/goods/1001')
  goods.value = res.data.data
  const sku = goods.value.skus[0]
  price.value = sku.price
  stock.value = sku.stock
})
</script>

<style scoped>
.detail {
  display: flex;
  gap: 24px;
}
.detail__media {
  position: relative;
  flex: 0 0 360px;
}
.detail__img {
  width: 100%;
  border-radius: 8px;
}
.detail__counter {
  position: absolute;
  right: 8px;
  bottom: 8px;
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}
.detail__group {
  margin-top: 16px;
}
.detail__group button.active {
  border-color: #f56c6c;
  color: #f56c6c;
}
</style>
