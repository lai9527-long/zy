<template>
  <view class="card form">
    <view class="label">信息类型</view>
    <view class="type-row">
      <view :class="['type-item', form.type === 'lost' && 'active-lost']" @click="form.type = 'lost'">我丢了东西</view>
      <view :class="['type-item', form.type === 'found' && 'active-found']" @click="form.type = 'found'">我捡到东西</view>
    </view>

    <view class="label">标题 *</view>
    <input class="input" v-model="form.title" placeholder="如：丢失校园卡一张" />

    <view class="label">分类</view>
    <picker :range="categories" @change="(e) => (form.category = categories[e.detail.value])">
      <view class="input picker">{{ form.category }} ▾</view>
    </picker>

    <view class="label">详细描述</view>
    <textarea class="input area" v-model="form.description" placeholder="特征、时间等补充信息" />

    <view class="label">地点</view>
    <input class="input" v-model="form.location" placeholder="丢失/拾获地点" />

    <view class="label">联系方式</view>
    <input class="input" v-model="form.contact" placeholder="手机号 / 微信号" />

    <view class="label">图片（可选）</view>
    <view class="img-row">
      <image v-if="form.image" :src="form.image" class="preview" mode="aspectFill" />
      <view class="upload" @click="chooseImage">{{ form.image ? '更换' : '＋ 上传' }}</view>
    </view>

    <button class="btn-primary submit" :disabled="loading" @click="submit">发布</button>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { post, requireLogin } from '../../utils/request'

const categories = ['证件卡片', '电子产品', '书籍文具', '衣物配饰', '钥匙钱包', '其他']
const loading = ref(false)
const form = reactive({ type: 'lost', title: '', category: '其他', description: '', location: '', contact: '', image: '' })

function chooseImage() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      const token = uni.getStorageSync('token')
      uni.uploadFile({
        url: '/api/upload',
        filePath: res.tempFilePaths[0],
        name: 'file',
        header: { Authorization: 'Bearer ' + token },
        success: (up) => {
          const body = JSON.parse(up.data)
          if (body.code === 0) {
            form.image = body.data.url
          } else {
            uni.showToast({ title: body.msg || '上传失败', icon: 'none' })
          }
        },
        fail: () => uni.showToast({ title: '上传失败', icon: 'none' })
      })
    }
  })
}

async function submit() {
  if (!requireLogin()) return
  if (!form.title || form.title.trim().length < 2) {
    return uni.showToast({ title: '请填写标题（至少2字）', icon: 'none' })
  }
  loading.value = true
  try {
    await post('/lost-found', form)
    uni.showToast({ title: '发布成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 600)
  } catch (e) {} finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form { padding-bottom: 60rpx; }
.label { font-size: 26rpx; color: #909399; margin: 20rpx 0 12rpx; }
.type-row { display: flex; gap: 20rpx; }
.type-item {
  flex: 1; text-align: center; padding: 24rpx 0;
  border-radius: 12rpx; background: #f5f6f8; font-size: 30rpx;
}
.active-lost { background: #fdf6ec; color: #e6a23c; font-weight: 600; }
.active-found { background: #f0f9eb; color: #67c23a; font-weight: 600; }
.input { background: #f5f6f8; border-radius: 12rpx; padding: 20rpx 24rpx; font-size: 30rpx; }
.area { height: 160rpx; }
.picker { color: #303133; }
.img-row { display: flex; align-items: center; gap: 20rpx; }
.preview { width: 160rpx; height: 160rpx; border-radius: 12rpx; }
.upload {
  width: 160rpx; height: 160rpx; border-radius: 12rpx;
  border: 2rpx dashed #c0c4cc; color: #909399;
  display: flex; align-items: center; justify-content: center; font-size: 28rpx;
}
.submit { margin-top: 40rpx; }
</style>
