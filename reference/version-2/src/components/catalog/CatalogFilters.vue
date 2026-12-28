<script setup>
defineProps({
  brands: { type: Array, required: true },
})
const brand = defineModel('brand', { type: String, required: true })
const sort = defineModel('sort', { type: String, required: true })
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
    <div role="group" aria-label="Марка" class="-mx-1 flex flex-wrap gap-1.5">
      <button
        v-for="option in ['Все', ...brands]"
        :key="option"
        type="button"
        class="min-h-11 rounded-full px-4 font-medium transition-colors duration-200"
        :class="brand === option ? 'bg-ink text-paper outline-ink' : 'hover:bg-soft'"
        :aria-pressed="brand === option"
        @click="brand = option"
      >
        {{ option }}
      </button>
    </div>
    <label class="flex items-center gap-2 text-mute">
      Порядок
      <select v-model="sort" class="min-h-11 cursor-pointer bg-paper pr-1 font-semibold text-ink">
        <option value="new">сначала свежие</option>
        <option value="cheap">сначала дешевле</option>
        <option value="expensive">сначала дороже</option>
      </select>
    </label>
  </div>
</template>
