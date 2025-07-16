<template>
  <div class="relative min-h-screen bg-gray-100">
    <img
      src="@/assets/logo.png"
      alt="Background"
      class="absolute inset-0 w-full h-full object-cover"
    />
    <div
      class="absolute inset-y-0 right-0 w-full md:w-1/2 lg:w-2/5 bg-white flex flex-col justify-center p-8 sm:p-12 shadow-2xl"
    >
      <div class="w-full max-w-md mx-auto">
        <div class="text-left mb-10">
          <h1 class="text-3xl lg:text-4xl font-bold text-gray-800">Set Your Password</h1>
          <p class="text-gray-500 mt-2">
            Welcome! Please create a password to activate your account.
          </p>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center">
          <p class="text-gray-500">Validating token and setting password...</p>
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
              >Password</label
            >
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="passwordForm.password"
              placeholder="Enter your new password"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
          </div>
          <div class="mb-6 relative">
            <label for="password_confirmation" class="block text-sm font-medium text-gray-700 mb-1"
              >Confirm Password</label
            >
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password_confirmation"
              v-model="passwordForm.password_confirmation"
              placeholder="Confirm your new password"
              class="appearance-none border-2 border-gray-200 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-brand-primary"
              required
            />
          </div>

          <div class="flex flex-col items-center">
            <button
              type="submit"
              :disabled="isLoading || !token"
              class="bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition duration-300 disabled:bg-gray-400"
            >
              Set Password & Activate Account
            </button>
          </div>
        </form>

        <div v-if="isSuccess" class="text-center mt-6">
          <RouterLink to="/login" class="font-bold text-brand-primary hover:underline">
            Proceed to Login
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
const messageType = ref('') // 'success' or 'error'
const isSuccess = ref(false)
const token = ref(null)

const passwordForm = ref({
  password: '',
  password_confirmation: '',
})
const showPassword = ref(false)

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
    const error = new Error(errorData.message || `API request failed: ${response.statusText}`)
    error.errors = errorData.errors // Attach validation errors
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
    message.value = 'Passwords do not match.'
    messageType.value = 'error'
    setTimeout(() => {
      message.value = ''
    }, 5000)
    return
  }

  isLoading.value = true
  message.value = ''
  messageType.value = ''

  try {
    const payload = {
      token: token.value,
      password: passwordForm.value.password,
      password_confirmation: passwordForm.value.password_confirmation,
    }

    await apiFetch('/accept-invitation', {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    message.value = 'Your account has been activated successfully! You can now log in.'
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
    message.value = 'Invitation token is missing or invalid. Please check the link in your email.'
    messageType.value = 'error'
  }
})
</script>
