import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '../layouts/AppLayout.vue'
import { userRole } from '@/lib/session'
import { toast } from '@/lib/toast'

const routes = [
  // --- PUBLIC ROUTES ---
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: 'Masuk - Agrilink Vocpro' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: { title: 'Daftar - Agrilink Vocpro' },
  },
  {
    path: '/accept-invitation',
    name: 'accept-invitation',
    component: () => import('../views/AcceptInvitationView.vue'),
    meta: { title: 'Terima Undangan - Agrilink Vocpro' },
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: () => import('../views/ForgotPasswordView.vue'),
    meta: { title: 'Lupa Kata Sandi - Agrilink Vocpro' },
  },
  // The backend sends people to these two paths, so keep them the same there
  {
    path: '/reset-password',
    name: 'reset-password',
    component: () => import('../views/ResetPasswordView.vue'),
    meta: { title: 'Kata Sandi Baru - Agrilink Vocpro' },
  },
  {
    path: '/google-redirect',
    name: 'google-redirect',
    component: () => import('../views/GoogleRedirectView.vue'),
    meta: { title: 'Masuk dengan Google - Agrilink Vocpro' },
  },

  // --- AUTHENTICATED ROUTES ---
  // All routes are now grouped under the /app prefix
  {
    path: '/app', // The new parent path
    component: AppLayout,
    redirect: '/app/dashboard', // Redirect to the new dashboard path
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard', // Becomes /app/dashboard
        name: 'dashboard',
        component: () => import('../views/DashboardView.vue'),
        meta: { title: 'Beranda - Agrilink Vocpro' },
      },
      {
        path: 'price-trend',
        name: 'price-trend',
        component: () => import('../views/PriceTrendView.vue'),
        meta: { title: 'Tren Harga - Agrilink Vocpro' }
      },
      {
        path: 'price-prediction',
        name: 'price-prediction',
        component: () => import('../views/PricePredictionView.vue'),
        meta: { title: 'Prediksi Harga - Agrilink Vocpro' },
      },
      {
        path: 'recommendations',
        name: 'recommendations',
        component: () => import('../views/RecommendationView.vue'),
        meta: { title: 'Rekomendasi - Agrilink Vocpro' },
      },
      {
        path: 'control-history', // Becomes /app/control-history
        name: 'control-history',
        component: () => import('../views/ControlHistoryView.vue'),
        meta: { title: 'Riwayat Kontrol - Agrilink Vocpro' },
      },
      {
        path: 'history', // Becomes /app/history
        name: 'history',
        component: () => import('../views/SensorHistoryView.vue'),
        meta: { title: 'Data Historis - Agrilink Vocpro' },
      },
      {
        path: 'batch', // Becomes /app/batch
        name: 'batch',
        component: () => import('../views/PlantingBatchView.vue'),
        meta: { title: 'Kelola Batch - Agrilink Vocpro' },
      },
      {
        path: 'automation',
        name: 'automation',
        component: () => import('../views/AutomationView.vue'),
        meta: { title: 'Otomatisasi - Agrilink Vocpro' },
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../views/ProfileView.vue'),
        meta: { title: 'Profil - Agrilink Vocpro' },
      },
      // --- ADMIN ONLY ROUTES ---
      // These are nested so they also use AppLayout
      {
        path: 'admin/plants',
        name: 'admin-plants',
        component: () => import('../views/admin/PlantView.vue'),
        meta: { title: 'Kelola Tanaman - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/fertilizers',
        name: 'admin-fertilizers',
        component: () => import('@/views/admin/FertilizerView.vue'),
        meta: { title: 'Kelola Pupuk - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/fertilizer-schedules',
        name: 'admin-fertilizer-schedules',
        component: () => import('../views/admin/FertilizerScheduleView.vue'),
        meta: { title: 'Jadwal Pemupukan - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/locations',
        name: 'admin-locations',
        component: () => import('../views/admin/LocationView.vue'),
        meta: { title: 'Kelola Lokasi - Agrilink Vocpro', requiresAdmin: true }
      },
      {
        path: 'admin/bed-locations',
        name: 'admin-bed-locations',
        component: () => import('../views/admin/BedLocationView.vue'),
        meta: { title: 'Kelola Lokasi Bedengan - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/actuator-types',
        name: 'admin-actuator-types',
        component: () => import('../views/admin/ActuatorTypeView.vue'),
        meta: { title: 'Kelola Tipe Aktuator - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/actuators',
        name: 'admin-actuators',
        component: () => import('../views/admin/ActuatorView.vue'),
        meta: { title: 'Kelola Aktuator - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'health-check',
        name: 'health-check',
        component: () => import('../views/admin/DeviceHealthView.vue'),
        meta: { title: 'Pemeriksaan Kesehatan Perangkat - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/users',
        name: 'admin-users',
        component: () => import('../views/admin/UserView.vue'),
        meta: { title: 'Kelola Pengguna - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/growth-parameters',
        name: 'admin-growth-parameters',
        component: () => import('../views/admin/PlantGrowthParameterView.vue'),
        meta: { title: 'Parameter Pertumbuhan - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/sensor-types',
        name: 'admin-sensor-types',
        component: () => import('../views/admin/SensorTypeView.vue'),
        meta: { title: 'Kelola Tipe Sensor - Agrilink Vocpro', requiresAdmin: true },
      },
      {
        path: 'admin/sensors',
        name: 'admin-sensors',
        component: () => import('../views/admin/SensorView.vue'),
        meta: { title: 'Kelola Sensor - Agrilink Vocpro', requiresAdmin: true },
      },
    ],
  },

  // --- ROOT REDIRECT ---
  // Redirects the base URL to the authenticated app section
  {
    path: '/',
    redirect: '/app',
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/app',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Navigation Guard
router.beforeEach((to, from, next) => {
  const loggedIn = localStorage.getItem('authToken')

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const requiresAdmin = to.matched.some((record) => record.meta.requiresAdmin)

  // If route requires auth and user is not logged in, redirect to login
  if (requiresAuth && !loggedIn) {
    next({ name: 'login' })
  }
  // If route is login/register and user IS logged in, redirect to dashboard
  else if (requiresAdmin && userRole.value !== 'Admin') {
    toast('Halaman ini hanya untuk Admin.', 'error')
    next({ name: 'dashboard' })
  }
  // Otherwise, allow navigation
  else {
    next()
  }
})

// Title Guard
router.afterEach((to) => {
  document.title = to.meta.title || 'Agrilink Vocpro'
})

export default router
