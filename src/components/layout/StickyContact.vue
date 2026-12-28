<script setup>
// Мобильная кнопка внизу. Появляется, когда первый экран (элемент с id из after) ушёл вверх.
import { onMounted, onUnmounted, ref } from 'vue'
import BaseButton from '../ui/BaseButton.vue'
import { chatUrl } from '../../utils/telegram'

const props = defineProps({ after: { type: String, required: true } })
const visible = ref(false)
let observer

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    visible.value = !entry.isIntersecting && entry.boundingClientRect.top < 0
  })
  observer.observe(document.getElementById(props.after))
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div
    class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-gutter pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] transition-[transform,visibility] duration-250 md:hidden"
    :class="visible ? 'visible translate-y-0' : 'invisible translate-y-full'"
  >
    <BaseButton :href="chatUrl" class="w-full">Написать Артёму</BaseButton>
  </div>
</template>
