<template>
  <AuthLayout
    title="Masuk dengan Google"
    :subtitle="errorMessage ? '' : 'Sedang masuk...'"
    :error-message="errorMessage"
  />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { request } from '@/lib/api'

const route = useRoute()
const router = useRouter()
const errorMessage = ref('')

onMounted(async () => {
  try {
    // The code works once, within 60 seconds
    const { data } = await request('/auth/google/token', {
      method: 'POST',
      body: JSON.stringify({ code: route.query.code }),
    })
    localStorage.setItem('authToken', data.token)
    router.replace('/app/dashboard')
  } catch (error) {
    errorMessage.value = error.message
  }
})
</script>
