<template>
  <AuthLayout
    title="Atur Kata Sandi Anda"
    subtitle="Selamat datang! Silakan buat kata sandi untuk mengaktifkan akun Anda."
    :error-message="errorMessage"
    :success-message="successMessage"
    hide-login-link
  >
    <!-- Loading State -->
    <p v-if="isLoading" class="mb-4 text-center text-gray-600" role="status">
      Memvalidasi token dan mengatur kata sandi...
    </p>

    <form v-if="!successMessage" @submit.prevent="setPassword">
      <div class="mb-4">
        <label for="password" class="label">Kata Sandi</label>
        <PasswordInput
          id="password"
          v-model="passwordForm.password"
          placeholder="Masukkan kata sandi baru Anda"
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
          v-model="passwordForm.password_confirmation"
          placeholder="Konfirmasi kata sandi baru Anda"
          autocomplete="new-password"
          :aria-invalid="mismatch"
          :aria-describedby="mismatch ? 'confirmationError' : undefined"
          required
        />
        <p v-if="mismatch" id="confirmationError" class="mt-1 text-sm text-red-700" role="alert">
          Kata sandi tidak cocok.
        </p>
      </div>

      <button type="submit" :disabled="isLoading || !token" class="btn btn-primary w-full">
        {{ isLoading ? 'Memproses...' : 'Atur Kata Sandi & Aktifkan Akun' }}
      </button>
    </form>

    <div v-else class="mt-6 text-center">
      <RouterLink to="/login" class="font-bold text-brand-primary hover:underline">
        Lanjutkan ke Halaman Login
      </RouterLink>
    </div>
  </AuthLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'
import { apiFetch } from '@/lib/api'

// --- STATE MANAGEMENT ---
const route = useRoute()

const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const mismatch = ref(false)
const token = ref(null)

const passwordForm = ref({
  password: '',
  password_confirmation: '',
})

// --- LOGIC ---
const setPassword = async () => {
  errorMessage.value = ''
  mismatch.value = passwordForm.value.password !== passwordForm.value.password_confirmation
  if (mismatch.value) return

  isLoading.value = true

  try {
    const payload = {
      password: passwordForm.value.password,
      password_confirmation: passwordForm.value.password_confirmation,
    }

    await apiFetch(`/accept-invitation?token=${token.value}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    successMessage.value = 'Akun Anda telah berhasil diaktifkan! Anda sekarang dapat login.'
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- LIFECYCLE ---
onMounted(() => {
  const urlToken = route.query.token
  if (urlToken) {
    token.value = urlToken
  } else {
    errorMessage.value =
      'Token undangan tidak ada atau tidak valid. Silakan periksa tautan di email Anda.'
  }
})
</script>
