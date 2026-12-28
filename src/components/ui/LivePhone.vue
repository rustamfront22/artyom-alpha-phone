<script setup>
// Картинка телефона, которая оживает: когда загрузится 3D, поверх неё встаёт объёмная модель того же размера.
import { ref } from 'vue'
import PhoneImage from './PhoneImage.vue'
import { use3d } from '../../composables/use3d'
import { screenFacts } from '../../utils/phoneText'
import { toneColor } from '../../utils/tone'

const props = defineProps({
  phone: { type: Object, required: true },
  delay: { type: Number, default: 0 },
})
const box = ref(null)
const canvas = ref(null)
const live = ref(false)

use3d((three) => {
  if (!three.hasModel(props.phone.id)) return
  return three.createCard({
    canvas: canvas.value,
    image: box.value.querySelector('img'),
    tile: box.value.closest('[data-tile]') ?? box.value,
    phone: props.phone,
    facts: screenFacts(props.phone, toneColor(props.phone.tone)),
    delay: props.delay,
    onReady: () => (live.value = true),
  })
})
</script>

<template>
  <span ref="box" class="relative block" :class="{ 'is-live': live }">
    <PhoneImage :phone="phone" />
    <canvas ref="canvas" class="pointer-events-none absolute top-[-34%] -left-[42%] h-[147%] w-[184%]" aria-hidden="true"></canvas>
  </span>
</template>
