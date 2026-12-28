<script setup>
defineProps({ text: { type: String, required: true } })
</script>

<template>
  <div class="rounded-2xl bg-night px-5 py-4 text-paper">
    <p class="text-night-mute">Знайте заранее</p>
    <p class="mt-1 inline-block border-b-4 border-sun pb-1 text-xl font-bold leading-tight tracking-tight">{{ text }}</p>
  </div>
</template>
