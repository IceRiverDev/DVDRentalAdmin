import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const collapsed = ref(false)
  const toggleSidebar = () => { collapsed.value = !collapsed.value }
  return { collapsed, toggleSidebar }
})
