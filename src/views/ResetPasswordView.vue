<template>
  <AuthLayout
    title="Buat Kata Sandi Baru"
    subtitle="Minimal 8 karakter."
    :error-message="errorMessage"
    :success-message="successMessage"
  >
    <form v-if="token && !successMessage" @submit.prevent="resetPassword">
      <div class="mb-6">
        <input
          type="password"
          id="password"
          v-model="password"
          placeholder="Kata Sandi Baru"
          aria-label="Kata Sandi Baru"
          autocomplete="new-password"
          minlength="8"
          class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
          required
        />
      </div>
      <div class="mb-6">
        <input
          type="password"
          id="confirmation"
          v-model="confirmation"
          placeholder="Konfirmasi Kata Sandi Baru"
          aria-label="Konfirmasi Kata Sandi Baru"
          autocomplete="new-password"
          minlength="8"
          class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
          required
        />
      </div>
      <button
        type="submit"
        :disabled="isLoading"
        class="bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition duration-300 disabled:bg-gray-400"
      >
        {{ isLoading ? 'Menyimpan...' : 'Simpan Kata Sandi' }}
      </button>
    </form>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { request } from '@/lib/api'

const { token } = useRoute().query
const password = ref('')
const confirmation = ref('')
const isLoading = ref(false)
const errorMessage = ref(token ? '' : 'Tautan tidak valid. Silakan minta tautan baru.')
const successMessage = ref('')

const resetPassword = async () => {
  if (password.value !== confirmation.value) {
    errorMessage.value = 'Kata sandi tidak cocok.'
    return
  }
  isLoading.value = true
  errorMessage.value = ''
  try {
    await request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password: password.value }),
    })
    successMessage.value = 'Kata sandi berhasil diubah. Silakan masuk.'
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>
