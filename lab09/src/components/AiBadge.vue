<template>
  <div class="ai-badge">
    <button class="ai-badge__chip" type="button" @click="visible = true">
      <span class="ai-badge__dot"></span>
      AI 生成内容
    </button>

    <div v-if="visible" class="ai-badge__mask" @click.self="visible = false">
      <div class="ai-badge__panel" role="dialog" aria-modal="true" aria-label="AI 生成内容说明">
        <header class="ai-badge__head">
          <h3>本页包含 AI 生成内容</h3>
          <button class="ai-badge__close" type="button" aria-label="关闭" @click="visible = false">×</button>
        </header>

        <p class="ai-badge__lead">
          依据《生成式人工智能服务管理暂行办法》第十二条，本页对 AI 生成内容作显著标识。
          点击可查看每类素材的生成方式与来源。
        </p>

        <ul class="ai-badge__list">
          <li v-for="item in items" :key="item.label">
            <span class="ai-badge__type">{{ item.label }}</span>
            <span class="ai-badge__desc">{{ item.desc }}</span>
          </li>
        </ul>

        <p class="ai-badge__foot">
          本页全部素材仅用于《实验九》课程作业，不对外发布；人物形象为 AI 虚构，非真人出演。
          完整提示词见 <code>docs/prompts.md</code>。
        </p>

        <button class="ai-badge__ok" type="button" @click="visible = false">我知道了</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  /** 逐项说明：{ label, desc } */
  items: {
    type: Array,
    default: () => [
      { label: '封面插画', desc: '通义万相生成 + WebP 压缩' },
      { label: '功能图标', desc: 'AI 生成线性图标，抠图转透明 PNG' },
      { label: '配音解说', desc: '语音合成（Microsoft Huihui，中文女声）' },
      { label: '背景音乐', desc: '程序合成，无第三方版权' },
      { label: '短视频', desc: '图生视频（5 秒镜头推近）' },
      { label: '数字人播报', desc: 'AI 虚构插画形象，重新配音合成' }
    ]
  }
})

const visible = ref(false)
</script>

<style scoped>
.ai-badge__chip {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 22px;
  background: rgba(23, 34, 32, 0.88);
  color: #fff;
  font-size: 12.5px;
  cursor: pointer;
  backdrop-filter: blur(6px);
}
.ai-badge__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #48d1b8;
}
.ai-badge__mask {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(18, 26, 24, 0.45);
}
.ai-badge__panel {
  width: 100%;
  max-width: 520px;
  max-height: 80vh;
  overflow: auto;
  padding: 20px 22px 18px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.18);
}
.ai-badge__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ai-badge__head h3 {
  margin: 0;
  font-size: 16px;
  color: #1f2a28;
}
.ai-badge__close {
  border: none;
  background: none;
  font-size: 20px;
  line-height: 1;
  color: #8a9793;
  cursor: pointer;
}
.ai-badge__lead {
  margin: 10px 0 12px;
  color: #55635f;
  font-size: 12.8px;
  line-height: 1.7;
}
.ai-badge__list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid #eef2f1;
}
.ai-badge__list li {
  display: flex;
  gap: 12px;
  padding: 7px 0;
  border-bottom: 1px solid #eef2f1;
  font-size: 12.8px;
}
.ai-badge__type {
  flex: 0 0 84px;
  color: #237c71;
  font-weight: 600;
}
.ai-badge__desc {
  color: #55635f;
}
.ai-badge__foot {
  margin: 12px 0 14px;
  color: #7b8a86;
  font-size: 12px;
  line-height: 1.7;
}
.ai-badge__foot code {
  background: #eef2f1;
  padding: 1px 4px;
  border-radius: 3px;
}
.ai-badge__ok {
  width: 100%;
  padding: 9px;
  border: none;
  border-radius: 8px;
  background: #2a9d8f;
  color: #fff;
  font-size: 13.5px;
  cursor: pointer;
}
</style>
