import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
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
  ],
})

// This navigation guard will run before each route change
router.beforeEach((to, from, next) => {
  // Get the title from the route's meta field, or use a default title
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

  next()
})

export default router
