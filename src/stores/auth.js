import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('dvd_token') || '')
  const user = ref(JSON.parse(localStorage.getItem('dvd_user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)

  function setAuth(accessToken, userInfo) {
    token.value = accessToken
    user.value = userInfo
    localStorage.setItem('dvd_token', accessToken)
    localStorage.setItem('dvd_user', JSON.stringify(userInfo))
  }

  function clearAuth() {
    token.value = ''
    user.value = null
    localStorage.removeItem('dvd_token')
    localStorage.removeItem('dvd_user')
  }

  return { token, user, isAuthenticated, setAuth, clearAuth }
})
