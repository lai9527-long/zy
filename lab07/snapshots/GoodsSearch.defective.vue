<!-- 任务4 待审查的原始片段，保持原样，不做任何修改 -->
<template>
  <div>
    <div v-html="goods.description"></div>
    <input v-model="keyword" @input="search" />
    <div v-for="item in list" :key="item.id">{{ item.name }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
const keyword = ref('')
const list = ref([])
let timer = null

const search = () => {
  timer = setInterval(() => {
    axios.get('/api/goods?keyword=' + keyword.value).then(res => {
      list.value = res.data
    })
  }, 300)
}
</script>
