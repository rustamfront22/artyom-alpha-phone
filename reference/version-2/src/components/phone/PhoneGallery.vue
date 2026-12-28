<script setup>
// Листается пальцем, миниатюрами и стрелками. Первый кадр: изображение модели, дальше живые фото аппарата.
import { computed, ref } from 'vue'
import { cutoutUrl, livePhotoUrls } from '../../utils/images'

const props = defineProps({ phone: { type: Object, required: true } })
const scroller = ref(null)
const index = ref(0)

const slides = computed(() => [
  { src: cutoutUrl(props.phone.id), alt: `${props.phone.model}, изображение модели`, cutout: true },
  ...livePhotoUrls(props.phone.id).map((src, i) => ({ src, alt: `${props.phone.model}, живое фото ${i + 1}` })),
])

const updateIndex = () => {
  index.value = Math.round(scroller.value.scrollLeft / scroller.value.clientWidth)
}
const goTo = (i) => {
  const next = Math.max(0, Math.min(slides.value.length - 1, i))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  scroller.value.scrollTo({ left: next * scroller.value.clientWidth, behavior: reduced ? 'auto' : 'smooth' })
}

defineExpose({
  // Возвращает галерею на первый кадр и отдаёт изображение модели для перелёта
  showCutout() {
    scroller.value.scrollTo({ left: 0, behavior: 'instant' })
    return scroller.value.querySelector('[data-cutout]')
  },
})
</script>

<template>
  <div class="bg-soft">
    <div
      ref="scroller"
      tabindex="0"
      role="group"
      aria-label="Фото, листайте вбок"
      class="flex h-[min(44svh,24rem)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] -outline-offset-4 focus-visible:-outline-offset-4 md:h-[35rem]"
      @scroll.passive="updateIndex"
      @keydown.right.prevent="goTo(index + 1)"
      @keydown.left.prevent="goTo(index - 1)"
    >
      <div v-for="slide in slides" :key="slide.src" class="flex h-full w-full shrink-0 snap-center flex-col items-center justify-center" :class="slide.cutout ? 'pt-5 md:pt-9' : 'pt-4'">
        <!-- scale-down: фото вписывается в рамку, но не растягивается больше своего размера -->
        <img
          :src="slide.src"
          :alt="slide.alt"
          :data-cutout="slide.cutout ? '' : undefined"
          class="min-h-0 w-full flex-1"
          :class="slide.cutout ? 'object-contain' : 'object-scale-down'"
          draggable="false"
        />
        <p class="px-5 pt-2 text-center text-[0.9375rem] leading-snug text-mute">
          {{ slide.cutout ? 'Изображение модели. Листайте: дальше живые фото этого аппарата.' : 'На фото может быть старый ценник. Актуальная цена указана в карточке.' }}
        </p>
      </div>
    </div>
    <div class="flex justify-center gap-2 p-4">
      <button
        v-for="(slide, i) in slides"
        :key="slide.src"
        type="button"
        class="h-18 w-14 overflow-hidden rounded-xl bg-paper ring-ink"
        :class="index === i ? 'ring-3' : ''"
        :aria-label="slide.cutout ? 'Изображение модели' : `Живое фото ${i}`"
        :aria-current="index === i"
        @click="goTo(i)"
      >
        <img :src="slide.src" alt="" class="size-full" :class="slide.cutout ? 'object-contain p-1.5' : 'object-cover'" />
      </button>
    </div>
  </div>
</template>
