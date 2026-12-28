<script setup>
// Главная сцена: экран закреплён, прокрутка меняет телефон, текст и цвет фона.
import { ref } from 'vue'
import StageSlide from './StageSlide.vue'
import { stage } from '../../data/showcase'
import { withPhones } from '../../services/catalog'
import { usePhoneStage } from '../../composables/usePhoneStage'

const root = ref(null)
const slides = withPhones(stage)
usePhoneStage(root)
</script>

<template>
  <!-- Высота секции задаёт длину сцены: один экран на показ и ещё по 95% экрана на каждую смену телефона.
       Внутренний блок держится на месте через position: sticky, прокрутка остаётся обычной. -->
  <section
    v-if="slides.length"
    ref="root"
    aria-labelledby="stage-title"
    class="pinned:h-(--stage-height)"
    :style="{
      backgroundColor: `var(--color-${slides[0].color})`,
      '--stage-height': `${100 + (slides.length - 1) * 95}svh`,
    }"
  >
    <h2 id="stage-title" class="sr-only">Телефоны крупным планом</h2>
    <div class="pinned:sticky pinned:top-0 pinned:h-svh pinned:overflow-clip">
      <StageSlide v-for="{ id, color, phone } in slides" :key="id" :phone="phone" :color="color" />
    </div>
  </section>
</template>
