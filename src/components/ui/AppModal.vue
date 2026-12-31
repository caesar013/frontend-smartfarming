<template>
  <!-- A native modal dialog: the browser traps the focus and makes the page behind it inert -->
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    :class="[
      'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-xl bg-white p-5 text-gray-800 shadow-2xl backdrop:bg-black/50 sm:p-8',
      size === 'sm' ? 'max-w-md' : 'max-w-lg',
    ]"
    @cancel.self.prevent="emit('close')"
    @close="emit('close')"
  >
    <h2 :id="titleId" class="mb-5 text-xl font-bold text-gray-900">{{ title }}</h2>
    <AlertBox v-if="error" class="mb-4">{{ error }}</AlertBox>
    <slot />
  </dialog>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import AlertBox from './AlertBox.vue'

defineProps({
  title: { type: String, required: true },
  error: { type: String, default: '' },
  size: { type: String, default: 'md' },
})
const emit = defineEmits(['close'])

const dialog = ref(null)
const titleId = useId()

onMounted(() => {
  dialog.value.showModal()
  dialog.value.querySelector('[data-autofocus], input, select, textarea')?.focus()
})

// close() gives the focus back to the button that opened the modal
onBeforeUnmount(() => dialog.value.close())
</script>
