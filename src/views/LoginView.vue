<template>
  <div class="flex min-h-screen">
    <!-- Left Panel: Image and Logo -->
    <img
      src="@/assets/login.jpg"
      alt="Login Image"
      class="absolute inset-0 w-full h-full object-cover"
    />

    <!-- Right Panel: Login Form -->
    <div
      class="absolute inset-y-0 right-0 w-full md:w-1/2 lg:w-2/5 bg-white flex flex-col justify-between p-8 sm:p-12 shadow-2xl overflow-y-auto"
    >
      <!-- Form container -->
      <div class="w-full max-w-md mx-auto my-auto">
        <div class="text-left mb-10">
          <h1 class="text-3xl lg:text-4xl font-bold text-gray-800">Welcome Back!</h1>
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
              placeholder="Email address"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
          </div>
          <div class="mb-6 relative">
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="password"
              placeholder="Password"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
            >
              <!-- Toggle password visibility -->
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
          <div class="mb-8">
            <label class="inline-flex items-center">
              <input
                type="checkbox"
                v-model="rememberMe"
                class="form-checkbox h-5 w-5 text-brand-primary border-gray-300 rounded focus:ring-brand-primary"
              />
              <span class="ml-2 text-gray-700">Remember Me</span>
            </label>
          </div>
          <div class="flex flex-col items-center">
            <button
              type="submit"
              :disabled="isLoading"
              class="bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition duration-300 disabled:bg-gray-400"
            >
              <span v-if="isLoading">Signing In...</span>
              <span v-else>SIGN IN</span>
            </button>
            <!-- Changed <a> to <RouterLink> -->
            <RouterLink
              to="/register"
              class="inline-block align-baseline font-bold text-sm text-gray-500 hover:text-brand-primary mt-4"
            >
              Register here
            </RouterLink>
          </div>
        </form>
      </div>

      <!-- Footer -->
      <div class="text-center text-gray-500 text-xs mt-8">
        <p>&copy;2025 Agrilink</p>
        <p>Powered by Politeknik Negeri Malang</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'

// Reactive variables for form inputs, loading state, and error messages
const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const rememberMe = ref('')
const showPassword = ref(false) // State for password visibility

// Get the router instance to redirect the user after successful login
const router = useRouter()

// Handles the login form submission
const handleLogin = async () => {
  // Reset state before the API call
  isLoading.value = true
  errorMessage.value = ''

  try {
    // Encode the email and password for basic auth
    const credentials = btoa(`${email.value}:${password.value}`)
    // Make a POST request to your login endpoint
    const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${credentials}`, // Use Basic Auth
      },
      body: JSON.stringify({
        remember_me: rememberMe.value,
      }),
    })

    // Parse the JSON response from the server
    const res = await response.json()

    // Check if the request was successful
    if (!response.ok) {
      // If the server returns an error, display it
      throw new Error(res.message || 'An error occurred during login.')
    }

    // --- SUCCESS ---
    // Here you would typically save the auth token (e.g., in localStorage)
    localStorage.setItem('authToken', res.data.token)
    console.log('Login successful and token saved!')

    // Redirect to a protected route, like a dashboard
    router.push('/app/dashboard')
  } catch (error) {
    // --- ERROR ---
    // If an error occurs, display it to the user
    console.error('Login failed:', error)
    errorMessage.value = error.message
  } finally {
    // This runs whether the request succeeded or failed
    // Set loading back to false
    isLoading.value = false
  }
}
</script>

<style scoped>
/* We can keep this empty as Tailwind is handling all the styles */
</style>
