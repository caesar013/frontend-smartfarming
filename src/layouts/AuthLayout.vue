<template>
  <div class="relative min-h-screen bg-gray-100">
    <img
      src="@/assets/login.jpg"
      alt="Gambar Latar"
      class="absolute inset-0 w-full h-full object-cover"
    />
    <div
      class="absolute inset-y-0 right-0 w-full md:w-1/2 lg:w-2/5 bg-white flex flex-col justify-center p-8 sm:p-12 shadow-2xl overflow-y-auto"
    >
      <div class="w-full max-w-md mx-auto">
        <h1 class="text-3xl lg:text-4xl font-bold text-gray-800">{{ title }}</h1>
        <p class="text-gray-500 mt-2 mb-10">{{ subtitle }}</p>
        <div
          v-if="errorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4"
          role="alert"
        >
          {{ errorMessage }}
        </div>
        <div
          v-if="successMessage"
          class="bg-green-100 border border-green-400 text-green-800 px-4 py-3 rounded-lg mb-4"
          role="status"
        >
          {{ successMessage }}
        </div>
        <slot />
        <div class="text-center mt-6">
          <RouterLink to="/login" class="font-bold text-sm text-gray-500 hover:text-brand-primary">
            Ke Halaman Login
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  errorMessage: { type: String, default: '' },
  successMessage: { type: String, default: '' },
})
</script>
