<template>
  <div class="flex min-h-screen">
    <!-- Left Panel: Image and Logo -->
    <img
      src="@/assets/login.jpg"
      alt="Gambar Latar"
      class="absolute inset-0 w-full h-full object-cover"
    />

    <!-- Right Panel: Login Form -->
    <div
      class="absolute inset-y-0 right-0 w-full md:w-1/2 lg:w-2/5 bg-white flex flex-col justify-between p-8 sm:p-12 shadow-2xl overflow-y-auto"
    >
      <!-- Form container -->
      <div class="w-full max-w-md mx-auto my-auto">
        <div class="text-left mb-10">
          <h1 class="text-3xl lg:text-4xl font-bold text-gray-800">Selamat Datang Kembali!</h1>
        </div>
        <form @submit.prevent="handleLogin">
          <!-- Error Message Display -->
          <div
            v-if="errorMessage"
            class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
            role="alert"
          >
            <span class="block sm:inline">{{ errorMessage }}</span>
          </div>
          <div class="mb-6">
            <input
              type="email"
              id="email"
              v-model="email"
              placeholder="Alamat Email"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
          </div>
          <div class="mb-6 relative">
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="password"
              placeholder="Kata Sandi"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
            >
              <!-- Show/Hide Password Button -->
              <svg
                v-if="!showPassword"
                class="h-6 w-6 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a10.05 10.05 0 013.543-5.175M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                ></path>
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M2.066 2.066L21.934 21.934"
                ></path>
              </svg>
              <svg
                v-else
                class="h-6 w-6 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                ></path>
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                ></path>
              </svg>
            </button>
          </div>
          <div class="mb-8 flex justify-between items-center">
            <label class="inline-flex items-center">
              <input
                type="checkbox"
                v-model="rememberMe"
                class="form-checkbox h-5 w-5 text-brand-primary border-gray-300 rounded focus:ring-brand-primary"
              />
              <span class="ml-2 text-gray-700">Ingat Saya</span>
            </label>
            <RouterLink
              to="/forgot-password"
              class="text-sm font-bold text-gray-500 hover:text-brand-primary"
            >
              Lupa kata sandi?
            </RouterLink>
          </div>
          <div class="flex flex-col items-center">
            <button
              type="submit"
              :disabled="isLoading"
              class="bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition duration-300 disabled:bg-gray-400"
            >
              <span v-if="isLoading">Masuk...</span>
              <span v-else>MASUK</span>
            </button>
            <a
              :href="`${API_URL}/auth/google/redirect`"
              class="mt-3 py-3 px-6 w-full text-center font-bold text-gray-700 border-2 border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Masuk dengan Google
            </a>
            <RouterLink
              to="/register"
              class="inline-block align-baseline font-bold text-sm text-gray-500 hover:text-brand-primary mt-4"
            >
              Daftar di sini
            </RouterLink>
          </div>
        </form>
      </div>

      <!-- Footer -->
      <div class="text-center text-gray-500 text-xs mt-8">
        <p>&copy;2025 Agrilink</p>
        <p>Didukung oleh Politeknik Negeri Malang</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { API_URL, request } from '@/lib/api'

const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)

const router = useRouter()

const setErrorMessage = (message) => {
  errorMessage.value = message
  setTimeout(() => {
    errorMessage.value = ''
  }, 5000)
}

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
    setErrorMessage(error.message)
    console.error('Login gagal:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* Menghilangkan panah di input number (jika ada) */
input[type='number']::-webkit-inner-spin-button,
input[type='number']::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type='number'] {
  -moz-appearance: textfield;
  appearance: textfield;
}
</style>
