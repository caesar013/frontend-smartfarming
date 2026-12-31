<template>
  <AppModal :title="title" :error="error" size="sm" @close="emit('close')">
    <p class="text-gray-700"><slot /></p>
    <div class="mt-6 flex justify-end gap-3">
      <button type="button" class="btn btn-secondary" data-autofocus @click="emit('close')">
        Batal
      </button>
      <button type="button" class="btn btn-danger" :disabled="busy" @click="emit('confirm')">
        {{ busy ? 'Menghapus...' : 'Hapus' }}
      </button>
    </div>
  </AppModal>
</template>

<script setup>
import AppModal from './AppModal.vue'

defineProps({
  title: { type: String, default: 'Konfirmasi Penghapusan' },
  error: { type: String, default: '' },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'confirm'])
</script>
