<template>
  <el-container class="app-wrapper">
    <!-- Sidebar -->
    <el-aside :width="collapsed ? '64px' : '220px'" class="sidebar">
      <div class="logo" :class="{ mini: collapsed }">
        <el-icon size="22" color="#fff"><Film /></el-icon>
        <span v-if="!collapsed" class="logo-text">DVD Rental</span>
      </div>
      <el-scrollbar>
        <el-menu
          :default-active="activeMenu"
          :collapse="collapsed"
          background-color="#1e2a3a"
          text-color="#c0cfe4"
          active-text-color="#fff"
          router
          class="sidebar-menu"
        >
          <el-menu-item v-for="route in menuRoutes" :key="route.path" :index="'/' + route.path">
            <el-icon><component :is="route.meta.icon" /></el-icon>
            <template #title>{{ route.meta.title }}</template>
          </el-menu-item>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <el-container>
      <!-- Header -->
      <el-header class="app-header">
        <div class="header-left">
          <el-icon class="toggle-btn" @click="toggleSidebar" size="18"><Fold v-if="!collapsed" /><Expand v-else /></el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tag type="success" size="small">● 已连接</el-tag>
          <el-dropdown class="user-dropdown" @command="handleCommand">
            <span class="user-trigger">
              <el-avatar :size="32" style="background:#409eff">
                {{ user?.name?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || 'U' }}
              </el-avatar>
              <span class="user-name">{{ user?.name || user?.username }}</span>
              <el-icon size="12"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled style="font-size:12px;color:#8a9bb5">
                  {{ user?.email || user?.username }}
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- Main -->
      <el-main class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/stores/app'
import { Film, Fold, Expand, ArrowDown } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { redirectToLogout } from '@/api/oidc'
import request from '@/api/request'
import router from '@/router'

const route = useRoute()
const store = useAppStore()
const authStore = useAuthStore()
const { collapsed } = storeToRefs(store)
const { toggleSidebar } = store
const { user } = storeToRefs(authStore)

function handleCommand(cmd) {
  if (cmd === 'logout') {
    authStore.clearAuth()
    // Clear the HttpOnly refresh_token cookie via backend, then redirect to Keycloak logout
    request.post('/auth/logout').finally(() => redirectToLogout())
  }
}

const menuRoutes = router.options.routes.find(r => r.path === '/').children
const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta?.title || '')
</script>

<style scoped>
.app-wrapper { height: 100vh; }
.sidebar {
  background: #1e2a3a;
  transition: width 0.25s;
  display: flex;
  flex-direction: column;
}
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-bottom: 1px solid #2d3f55;
  flex-shrink: 0;
}
.logo-text { color: #fff; font-size: 16px; font-weight: 600; white-space: nowrap; }
.sidebar-menu { border-right: none; flex: 1; }
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0,21,41,.08);
}
.header-left { display: flex; align-items: center; gap: 12px; }
.header-right { display: flex; align-items: center; gap: 12px; }
.user-dropdown { margin-left: 8px; }
.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #303133;
  font-size: 14px;
}
.user-name { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.toggle-btn { cursor: pointer; color: #606266; }
.app-main { background: #f0f2f5; padding: 20px; overflow-y: auto; }
.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.2s ease; }
.fade-slide-enter-from { opacity: 0; transform: translateY(8px); }
.fade-slide-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
