<template>
  <view>
    <view class="grid">
      <view class="corner"></view>
      <view v-for="d in 7" :key="d" class="day-head">{{ '周' + '一二三四五六日'[d - 1] }}</view>

      <template v-for="s in 12" :key="s">
        <view class="sec-num">{{ s }}</view>
        <view v-for="d in 7" :key="d + '-' + s" class="cell">
          <view v-if="courseAt(d, s)" class="course" :style="{ background: colorOf(courseAt(d, s).id) }">
            <text class="cname">{{ courseAt(d, s).name }}</text>
            <text class="cloc">{{ courseAt(d, s).location }}</text>
          </view>
        </view>
      </template>
    </view>

    <view class="card add">
      <view class="sec-title">添加课程</view>
      <input class="input" v-model="form.name" placeholder="课程名 *" />
      <view class="row2">
        <input class="input half" v-model="form.teacher" placeholder="教师" />
        <input class="input half" v-model="form.location" placeholder="教室" />
      </view>
      <view class="row2">
        <picker :range="weekdays" @change="(e) => (form.weekday = e.detail.value + 1)">
          <view class="input half picker">{{ weekdays[form.weekday - 1] }} ▾</view>
        </picker>
        <view class="input half secs">
          <input class="sec-input" v-model.number="form.start_section" type="number" placeholder="起" />
          <text>-</text>
          <input class="sec-input" v-model.number="form.end_section" type="number" placeholder="止" />
        </view>
      </view>
      <button class="btn-primary" @click="add">添加</button>
    </view>

    <view class="card" v-if="courses.length">
      <view class="sec-title">课程列表（长按删除）</view>
      <view v-for="c in courses" :key="c.id" class="course-row" @longpress="remove(c)">
        <view class="dot" :style="{ background: colorOf(c.id) }"></view>
        <view class="cinfo">
          <text>{{ c.name }}</text>
          <text class="muted">周{{ '一二三四五六日'[c.weekday - 1] }} 第{{ c.start_section }}-{{ c.end_section }}节 · {{ c.location }} · {{ c.teacher }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { get, post, del, requireLogin } from '../../utils/request'

const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const courses = ref([])
const form = reactive({ name: '', teacher: '', location: '', weekday: 1, start_section: null, end_section: null })
const palette = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#9b59b6', '#36cfc9', '#ff85c0', '#ffa940']

const colorOf = (id) => palette[id % palette.length]
const courseAt = (d, s) => courses.value.find((c) => c.weekday === d && s >= c.start_section && s <= c.end_section)

onShow(() => {
  if (requireLogin()) load()
})

async function load() {
  const { data } = await get('/courses')
  courses.value = data
}

async function add() {
  if (!form.name || !form.start_section || !form.end_section) {
    return uni.showToast({ title: '课程名与节次必填', icon: 'none' })
  }
  try {
    await post('/courses', { ...form, weeks: '1-16' })
    uni.showToast({ title: '添加成功', icon: 'success' })
    Object.assign(form, { name: '', teacher: '', location: '', start_section: null, end_section: null })
    load()
  } catch (e) {}
}

function remove(c) {
  uni.showModal({
    title: '删除课程',
    content: `确认删除「${c.name}」？`,
    success: async (r) => {
      if (r.confirm) {
        await del('/courses/' + c.id)
        load()
      }
    }
  })
}
</script>

<style scoped>
.grid { display: grid; grid-template-columns: 50rpx repeat(7, 1fr); background: #fff; margin: 20rpx; border-radius: 16rpx; overflow: hidden; }
.corner, .day-head { background: #f5f7fa; padding: 14rpx 0; text-align: center; font-size: 24rpx; color: #606266; }
.day-head { font-weight: 600; }
.sec-num { background: #f5f7fa; display: flex; align-items: center; justify-content: center; font-size: 20rpx; color: #909399; }
.cell { height: 90rpx; border: 1rpx solid #f5f5f5; padding: 2rpx; }
.course { height: 100%; border-radius: 8rpx; padding: 4rpx 8rpx; display: flex; flex-direction: column; overflow: hidden; }
.cname { color: #fff; font-size: 20rpx; font-weight: 600; }
.cloc { color: rgba(255, 255, 255, 0.85); font-size: 18rpx; }
.add { padding-bottom: 30rpx; }
.sec-title { font-size: 30rpx; font-weight: 600; margin-bottom: 16rpx; }
.input { background: #f5f6f8; border-radius: 12rpx; padding: 18rpx 24rpx; font-size: 28rpx; margin-bottom: 16rpx; }
.row2 { display: flex; gap: 16rpx; }
.half { flex: 1; }
.secs { display: flex; align-items: center; gap: 10rpx; }
.sec-input { flex: 1; text-align: center; }
.course-row { display: flex; align-items: center; gap: 16rpx; padding: 16rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.course-row:last-child { border-bottom: none; }
.dot { width: 16rpx; height: 16rpx; border-radius: 50%; }
.cinfo { display: flex; flex-direction: column; gap: 4rpx; }
</style>
