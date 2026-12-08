<template>
  <ArticlePage :blocks="PARAGRAPHS" />
</template>

<script setup>
import ArticlePage from './views/ArticlePage.vue'
import { PARAGRAPHS } from './data/article'
</script>

<style>
body {
  margin: 0;
  background: #fff;
  font-family: 'Source Han Sans SC', 'Microsoft YaHei', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
</style>
