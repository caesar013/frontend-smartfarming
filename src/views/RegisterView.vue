<template>
  <AuthLayout
    title="Buat Akun"
    subtitle="Bergabunglah bersama kami dan mulai perjalanan Anda!"
    :error-message="errorMessage"
    hide-login-link
  >
    <form @submit.prevent="handleRegister">
      <div class="mb-4">
        <label for="username" class="label">Nama Pengguna</label>
        <input
          type="text"
          id="username"
          v-model="username"
          autocomplete="username"
          class="input"
          required
        />
      </div>
      <div class="mb-4">
        <label for="fullname" class="label">Nama Lengkap</label>
        <input
          type="text"
          id="fullname"
          v-model="fullname"
          autocomplete="name"
          class="input"
          required
        />
      </div>
      <div class="mb-4">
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
      <div class="mb-4">
        <label for="password" class="label">Kata Sandi</label>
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
        <label for="password_confirmation" class="label">Konfirmasi Kata Sandi</label>
        <PasswordInput
          id="password_confirmation"
          v-model="password_confirmation"
          autocomplete="new-password"
          :aria-invalid="mismatch"
          :aria-describedby="mismatch ? 'confirmationError' : undefined"
          required
        />
        <p v-if="mismatch" id="confirmationError" class="mt-1 text-sm text-red-700" role="alert">
          Kata sandi tidak cocok.
        </p>
      </div>

      <button type="submit" :disabled="isLoading" class="btn btn-primary w-full">
        {{ isLoading ? 'Membuat Akun...' : 'Daftar' }}
      </button>
      <div class="mt-4 text-center">
        <RouterLink to="/login" class="text-sm font-bold text-gray-600 hover:text-brand-primary">
          Sudah punya akun? Masuk di sini
        </RouterLink>
      </div>
    </form>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'
import { request } from '@/lib/api'
import { toast } from '@/lib/toast'

// Reactive variables for registration form
const username = ref('')
const fullname = ref('')
const email = ref('')
const password = ref('')
const password_confirmation = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const mismatch = ref(false)

const router = useRouter()

// Handles the registration form submission
const handleRegister = async () => {
  errorMessage.value = ''
  mismatch.value = password.value !== password_confirmation.value
  if (mismatch.value) return
  isLoading.value = true

  try {
    await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: username.value,
        fullname: fullname.value,
        email: email.value,
        password: password.value,
        password_confirmation: password_confirmation.value,
      }),
    })

    toast('Pendaftaran berhasil! Silakan masuk.')
    router.push('/login')
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>
