<script setup>
// Первый экран и главная сцена как один кусок: фон и 3D закреплены под ними, а тексты прокручиваются сверху.
import { onMounted, ref } from 'vue'
import HeroSection from '../hero/HeroSection.vue'
import PhoneStage from '../stage/PhoneStage.vue'
import { useShow } from '../../composables/useShow'
import { load3d, use3d } from '../../composables/use3d'
import { allowsMotion } from '../../motion/gsap'
import { screenFacts } from '../../utils/phoneText'

const root = ref(null)
const canvas = ref(null)
const base = ref(null)
const wave = ref(null)
const { items, slides, carousel, flood, stage } = useShow()

onMounted(async () => {
  flood.attach(base.value, wave.value)
  const tone = () => items[carousel.active.value]?.phone.tone ?? 'sun'
  if (!allowsMotion()) return flood.set(tone())
  if (!(await load3d())) flood.wave(tone(), 50, 80)
})

use3d((three) =>
  three.createShow({
    root: root.value,
    canvas: canvas.value,
    items: items.map(({ phone }) => ({ phone, facts: screenFacts(phone, flood.cssColor(phone.tone)) })),
    slides: slides.map(({ phone }) => phone),
    carousel,
    flood,
    stage,
  }),
)
</script>

<template>
  <div ref="root" class="relative">
    <div class="absolute inset-0" aria-hidden="true">
      <div class="sticky top-0 h-lvh overflow-clip">
        <div ref="base" class="absolute inset-0"></div>
        <div ref="wave" class="absolute inset-0"></div>
        <canvas ref="canvas" class="absolute inset-0 size-full"></canvas>
      </div>
    </div>
    <HeroSection id="hero" />
    <PhoneStage />
  </div>
</template>
