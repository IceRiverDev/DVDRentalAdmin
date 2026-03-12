<template>
  <div class="callback-page">
    <el-card v-if="error" class="callback-card" shadow="always">
      <el-result icon="error" title="登录失败" :sub-title="error">
        <template #extra>
          <el-button type="primary" @click="$router.push('/login')">返回登录</el-button>
        </template>
      </el-result>
    </el-card>
    <div v-else class="loading-wrap">
      <el-icon class="spin" size="48" color="#409EFF"><Loading /></el-icon>
      <p>正在完成登录...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Loading } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { sendCodeToBackend } from '@/api/oidc'

const router    = useRouter()
const route     = useRoute()
const authStore = useAuthStore()
const error     = ref('')

onMounted(async () => {
  const code  = route.query.code
  const state = route.query.state

  if (!code) {
    router.replace('/login')
    return
  }

  try {
    const data = await sendCodeToBackend(code, state)

    // Decode JWT payload to extract user info (no library needed)
    const [, payloadB64] = data.access_token.split('.')
    const payload = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/')))

    authStore.setAuth(data.access_token, {
      sub:      payload.sub,
      username: payload.preferred_username,
      name:     payload.name,
      email:    payload.email,
      roles:    payload.realm_access?.roles ?? [],
    })

    router.replace('/')
  } catch (err) {
    error.value = err.message || '登录过程中出现错误，请重试'
  }
})
</script>

<style scoped>
.callback-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a2332 0%, #0d1724 50%, #1e2a3a 100%);
}

.callback-card {
  width: 420px;
  border-radius: 16px;
  background: #1e2a3a;
  border: 1px solid #2d3f55;
}

.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #8a9bb5;
  font-size: 15px;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
</style>
