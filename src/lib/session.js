import { computed, ref } from 'vue'

export const userRole = ref(localStorage.getItem('userRole'))
export const isAdmin = computed(() => userRole.value === 'Admin')

export const clearSession = () => {
  localStorage.removeItem('authToken')
  localStorage.removeItem('userRole')
  localStorage.removeItem('userId')
  userRole.value = null
}
