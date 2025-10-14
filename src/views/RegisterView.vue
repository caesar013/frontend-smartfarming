<template>
  <!-- Main container with relative positioning -->
  <div class="relative min-h-screen bg-gray-100">
    <!-- Full-screen background image -->
    <img
      src="@/assets/login.jpg"
      alt="Background"
      class="absolute inset-0 w-full h-full object-cover"
    />

    <!-- Form Panel on the right -->
    <div
      class="absolute inset-y-0 right-0 w-full md:w-1/2 lg:w-2/5 bg-white flex flex-col justify-between p-8 sm:p-12 shadow-2xl overflow-y-auto"
    >
      <!-- Vertically centered form content -->
      <div class="w-full max-w-md mx-auto my-auto">
        <div class="text-left mb-10">
          <h1 class="text-3xl lg:text-4xl font-bold text-gray-800">Buat Akun</h1>
          <p class="text-gray-500 mt-2">Bergabunglah bersama kami dan mulai perjalanan Anda!</p>
        </div>
        <form @submit.prevent="handleRegister">
          <!-- Error Message Display -->
          <div
            v-if="errorMessage"
            class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
            role="alert"
          >
            <span class="block sm:inline">{{ errorMessage }}</span>
          </div>

          <div class="mb-4">
            <input
              type="text"
              id="username"
              v-model="username"
              placeholder="Nama Pengguna"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
          </div>
          <div class="mb-4">
            <input
              type="text"
              id="fullname"
              v-model="fullname"
              placeholder="Nama Lengkap"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
          </div>
          <div class="mb-4">
            <input
              type="email"
              id="email"
              v-model="email"
              placeholder="Alamat Email"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
          </div>
          <div class="mb-4 relative">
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
              <svg
                v-if="!showPassword"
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
            <input
              :type="showConfirmPassword ? 'text' : 'password'"
              id="password_confirmation"
              v-model="password_confirmation"
              placeholder="Konfirmasi Kata Sandi"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
            <button
              type="button"
              @click="showConfirmPassword = !showConfirmPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
            >
              <svg
                v-if="!showConfirmPassword"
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
              :disabled="isLoading"
              class="bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition duration-300 disabled:bg-gray-400"
            >
              <span v-if="isLoading">Membuat Akun...</span>
              <span v-else>DAFTAR</span>
            </button>
            <RouterLink
              to="/login"
              class="inline-block align-baseline font-bold text-sm text-gray-500 hover:text-brand-primary mt-4"
            >
              Sudah punya akun? Masuk di sini
            </RouterLink>
          </div>
        </form>
      </div>

      <!-- Footer -->
      <div class="text-center text-gray-500 text-xs mt-8 flex-shrink-0">
        <p>&copy;2025 Agrilink</p>
        <p>Didukung oleh Politeknik Negeri Malang</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

// Reactive variables for registration form
const username = ref('')
const fullname = ref('')
const email = ref('')
const password = ref('')
const password_confirmation = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const router = useRouter()

// --- ERROR HANDLING ---
const setFormError = (error) => {
  if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
    errorMessage.value = error.errors.map((e) => e.message).join('; ')
  } else {
    errorMessage.value = error.message
  }
  setTimeout(() => {
    errorMessage.value = ''
  }, 5000)
}

// Handles the registration form submission
const handleRegister = async () => {
  isLoading.value = true
  errorMessage.value = ''

  if (password.value !== password_confirmation.value) {
    setFormError({ message: 'Kata sandi tidak cocok.' })
    isLoading.value = false
    return
  }

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        username: username.value,
        fullname: fullname.value,
        email: email.value,
        password: password.value,
        password_confirmation: password_confirmation.value,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      const error = new Error(data.message || 'Terjadi kesalahan saat registrasi.')
      error.errors = data.errors
      throw error
    }

    alert('Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi akun.')
    router.push('/login')
  } catch (error) {
    setFormError(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* Scoped styles can be added here if needed */
</style>
