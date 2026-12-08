<script>
export default {
  onLaunch() {
    console.log('App Launch')
  },
  onShow() {
    console.log('App Show')
  },
  onHide() {
    console.log('App Hide')
  }
}
</script>

<style>
/* 全局公共样式 */
page {
  background-color: #f5f6fa;
  font-size: 28rpx;
  color: #333333;
}

/* 条件编译：H5 端有浏览器导航条与自定义导航差异，补充顶部留白 */
/* #ifdef H5 */
.page-padding-top {
  padding-top: 44px;
}
/* #endif */

.container {
  padding: 24rpx;
}
</style>
