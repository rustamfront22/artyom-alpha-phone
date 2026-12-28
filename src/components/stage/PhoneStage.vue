<script setup>
// Главная сцена: экран закреплён, прокрутка меняет телефон, текст и цвет фона.
import { ref } from 'vue'
import StageSlide from './StageSlide.vue'
import { useShow } from '../../composables/useShow'
import { usePhoneStage } from '../../composables/usePhoneStage'
import { stageHeight } from '../../motion/stageBeats'

const root = ref(null)
const { slides } = useShow()
usePhoneStage(root)
</script>

<template>
  <!-- Высота секции задаёт длину сцены. Внутренний блок держится на месте через position: sticky,
       прокрутка остаётся обычной. Цвет фона рисует PhoneShow под этим блоком. -->
  <section
    v-if="slides.length"
    ref="root"
    aria-labelledby="stage-title"
    class="relative pinned:h-(--stage-height)"
    :style="{ '--stage-height': stageHeight(slides.length) }"
  >
    <h2 id="stage-title" class="sr-only">Телефоны крупным планом</h2>
    <div class="pinned:sticky pinned:top-0 pinned:h-svh pinned:overflow-clip" data-stage-inner>
      <StageSlide v-for="{ id, phone } in slides" :key="id" :phone="phone" />
    </div>
  </section>
</template>
