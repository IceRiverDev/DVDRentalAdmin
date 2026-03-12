<template>
  <div class="login-page">
    <el-card class="login-card" shadow="always">
      <div class="login-header">
        <el-icon size="52" color="#409EFF"><Film /></el-icon>
        <h1>DVD Rental Admin</h1>
        <p>请使用公司账号登录以继续</p>
      </div>
      <el-button
        type="primary"
        size="large"
        :loading="loading"
        @click="handleLogin"
        class="login-btn"
      >
        <svg v-if="!loading" viewBox="0 0 24 24" fill="currentColor" width="18" height="18" style="margin-right:8px">
          <path d="M12 1.5a5.25 5.25 0 1 0 0 10.5 5.25 5.25 0 0 0 0-10.5zM3 20.25a9 9 0 1 1 18 0 .75.75 0 0 1-.75.75H3.75a.75.75 0 0 1-.75-.75z"/>
        </svg>
        使用公司账号登录
      </el-button>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Film } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { redirectToLogin } from '@/api/oidc'

const loading = ref(false)

async function handleLogin() {
  loading.value = true
  try {
    await redirectToLogin()
    // browser will redirect — no need to reset loading
  } catch {
    ElMessage.error('跳转登录页失败，请稍后重试')
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a2332 0%, #0d1724 50%, #1e2a3a 100%);
}

.login-card {
  width: 400px;
  border-radius: 16px;
  background: #1e2a3a;
  border: 1px solid #2d3f55;
  padding: 12px;
}

:deep(.el-card__body) {
  padding: 40px 36px;
}

.login-header {
  text-align: center;
  margin-bottom: 36px;
}

.login-header h1 {
  color: #e0e8f0;
  font-size: 24px;
  font-weight: 700;
  margin: 16px 0 8px;
}

.login-header p {
  color: #8a9bb5;
  font-size: 14px;
  margin: 0;
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 15px;
  font-weight: 500;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
