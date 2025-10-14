import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '../layouts/AppLayout.vue'

const routes = [
  // --- PUBLIC ROUTES ---
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: 'Login - Agrilink Vocpro' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: { title: 'Register - Agrilink Vocpro' },
  },
  {
    path: '/accept-invitation',
    name: 'accept-invitation',
    component: () => import('../views/AcceptInvitationView.vue'),
    meta: { title: 'Accept Invitation - Agrilink Vocpro' },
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
        meta: { title: 'Dashboard - Agrilink Vocpro' },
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
        meta: { title: 'Automation - Agrilink Vocpro' },
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../views/ProfileView.vue'),
        meta: { title: 'My Profile - Agrilink Vocpro' },
      },
      // --- ADMIN ONLY ROUTES ---
      // These are nested so they also use AppLayout
      {
        path: 'admin/plants',
        name: 'admin-plants',
        component: () => import('../views/admin/PlantView.vue'),
        meta: { title: 'Manage Plants', requiresAdmin: true }, // Mark as admin-only
      },
      {
        path: '/app/admin/fertilizers',
        name: 'admin-fertilizers',
        component: () => import('@/views/admin/FertilizerView.vue'), // We will create this next
      },
      // {
      //   path: '/app/admin/fertilizer-schedules',
      //   name: 'admin-fertilizer-schedules',
      //   component: () => import('@/views/admin/FertilizerScheduleView.vue'), // We'll create this later
      // },
      {
        path: 'admin/locations',
        name: 'admin-locations',
        component: () => import('../views/admin/BedLocationView.vue'),
        meta: { title: 'Manage Locations', requiresAdmin: true },
      },
      {
        path: 'admin/actuator-types',
        name: 'admin-actuator-types',
        component: () => import('../views/admin/ActuatorTypeView.vue'),
        meta: { title: 'Manage Actuator Types', requiresAdmin: true },
      },
      {
        path: 'admin/actuators',
        name: 'admin-actuators',
        component: () => import('../views/admin/ActuatorView.vue'),
        meta: { title: 'Manage Actuators', requiresAdmin: true },
      },
      {
        path: 'health-check',
        name: 'health-check',
        component: () => import('../views/admin/DeviceHealthView.vue'),
        meta: { title: 'Device Health Check - Agrilink Vocpro' },
      },
      {
        path: 'admin/users',
        name: 'admin-users',
        component: () => import('../views/admin/UserView.vue'),
        meta: { title: 'Manage Users', requiresAdmin: true },
      },
      {
        path: 'admin/growth-parameters',
        name: 'admin-growth-parameters',
        component: () => import('../views/admin/PlantGrowthParameterView.vue'),
        meta: { title: 'Growth Parameters', requiresAdmin: true },
      },
      {
        path: 'admin/sensor-types',
        name: 'admin-sensor-types',
        component: () => import('../views/admin/SensorTypeView.vue'),
        meta: { title: 'Manage Sensor Types', requiresAdmin: true },
      },
      {
        path: 'admin/sensors',
        name: 'admin-sensors',
        component: () => import('../views/admin/SensorView.vue'),
        meta: { title: 'Manage Sensors', requiresAdmin: true },
      },
    ],
  },

  // --- ROOT REDIRECT ---
  // Redirects the base URL to the authenticated app section
  {
    path: '/',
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
  const userRole = localStorage.getItem('userRole') // Default to 'user' if not set

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const requiresAdmin = to.matched.some((record) => record.meta.requiresAdmin)

  // If route requires auth and user is not logged in, redirect to login
  if (requiresAuth && !loggedIn) {
    next({ name: 'login' })
  }
  // If route is login/register and user IS logged in, redirect to dashboard
  else if (requiresAdmin && userRole !== 'Admin') {
    alert('You are not authorized to access this page.')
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
