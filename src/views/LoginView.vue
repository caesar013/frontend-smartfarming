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
          <div class="mb-6">
            <input
              type="password"
              id="password"
              v-model="password"
              placeholder="Password"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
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
    const response = await fetch('http://localhost:3333/auth/login', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${credentials}`, // Use Basic Auth
      },
      body: JSON.stringify({
        remember_me : rememberMe.value,
      })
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
    router.push('/dashboard')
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
