<script setup>
// Первый кадр: модель телефона, её можно крутить и просветить. Дальше живые фото аппарата:
// листаются пальцем, миниатюрами и стрелками. Без 3D первый кадр остаётся обычной картинкой.
import { computed, nextTick, ref } from 'vue'
import { cutoutUrl, livePhotoUrls } from '../../utils/images'
import { screenFacts, xrayNote } from '../../utils/phoneText'
import { toneColor, toneVar } from '../../utils/tone'
import { use3d } from '../../composables/use3d'

const props = defineProps({ phone: { type: Object, required: true } })
const root = ref(null)
const scroller = ref(null)
const index = ref(0)
const canTurn = ref(false) // 3D доступно: под телефоном нужно место для кнопок
const live = ref(false) // 3D уже нарисовано
const scanned = ref(false)
let turntable = null
let landed = false

const slides = computed(() => [
  { src: cutoutUrl(props.phone.id), alt: `${props.phone.model}, изображение модели`, cutout: true },
  ...livePhotoUrls(props.phone.id).map((src, i) => ({ src, alt: `${props.phone.model}, живое фото ${i + 1}` })),
])
const background = computed(() => {
  if (index.value) return 'var(--color-soft)'
  return scanned.value ? 'var(--color-night)' : toneVar(props.phone.tone)
})

const updateIndex = () => {
  index.value = Math.round(scroller.value.scrollLeft / scroller.value.clientWidth)
}
const goTo = (i) => {
  const next = Math.max(0, Math.min(slides.value.length - 1, i))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  scroller.value.scrollTo({ left: next * scroller.value.clientWidth, behavior: reduced ? 'auto' : 'smooth' })
}
const getCutout = () => root.value.querySelector('[data-cutout]')

use3d(async (three) => {
  if (!three.hasModel(props.phone.id)) return
  canTurn.value = true
  await nextTick()
  if (!root.value) return
  turntable = three.createTurntable({
    canvas: root.value.querySelector('canvas'),
    image: getCutout(),
    phone: props.phone,
    facts: screenFacts(props.phone, toneColor(props.phone.tone)),
    highlight: props.phone.flaw?.includes('камера') ? 'camera' : 'battery',
    onReady: () => (live.value = true),
  })
  if (landed) turntable.greet()
  return () => turntable.destroy()
})

const flip = () => {
  if (scanned.value) toggleScan()
  else turntable?.flip()
}
const toggleScan = () => {
  scanned.value = !scanned.value
  turntable?.scan(scanned.value)
}

defineExpose({
  // Возвращает галерею на первый кадр и отдаёт изображение модели для перелёта
  showCutout() {
    scroller.value.scrollTo({ left: 0, behavior: 'instant' })
    return getCutout()
  },
  // Телефон прилетел в карточку
  greet() {
    landed = true
    turntable?.greet()
  },
  // Готовит модель к обратному перелёту
  async settle() {
    scanned.value = false
    if (!index.value) await turntable?.settle()
  },
})
</script>

<template>
  <div ref="root" class="transition-colors duration-500" :class="{ 'is-live': live }" :style="{ backgroundColor: background }">
    <div
      ref="scroller"
      tabindex="0"
      role="group"
      aria-label="Модель и живые фото"
      class="flex h-[min(52svh,27rem)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] -outline-offset-4 focus-visible:-outline-offset-4 md:h-[35rem]"
      @scroll.passive="updateIndex"
      @keydown.right.prevent="goTo(index + 1)"
      @keydown.left.prevent="goTo(index - 1)"
    >
      <div v-for="slide in slides" :key="slide.src" class="relative flex h-full w-full shrink-0 snap-center flex-col items-center justify-center" :class="slide.cutout ? 'pt-6 md:pt-10' : 'pt-4'">
        <!-- scale-down: фото вписывается в рамку, но не растягивается больше своего размера -->
        <img
          :src="slide.src"
          :alt="slide.alt"
          :data-cutout="slide.cutout ? '' : undefined"
          class="min-h-0 w-full flex-1"
          :class="slide.cutout ? 'object-contain' : 'object-scale-down'"
          draggable="false"
        />
        <template v-if="slide.cutout">
          <canvas class="absolute inset-0 size-full touch-pan-y" :class="live ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'" aria-hidden="true"></canvas>
          <p class="px-5 pt-3 text-center text-[0.9375rem] leading-snug transition-colors duration-500" :class="[scanned ? 'text-paper' : 'text-ink', canTurn && 'min-h-13']">
            {{ scanned ? xrayNote(phone) : canTurn ? 'Это 3D-модель, покрутите её. Живые фото этого аппарата ниже.' : 'Изображение модели. Листайте: дальше живые фото этого аппарата.' }}
          </p>
          <div v-if="canTurn" class="relative mt-3 flex gap-2">
            <button type="button" class="min-h-11 rounded-full bg-paper px-5 font-semibold text-ink outline-ink hover:bg-paper/80" @click="flip">Повернуть</button>
            <button type="button" class="min-h-11 rounded-full px-5 font-semibold outline-ink transition-colors" :class="scanned ? 'bg-sun text-ink' : 'bg-ink text-paper'" :aria-pressed="scanned" @click="toggleScan">
              {{ scanned ? 'Убрать рентген' : 'Заглянуть внутрь' }}
            </button>
          </div>
        </template>
        <p v-else class="px-5 pt-2 text-center text-[0.9375rem] leading-snug text-mute">На фото может быть старый ценник. Актуальная цена указана в карточке.</p>
      </div>
    </div>
    <div class="flex justify-center gap-2 p-4">
      <button
        v-for="(slide, i) in slides"
        :key="slide.src"
        type="button"
        class="h-18 w-14 overflow-hidden rounded-xl bg-paper"
        :class="[index === i ? 'ring-3' : '', scanned && !index ? 'ring-sun' : 'ring-ink']"
        :aria-label="slide.cutout ? 'Модель телефона' : `Живое фото ${i}`"
        :aria-current="index === i"
        @click="goTo(i)"
      >
        <img :src="slide.src" alt="" class="thumb size-full" :class="slide.cutout ? 'object-contain p-1.5' : 'object-cover'" />
      </button>
    </div>
  </div>
</template>
