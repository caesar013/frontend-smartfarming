import { ref } from 'vue'

const VISIBLE_MS = 5000

export const toasts = ref([])
let nextId = 0

export const dismissToast = (id) => {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

/** Short confirmation of something that already happened. Show errors next to their form instead. */
export const toast = (message, type = 'success') => {
  const id = nextId++
  toasts.value.push({ id, message, type })
  setTimeout(() => dismissToast(id), VISIBLE_MS)
}
