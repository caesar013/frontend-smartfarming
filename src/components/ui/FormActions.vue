<template>
  <div class="mt-6 flex justify-end gap-3">
    <button type="button" class="btn btn-secondary" @click="emit('cancel')">Batal</button>
    <button type="submit" class="btn btn-primary" :disabled="busy">
      {{ busy ? busyText : text }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  busy: { type: Boolean, default: false },
  text: { type: String, default: 'Simpan' },
  busyText: { type: String, default: 'Menyimpan...' },
})
const emit = defineEmits(['cancel'])
</script>
