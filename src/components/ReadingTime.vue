<template>
  <span
    class="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-normal text-gray-600"
  >
    {{ readAt ? readAt.toLocaleString('id-ID', FORMAT) : 'Belum ada data' }}
    <span v-if="isStale" class="badge badge-red rounded-lg">Data lama, periksa sensor</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const STALE_AFTER_MS = 60 * 60 * 1000 // automation ignores readings older than this too
const FORMAT = { dateStyle: 'medium', timeStyle: 'short' }

const props = defineProps({
  time: { type: String, default: null },
  now: { type: Date, required: true },
})
const readAt = computed(() => (props.time ? new Date(props.time) : null))
const isStale = computed(() => readAt.value && props.now - readAt.value > STALE_AFTER_MS)
</script>
