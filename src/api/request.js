import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  withCredentials: true,  // send HttpOnly cookies on every request
})

request.interceptors.request.use((config) => {
  const authStore = useAuthStore()
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`
  }
  return config
})

// Track whether a refresh is already in flight so concurrent 401s
// don't each trigger their own refresh request.
let _refreshing = false
let _queue = []

function _processQueue(error, token = null) {
  _queue.forEach(({ resolve, reject }) => error ? reject(error) : resolve(token))
  _queue = []
}

request.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    const original = err.config
    const status   = err.response?.status

    // Attempt silent token refresh on 401, but not for the refresh
    // endpoint itself (to avoid infinite loops).
    if (status === 401 && !original._retry && !original.url?.includes('/auth/refresh')) {
      if (_refreshing) {
        // Queue this request until the refresh completes
        return new Promise((resolve, reject) => {
          _queue.push({ resolve, reject })
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`
          return request(original)
        })
      }

      original._retry = true
      _refreshing = true

      try {
        const data = await request.post('/auth/refresh')
        const newToken = data.access_token

        useAuthStore().setToken(newToken)
        _processQueue(null, newToken)

        original.headers.Authorization = `Bearer ${newToken}`
        return request(original)
      } catch (refreshErr) {
        _processQueue(refreshErr)
        useAuthStore().clearAuth()
        window.location.href = '/login'
        return Promise.reject(refreshErr)
      } finally {
        _refreshing = false
      }
    }

    // Don't show toast for 401 on the refresh endpoint (expected when session expired)
    if (!(status === 401 && original.url?.includes('/auth/refresh'))) {
      const msg = err.response?.data?.detail || err.message || '请求失败'
      ElMessage.error(typeof msg === 'string' ? msg : JSON.stringify(msg))
    }

    return Promise.reject(err)
  }
)

export default request
