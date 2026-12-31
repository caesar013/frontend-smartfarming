<template>
  <header class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div>
      <h1 class="text-balance text-2xl font-bold text-gray-900 sm:text-3xl">{{ title }}</h1>
      <p v-if="subtitle" class="mt-1 text-gray-600">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="flex flex-shrink-0 flex-wrap items-center gap-3">
      <slot />
    </div>
  </header>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>
