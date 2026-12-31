<template>
  <div
    :class="[
      'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
      type === 'success'
        ? 'border-green-300 bg-green-50 text-green-900'
        : 'border-red-300 bg-red-50 text-red-900',
    ]"
    :role="type === 'success' ? 'status' : 'alert'"
  >
    <AppIcon :name="type === 'success' ? 'check-circle' : 'exclamation'" class="h-5 w-5" />
    <div class="min-w-0 flex-1 break-words"><slot /></div>
    <button v-if="retry" type="button" class="font-semibold underline" @click="retry()">
      Coba lagi
    </button>
  </div>
</template>

<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  type: { type: String, default: 'error' },
  retry: { type: Function, default: null },
})
</script>
