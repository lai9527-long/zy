<script>
export default {
  onLaunch() {
    console.log('App Launch')
  }
}
</script>

<style>
page {
  background: #f5f6f8;
  font-size: 28rpx;
  color: #303133;
}
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}
.tag {
  display: inline-block;
  font-size: 22rpx;
  padding: 2rpx 14rpx;
  border-radius: 8rpx;
  margin-right: 10rpx;
}
.tag-lost { background: #fdf6ec; color: #e6a23c; }
.tag-found { background: #f0f9eb; color: #67c23a; }
.tag-status { background: #ecf5ff; color: #409eff; }
.btn-primary {
  background: #409eff;
  color: #fff;
  border-radius: 12rpx;
  text-align: center;
  padding: 20rpx 0;
  font-size: 30rpx;
}
.btn-primary[disabled] { background: #a0cfff; }
.muted { color: #909399; font-size: 24rpx; }
</style>
