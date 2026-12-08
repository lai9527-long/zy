<template>
  <section class="statement">
    <h4 class="statement__title">素材来源声明</h4>
    <ol class="statement__list">
      <li v-for="(item, i) in items" :key="i">
        <span class="statement__label">{{ item.label }}</span>
        <span class="statement__value">{{ item.value }}</span>
      </li>
    </ol>
    <p class="statement__note">
      本页素材仅用于课程学习与作业展示，不对外发布；人物形象由 AI 虚构生成，非真人出演。
    </p>
  </section>
</template>

<script setup>
defineProps({
  /** 声明条目：{ label, value } */
  items: { type: Array, required: true }
})
</script>

<style scoped>
.statement {
  margin-top: 40px;
  padding: 18px 20px;
  border: 1px dashed #cfdad6;
  border-radius: 10px;
  background: #fafcfb;
}
.statement__title {
  margin: 0 0 10px;
  font-size: 13px;
  color: #2a3a36;
  letter-spacing: 0.5px;
}
.statement__list {
  margin: 0;
  padding-left: 18px;
  color: #55635f;
  font-size: 12.4px;
  line-height: 1.9;
}
.statement__label {
  display: inline-block;
  min-width: 76px;
  color: #237c71;
  font-weight: 600;
}
.statement__value {
  word-break: break-word;
}
.statement__note {
  margin: 10px 0 0;
  color: #8a9793;
  font-size: 11.8px;
}
</style>
