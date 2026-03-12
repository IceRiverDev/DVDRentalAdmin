import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('dvd_token') || '')
  const user  = ref(JSON.parse(localStorage.getItem('dvd_user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)

  function setAuth(accessToken, userInfo) {
    token.value = accessToken
    user.value  = userInfo
    localStorage.setItem('dvd_token', accessToken)
    localStorage.setItem('dvd_user', JSON.stringify(userInfo))
  }

  /** Update only the access token (used after silent refresh). */
  function setToken(accessToken) {
    token.value = accessToken
    localStorage.setItem('dvd_token', accessToken)
  }

  function clearAuth() {
    token.value = ''
    user.value  = null
    localStorage.removeItem('dvd_token')
    localStorage.removeItem('dvd_user')
  }

  /**
   * Try to get a new access_token using the HttpOnly refresh_token cookie.
   * Throws if the cookie is missing or expired.
   */
  async function silentRefresh() {
    const { default: request } = await import('@/api/request')
    const data = await request.post('/auth/refresh')
    setToken(data.access_token)
  }

  return { token, user, isAuthenticated, setAuth, setToken, clearAuth, silentRefresh }
})
