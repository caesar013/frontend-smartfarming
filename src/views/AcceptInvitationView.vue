<template>
  <div class="relative min-h-screen bg-gray-100">
    <img
      src="@/assets/login.jpg"
      alt="Latar Belakang"
      class="absolute inset-0 w-full h-full object-cover"
    />
    <div
      class="absolute inset-y-0 right-0 w-full md:w-1/2 lg:w-2/5 bg-white flex flex-col justify-center p-8 sm:p-12 shadow-2xl"
    >
      <div class="w-full max-w-md mx-auto">
        <div class="text-left mb-10">
          <h1 class="text-3xl lg:text-4xl font-bold text-gray-800">Atur Kata Sandi Anda</h1>
          <p class="text-gray-500 mt-2">
            Selamat datang! Silakan buat kata sandi untuk mengaktifkan akun Anda.
          </p>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center">
          <p class="text-gray-500">Memvalidasi token dan mengatur kata sandi...</p>
        </div>

        <!-- Error/Success Message Display -->
        <div
          v-if="message"
          :class="[
            'p-4 rounded-lg mb-4 text-center',
            messageType === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700',
          ]"
        >
          {{ message }}
        </div>

        <form @submit.prevent="setPassword" v-if="!isSuccess">
          <div class="mb-4 relative">
            <label for="password" class="block text-sm font-medium text-gray-700 mb-1"
              >Kata Sandi</label
            >
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="passwordForm.password"
              placeholder="Masukkan kata sandi baru Anda"
              class="password-input appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 top-6"
            >
              <svg
                v-if="showPassword"
                class="h-6 w-6 text-gray-500"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                ></path>
              </svg>
              <svg
                v-else
                class="h-6 w-6 text-gray-500"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.774 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.243 4.243l-4.243-4.243"
                />
              </svg>
            </button>
          </div>
          <div class="mb-6 relative">
            <label for="password_confirmation" class="block text-sm font-medium text-gray-700 mb-1"
              >Konfirmasi Kata Sandi</label
            >
            <input
              :type="showConfirmPassword ? 'text' : 'password'"
              id="password_confirmation"
              v-model="passwordForm.password_confirmation"
              placeholder="Konfirmasi kata sandi baru Anda"
              class="password-input appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
            <button
              type="button"
              @click="showConfirmPassword = !showConfirmPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 top-6"
            >
              <svg
                v-if="showConfirmPassword"
                class="h-6 w-6 text-gray-500"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                ></path>
              </svg>
              <svg
                v-else
                class="h-6 w-6 text-gray-500"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.774 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.243 4.243l-4.243-4.243"
                />
              </svg>
            </button>
          </div>

          <div class="flex flex-col items-center">
            <button
              type="submit"
              :disabled="isLoading || !token"
              class="bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition duration-300 disabled:bg-gray-400"
            >
              Atur Kata Sandi & Aktifkan Akun
            </button>
          </div>
        </form>

        <div v-if="isSuccess" class="text-center mt-6">
          <RouterLink to="/login" class="font-bold text-brand-primary hover:underline">
            Lanjutkan ke Halaman Login
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'

// --- STATE MANAGEMENT ---
const route = useRoute()

const isLoading = ref(false)
const message = ref('')
const messageType = ref('')
const isSuccess = ref(false)
const token = ref(null)

const passwordForm = ref({
  password: '',
  password_confirmation: '',
})
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// --- API HELPER ---
const apiFetch = async (endpoint, options = {}) => {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api${endpoint}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!response.ok) {
    const errorData = await response.json()
    const error = new Error(errorData.message || `Permintaan API gagal: ${response.statusText}`)
    error.errors = errorData.errors
    throw error
  }
  return response.json()
}

// --- ERROR HANDLING ---
const setFormError = (error) => {
  if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
    message.value = error.errors.map((e) => e.message).join('; ')
  } else {
    message.value = error.message
  }
  messageType.value = 'error'
  setTimeout(() => {
    message.value = ''
    messageType.value = ''
  }, 5000)
}

// --- LOGIC ---
const setPassword = async () => {
  if (passwordForm.value.password !== passwordForm.value.password_confirmation) {
    setFormError({ message: 'Kata sandi tidak cocok.' })
    return
  }

  isLoading.value = true
  message.value = ''
  messageType.value = ''

  try {
    const payload = {
      password: passwordForm.value.password,
      password_confirmation: passwordForm.value.password_confirmation,
    }

    await apiFetch(`/accept-invitation?token=${token.value}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    message.value = 'Akun Anda telah berhasil diaktifkan! Anda sekarang dapat login.'
    messageType.value = 'success'
    isSuccess.value = true
  } catch (error) {
    setFormError(error)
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
    message.value =
      'Token undangan tidak ada atau tidak valid. Silakan periksa tautan di email Anda.'
    messageType.value = 'error'
  }
})
</script>

<style scoped>
.password-input::-ms-reveal,
.password-input::-ms-clear {
  display: none;
}
.password-input::-webkit-reveal,
.password-input::-webkit-clear-button {
  display: none !important;
}
</style>
