<template>
  <nav class="mt-4 flex flex-wrap items-center justify-between gap-3" aria-label="Halaman">
    <span class="text-sm text-gray-700">
      <slot>Menampilkan halaman {{ page }} dari {{ lastPage }}</slot>
    </span>
    <div class="flex gap-2">
      <button
        type="button"
        class="btn btn-secondary"
        :disabled="page <= 1"
        @click="emit('change', page - 1)"
      >
        Sebelumnya
      </button>
      <button
        type="button"
        class="btn btn-secondary"
        :disabled="page >= lastPage"
        @click="emit('change', page + 1)"
      >
        Berikutnya
      </button>
    </div>
  </nav>
</template>

<script setup>
defineProps({
  page: { type: Number, required: true },
  lastPage: { type: Number, required: true },
})
const emit = defineEmits(['change'])
</script>
