<template>
  <div class="flex flex-wrap gap-2" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="option.value === model"
      :class="[
        'min-h-[2.25rem] rounded-full px-4 text-sm font-semibold transition-colors',
        option.value === model
          ? 'bg-brand-primary text-white'
          : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
      ]"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  options: { type: Array, required: true }, // [{ value, label }]
  label: { type: String, required: true },
})
const model = defineModel({ type: String, required: true })
</script>
