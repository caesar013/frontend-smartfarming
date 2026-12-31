<template>
  <div class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
    <table class="data-table" :aria-busy="loading">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column" scope="col">{{ column }}</th>
        </tr>
      </thead>
      <tbody :class="{ 'pointer-events-none opacity-50': loading && !empty }">
        <template v-if="loading && empty">
          <tr v-for="row in 4" :key="row">
            <td v-for="column in columns" :key="column"><div class="skeleton h-4 w-3/4" /></td>
          </tr>
        </template>
        <tr v-else-if="error">
          <td :colspan="columns.length">
            <AlertBox :retry="retry">{{ error }}</AlertBox>
          </td>
        </tr>
        <tr v-else-if="empty">
          <td :colspan="columns.length" class="empty">{{ emptyText }}</td>
        </tr>
        <slot v-else />
      </tbody>
    </table>
  </div>
</template>

<script setup>
import AlertBox from './AlertBox.vue'

defineProps({
  columns: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  empty: { type: Boolean, default: false },
  emptyText: { type: String, default: 'Belum ada data.' },
  retry: { type: Function, default: null },
})
</script>
