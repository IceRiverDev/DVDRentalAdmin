<template>
  <div class="login-page">
    <el-card class="login-card" shadow="always">
      <div class="login-header">
        <el-icon size="52" color="#409EFF"><Film /></el-icon>
        <h1>DVD Rental Admin</h1>
        <p>请使用 GitHub 账号登录以继续</p>
      </div>
      <el-button
        type="primary"
        size="large"
        :loading="loading"
        @click="handleLogin"
        class="github-btn"
      >
        <svg v-if="!loading" class="github-icon" viewBox="0 0 24 24" fill="currentColor" width="18" height="18" style="margin-right:8px">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        使用 GitHub 登录
      </el-button>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Film } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import request from '@/api/request'

const loading = ref(false)

async function handleLogin() {
  loading.value = true
  try {
    const data = await request.get('/auth/github/url')
    window.location.href = data.url
  } catch {
    ElMessage.error('获取登录地址失败，请稍后重试')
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

.github-btn {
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
