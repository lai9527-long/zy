<template>
  <view class="category-grid">
    <view
      v-for="cat in categories"
      :key="cat.id"
      class="grid-item"
      @click="handleClick(cat)"
    >
      <view class="grid-icon">
        <text class="icon-text">{{ cat.icon }}</text>
      </view>
      <text class="grid-name">{{ cat.name }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  categories: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['select'])

function handleClick(cat) {
  emit('select', cat)
}
</script>

<style scoped>
.category-grid {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 20rpx 0;
}

.grid-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 0;
}

.grid-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 24rpx;
  background-color: #eef3ff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-text {
  font-size: 48rpx;
}

.grid-name {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #333333;
}
</style>
