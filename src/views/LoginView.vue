<template>
  <AuthLayout title="Selamat Datang Kembali!" :error-message="errorMessage" hide-login-link>
    <form @submit.prevent="handleLogin">
      <div class="mb-4">
        <label for="email" class="label">Alamat Email</label>
        <input
          type="email"
          id="email"
          v-model="email"
          autocomplete="username"
          class="input"
          required
        />
      </div>
      <div class="mb-4">
        <label for="password" class="label">Kata Sandi</label>
        <PasswordInput id="password" v-model="password" autocomplete="current-password" required />
      </div>
      <div class="mb-6 flex flex-wrap items-center justify-between gap-2">
        <label for="rememberMe" class="label mb-0 inline-flex min-h-[2.5rem] items-center gap-2">
          <input
            type="checkbox"
            id="rememberMe"
            v-model="rememberMe"
            class="h-5 w-5 accent-brand-primary"
          />
          Ingat Saya
        </label>
        <RouterLink
          to="/forgot-password"
          class="text-sm font-bold text-gray-600 hover:text-brand-primary"
        >
          Lupa kata sandi?
        </RouterLink>
      </div>
      <button type="submit" :disabled="isLoading" class="btn btn-primary w-full">
        {{ isLoading ? 'Masuk...' : 'Masuk' }}
      </button>
      <!-- btn-secondary only has an :enabled hover, which a link never matches -->
      <a
        :href="`${API_URL}/auth/google/redirect`"
        class="btn btn-secondary mt-3 w-full hover:bg-gray-100"
      >
        Masuk dengan Google
      </a>
      <div class="mt-4 text-center">
        <RouterLink to="/register" class="text-sm font-bold text-gray-600 hover:text-brand-primary">
          Belum punya akun? Daftar di sini
        </RouterLink>
      </div>
    </form>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'
import { API_URL, request } from '@/lib/api'

const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const rememberMe = ref(false)

const router = useRouter()

const handleLogin = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const credentials = btoa(`${email.value}:${password.value}`)
    const res = await request('/auth/login', {
      method: 'POST',
      headers: { Authorization: `Basic ${credentials}` },
      body: JSON.stringify({
        remember_me: rememberMe.value,
      }),
    })

    localStorage.setItem('authToken', res.data.token)
    router.push('/app/dashboard')
  } catch (error) {
    errorMessage.value = error.message
    console.error('Login gagal:', error)
  } finally {
    isLoading.value = false
  }
}
</script>
