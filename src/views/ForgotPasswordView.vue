<template>
  <AuthLayout
    title="Lupa Kata Sandi"
    subtitle="Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru."
    :error-message="errorMessage"
    :success-message="successMessage"
  >
    <form v-if="!successMessage" @submit.prevent="sendLink">
      <div class="mb-6">
        <input
          type="email"
          id="email"
          v-model="email"
          placeholder="Alamat Email"
          aria-label="Alamat Email"
          class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
          required
        />
      </div>
      <button
        type="submit"
        :disabled="isLoading"
        class="bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition duration-300 disabled:bg-gray-400"
      >
        {{ isLoading ? 'Mengirim...' : 'Kirim Tautan' }}
      </button>
    </form>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { request } from '@/lib/api'

const email = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const sendLink = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    await request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ credential: email.value }),
    })
    successMessage.value = 'Tautan sudah dikirim. Silakan periksa email Anda.'
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>
