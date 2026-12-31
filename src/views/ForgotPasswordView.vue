<template>
  <AuthLayout
    title="Lupa Kata Sandi"
    subtitle="Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru."
    :error-message="errorMessage"
    :success-message="successMessage"
  >
    <form v-if="!successMessage" @submit.prevent="sendLink">
      <div class="mb-6">
        <label for="email" class="label">Alamat Email</label>
        <input
          type="email"
          id="email"
          v-model="email"
          autocomplete="email"
          class="input"
          required
        />
      </div>
      <button type="submit" :disabled="isLoading" class="btn btn-primary w-full">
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
