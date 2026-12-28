<script setup>
defineProps({ percent: { type: Number, required: true } })
</script>

<template>
  <div>
    <p class="flex justify-between gap-4">
      <span>Ёмкость аккумулятора</span><span class="font-semibold">{{ percent }}%</span>
    </p>
    <div class="mt-2 h-2.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
      <div class="h-full rounded-full bg-ink" :style="{ width: `${percent}%` }"></div>
    </div>
  </div>
</template>
