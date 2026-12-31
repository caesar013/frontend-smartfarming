<template>
  <div class="-mx-2.5 flex gap-1 whitespace-nowrap">
    <button type="button" class="btn-row" :aria-label="`Ubah ${name}`" @click="emit('edit')">
      Ubah
    </button>
    <button
      type="button"
      class="btn-row-danger"
      :aria-label="`Hapus ${name}`"
      @click="emit('delete')"
    >
      Hapus
    </button>
  </div>
</template>

<script setup>
defineProps({ name: { type: String, required: true } })
const emit = defineEmits(['edit', 'delete'])
</script>
