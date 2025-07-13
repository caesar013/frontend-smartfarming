import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import AppLayout from '@/layouts/AppLayout.vue'
import DashboardView from '@/views/DashboardView.vue'

const routes = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: {
      title: 'Login - Agrilink Vocpro',
    },
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: {
      title: 'Register - Agrilink Vocpro',
    },
  },
  // Authenticated routes
  {
    path: '/dashboard',
    component: AppLayout, // Use the layout for all child routes
    meta: { requiresAuth: true }, // This meta field marks routes that need authentication
    children: [
      {
        path: '', // Default child route for /dashboard
        name: 'dashboard',
        component: DashboardView,
        meta: {
          title: 'Dashboard - Agrilink Vocpro',
        },
      },
      // You can add other authenticated routes here later
      // {
      //   path: '/history',
      //   name: 'history',
      //   component: () => import('../views/HistoryView.vue'),
      //   meta: { title: 'History - Agrilink Vocpro' }
      // }
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// This navigation guard will run before each route change
router.beforeEach((to, from, next) => {
  const loggedIn = localStorage.getItem('authToken')

  if (to.matched.some((record) => record.meta.requiresAuth)) {
    // If the route requires authentication and the user is not logged in
    if (!loggedIn) {
      // Redirect to the login page
      next({ name: 'login' })
    } else {
      // User is authenticated, proceed to the route
      next()
    }
  } else {
    // If the route does not require authentication, proceed to the route
    next()
  }

  // Update page title
  const nearestWithTitle = to.matched
    .slice()
    .reverse()
    .find((r) => r.meta && r.meta.title)

  if (nearestWithTitle) {
    document.title = nearestWithTitle.meta.title
  } else {
    // Set a default title if the route doesn't have one
    document.title = 'Agrilink Vocpro'
  }
})

export default router
