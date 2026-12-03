<template>
  <div class="home-container">
    <!-- 主内容区 -->
    <el-main>
      <div class="welcome-wrapper">
        <img src="@/assets/welcome-bg.svg" alt="Welcome" class="welcome-image" />
        <div class="welcome-text">欢迎使用制丝车间后台管理系统</div>
      </div>

      <!-- 可选：底部版权信息 -->
      <div class="footer">
        <p>© 2025 甘肃烟草工业有限责任公司——兰州卷烟厂. 保留所有权利.</p>
      </div>
    </el-main>
  </div>
</template>

<script>
export default {
  name: 'Home',
  data() {
    return {}
  },
  mounted() {
    console.log('首页加载完成')
  }
}
</script>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.el-main {
  padding: 40px 20px;
  background-color: #f5f7fa;
  flex: 1;
}

.welcome-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  margin-top: 60px;
}

.welcome-image {
  width: 80%;
  max-width: 800px;
  height: auto;
  border-radius: 12px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.1);
}

.welcome-text {
  font-size: 1.8rem;
  font-weight: 600;
  color: #333;
  margin-top: 20px;
  letter-spacing: 1px;
}

.footer {
  text-align: center;
  margin-top: 40px;
  color: #999;
  font-size: 0.9rem;
}
</style>