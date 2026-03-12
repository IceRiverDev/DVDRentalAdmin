import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
  },
  {
    path: '/auth/callback',
    name: 'AuthCallback',
    component: () => import('@/views/auth/CallbackView.vue'),
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/dashboard/DashboardView.vue'), meta: { title: '数据总览', icon: 'Odometer' } },
      { path: 'films', name: 'Films', component: () => import('@/views/films/FilmsView.vue'), meta: { title: '影片管理', icon: 'Film' } },
      { path: 'actors', name: 'Actors', component: () => import('@/views/actors/ActorsView.vue'), meta: { title: '演员管理', icon: 'Avatar' } },
      { path: 'customers', name: 'Customers', component: () => import('@/views/customers/CustomersView.vue'), meta: { title: '客户管理', icon: 'User' } },
      { path: 'rentals', name: 'Rentals', component: () => import('@/views/rentals/RentalsView.vue'), meta: { title: '租借管理', icon: 'ShoppingCart' } },
      { path: 'payments', name: 'Payments', component: () => import('@/views/payments/PaymentsView.vue'), meta: { title: '支付管理', icon: 'Money' } },
      { path: 'inventory', name: 'Inventory', component: () => import('@/views/inventory/InventoryView.vue'), meta: { title: '库存管理', icon: 'Box' } },
      { path: 'reference', name: 'Reference', component: () => import('@/views/reference/ReferenceView.vue'), meta: { title: '基础数据', icon: 'Setting' } },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

const PUBLIC_ROUTES = ['/login', '/auth/callback']

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  if (PUBLIC_ROUTES.includes(to.path)) return true

  if (authStore.isAuthenticated) return true

  // No access token — try silent refresh via HttpOnly cookie
  try {
    await authStore.silentRefresh()
    return true
  } catch {
    return '/login'
  }
})

export default router
