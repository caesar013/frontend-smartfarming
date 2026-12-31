<template>
  <div class="auth-bg flex min-h-screen justify-end bg-gray-100">
    <div class="flex w-full min-w-0 flex-col bg-white p-8 shadow-2xl sm:p-12 md:w-1/2 lg:w-2/5">
      <!-- my-auto, not justify-center: a form taller than the screen must not lose its top -->
      <main class="mx-auto my-auto w-full max-w-md">
        <h1 class="text-3xl font-bold text-gray-800 lg:text-4xl">{{ title }}</h1>
        <p v-if="subtitle" class="mt-2 text-gray-600">{{ subtitle }}</p>
        <div class="mt-8">
          <AlertBox v-if="errorMessage" class="mb-4">{{ errorMessage }}</AlertBox>
          <AlertBox v-if="successMessage" type="success" class="mb-4">{{
            successMessage
          }}</AlertBox>
          <slot />
        </div>
        <div v-if="!hideLoginLink" class="mt-6 text-center">
          <RouterLink to="/login" class="text-sm font-bold text-gray-600 hover:text-brand-primary">
            Ke Halaman Login
          </RouterLink>
        </div>
      </main>

      <footer class="mt-8 text-center text-xs text-gray-600">
        <p>&copy;2025 Agrilink Vocpro</p>
        <p>Didukung oleh Politeknik Negeri Malang</p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import AlertBox from '@/components/ui/AlertBox.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  errorMessage: { type: String, default: '' },
  successMessage: { type: String, default: '' },
  hideLoginLink: { type: Boolean, default: false },
})
</script>

<style scoped>
/* Only from md up: on phones the panel covers the photo, so it is never downloaded */
@media (min-width: 768px) {
  .auth-bg {
    background-image: url('@/assets/login.jpg');
    background-position: center;
    background-size: cover;
  }
}
</style>
