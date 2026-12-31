<template>
  <div
    class="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:left-auto sm:items-end"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg bg-gray-900 py-2 pl-4 pr-2 text-sm text-white shadow-lg"
      >
        <AppIcon
          :name="t.type === 'success' ? 'check-circle' : 'exclamation'"
          :class="['h-5 w-5', t.type === 'success' ? 'text-green-400' : 'text-yellow-300']"
        />
        <span class="min-w-0 flex-1">{{ t.message }}</span>
        <button
          type="button"
          class="rounded-md p-2 text-gray-300 hover:text-white focus-visible:outline-white"
          aria-label="Tutup pemberitahuan"
          @click="dismissToast(t.id)"
        >
          <AppIcon name="close" class="h-4 w-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { dismissToast, toasts } from '@/lib/toast'
import AppIcon from './AppIcon.vue'
</script>
