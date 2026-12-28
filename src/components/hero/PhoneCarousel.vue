<script setup>
// Телефоны первого экрана. Здесь картинки и перетаскивание, а когда загрузится 3D, картинки уступают ему место.
import { onMounted, onUnmounted, ref } from 'vue'
import { gsap, media } from '../../motion/gsap'
import { layouts, offsetOf, placeAt, scaleAt } from '../../motion/carouselLayout'
import { cutoutUrl } from '../../utils/images'
import { useShow } from '../../composables/useShow'
import { usePhoneDialog } from '../../composables/usePhoneDialog'

const { items, carousel } = useShow()
const { openPhone } = usePhoneDialog()
const surface = ref(null)
const slot = ref(null)
const pictures = ref([])
const wideScreen = window.matchMedia('(min-width: 1024px)')
const layout = () => (wideScreen.matches ? layouts.wide : layouts.narrow)
const place = (i, position) => placeAt(layout(), offsetOf(i, position, items.length, layout().lead(items.length)))

const arrange = (position) => {
  const height = slot.value?.clientHeight
  if (!height) return
  pictures.value.forEach((picture, i) => {
    const { x, y, z, alpha } = place(i, position)
    const scale = scaleAt(z)
    picture.style.transform = `translate(${x * scale * height}px, ${y * scale * height}px) scale(${scale})`
    picture.style.opacity = alpha
    picture.style.zIndex = Math.round(100 + z * 10)
    picture.style.visibility = alpha > 0.01 ? '' : 'hidden'
  })
}

// На сколько пикселей протянуть палец, чтобы сменился телефон
const dragUnit = () => slot.value.clientHeight * 0.42

// Касание без движения: какой телефон под пальцем
const onTap = (event) => {
  const box = slot.value.getBoundingClientRect()
  const hit = items
    .map((item, i) => ({ item, i, spot: place(i, carousel.state.position) }))
    .filter(({ spot }) => spot.alpha > 0.4)
    .sort((a, b) => b.spot.z - a.spot.z)
    .find(({ spot }) => {
      const scale = scaleAt(spot.z)
      const x = box.left + box.width / 2 + spot.x * scale * box.height
      return Math.abs(event.clientX - x) < (box.width / 2) * scale && event.clientY > box.top - 60
    })
  if (!hit) return
  if (hit.i !== carousel.active.value) return carousel.select(hit.i)
  openPhone(hit.item.phone, { currentTarget: pictures.value[hit.i].parentElement })
}
const onPointerUp = (event) => {
  if (carousel.onPointerUp(event, dragUnit())) onTap(event)
}

let stopListening
let sizes
let mm
onMounted(() => {
  stopListening = carousel.onMove(arrange)
  sizes = new ResizeObserver(() => arrange(carousel.state.position))
  sizes.observe(slot.value)
  mm = gsap.matchMedia(slot.value)
  mm.add(media.motion, () => {
    gsap.from(slot.value, { yPercent: 40, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all' })
  })
})
onUnmounted(() => {
  stopListening()
  sizes.disconnect()
  mm.revert()
})
</script>

<template>
  <div class="relative">
    <div
      ref="surface"
      class="absolute inset-0 touch-pan-y select-none"
      :class="carousel.dragging.value ? 'cursor-grabbing' : 'cursor-grab'"
      @pointerdown="carousel.onPointerDown"
      @pointermove="carousel.onPointerMove($event, dragUnit())"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <!-- Место переднего телефона. Сверху оставлен запас под корону -->
      <div
        ref="slot"
        data-show-slot="hero"
        class="absolute inset-x-0 top-[calc(var(--phone-h)*0.225)] mx-auto h-(--phone-h) w-[calc(var(--phone-h)*0.48)] lg:top-[calc(50%-var(--phone-h)/2+2.5rem)] lg:right-[26%] 2xl:right-[14%]"
      >
        <div v-for="({ id, phone }, i) in items" :key="id" class="contents">
          <img
            :ref="(element) => (pictures[i] = element)"
            :src="cutoutUrl(id)"
            :alt="i === carousel.active.value ? `${phone.model}, изображение модели` : ''"
            width="414"
            height="862"
            :loading="Math.abs(i - carousel.state.position) < 2 ? 'eager' : 'lazy'"
            decoding="async"
            draggable="false"
            data-phone-image
            data-replaced-by-3d
            class="absolute inset-0 size-full object-contain"
          />
        </div>
      </div>
    </div>
  </div>
</template>
