<template>
  <AuthLayout
    title="Buat Kata Sandi Baru"
    :error-message="errorMessage"
    :success-message="successMessage"
  >
    <form v-if="token && !successMessage" @submit.prevent="resetPassword">
      <div class="mb-4">
        <label for="password" class="label">Kata Sandi Baru</label>
        <PasswordInput
          id="password"
          v-model="password"
          autocomplete="new-password"
          minlength="8"
          aria-describedby="passwordHint"
          required
        />
        <p id="passwordHint" class="hint">Minimal 8 karakter.</p>
      </div>
      <div class="mb-6">
        <label for="confirmation" class="label">Konfirmasi Kata Sandi Baru</label>
        <PasswordInput
          id="confirmation"
          v-model="confirmation"
          autocomplete="new-password"
          minlength="8"
          :aria-invalid="mismatch"
          :aria-describedby="mismatch ? 'confirmationError' : undefined"
          required
        />
        <p v-if="mismatch" id="confirmationError" class="mt-1 text-sm text-red-700" role="alert">
          Kata sandi tidak cocok.
        </p>
      </div>
      <button type="submit" :disabled="isLoading" class="btn btn-primary w-full">
        {{ isLoading ? 'Menyimpan...' : 'Simpan Kata Sandi' }}
      </button>
    </form>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'
import { request } from '@/lib/api'

const { token } = useRoute().query
const password = ref('')
const confirmation = ref('')
const isLoading = ref(false)
const errorMessage = ref(token ? '' : 'Tautan tidak valid. Silakan minta tautan baru.')
const successMessage = ref('')
const mismatch = ref(false)

const resetPassword = async () => {
  errorMessage.value = ''
  mismatch.value = password.value !== confirmation.value
  if (mismatch.value) return
  isLoading.value = true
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
