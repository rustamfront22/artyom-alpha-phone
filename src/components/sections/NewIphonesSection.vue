<script setup>
// Прайс, который красит телефон: выбранная строка меняет цвет модели, её размер и фон секции.
// Сообщение в Telegram собирается из выбранной строки.
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import BaseButton from '../ui/BaseButton.vue'
import { getNewIphones, getNewIphonesDate } from '../../services/catalog'
import { createFlood } from '../../composables/useFlood'
import { near, use3d } from '../../composables/use3d'
import { storageText } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'
import { finishUrl } from '../../utils/images'
import { newIphoneChatUrl } from '../../utils/telegram'

const items = getNewIphones()
const chosen = shallowRef(items[0])
const dark = computed(() => chosen.value.tone !== 'silver')
const root = ref(null)
const base = ref(null)
const wave = ref(null)
const slot = ref(null)
const canvas = ref(null)
const live = ref(false)
const flood = createFlood({ page: false })
let scene = null
let entrance

onMounted(() => {
  flood.attach(base.value, wave.value)
  flood.set(chosen.value.tone)
})

const choose = (item) => {
  if (item === chosen.value) return
  chosen.value = item
  scene?.select(item)
  const area = root.value.getBoundingClientRect()
  const place = slot.value.getBoundingClientRect()
  flood.wave(item.tone, ((place.left + place.width / 2 - area.left) / area.width) * 100, ((place.top + place.height / 2 - area.top) / area.height) * 100)
}

use3d(async (three) => {
  await near(slot.value)
  scene = await three.createFinishes({ canvas: canvas.value, slot: slot.value, items, onReady: () => (live.value = true) })
  if (chosen.value !== items[0]) scene.select(chosen.value)
  // Телефон выходит на сцену один раз, когда до него долистали
  entrance = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      entrance.disconnect()
      scene.enter()
    },
    { threshold: 0.35 },
  )
  entrance.observe(slot.value)
  return () => scene.destroy()
})
onUnmounted(() => entrance?.disconnect())
</script>

<template>
  <section ref="root" class="relative isolate overflow-x-clip transition-colors duration-700" :class="dark ? 'text-paper' : 'text-ink'">
    <div ref="base" class="absolute inset-0 -z-20" aria-hidden="true"></div>
    <div ref="wave" class="absolute inset-0 -z-10" aria-hidden="true"></div>
    <canvas ref="canvas" class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full max-h-[70rem] w-full" aria-hidden="true"></canvas>

    <div class="shell grid gap-x-20 py-section lg:grid-cols-[1.15fr_1fr] lg:items-center">
      <div class="lg:row-start-1">
        <h2 class="text-section">Новые iPhone</h2>
        <p class="mt-5 max-w-[30em]">Цены из прайса магазина от {{ getNewIphonesDate() }}. Перед поездкой уточните наличие нужного цвета.</p>
      </div>
      <div ref="slot" class="my-7 flex h-[clamp(17rem,44svh,26rem)] items-center justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:my-0 lg:h-[min(44rem,86svh)]" :class="{ 'is-live': live }">
        <img :src="finishUrl(chosen.tone)" alt="" width="414" height="864" loading="lazy" decoding="async" class="h-[92%] w-auto object-contain" data-phone-image />
      </div>
      <div class="lg:row-start-2 lg:mt-10">
        <ul class="-mx-4 md:-mx-5">
          <li v-for="item in items" :key="item.model + item.color">
            <button
              type="button"
              class="flex w-full items-center justify-between gap-5 rounded-2xl px-4 py-3 text-left transition-colors duration-300 md:px-5 md:py-4"
              :class="item === chosen ? (dark ? 'bg-paper text-ink' : 'bg-ink text-paper') : dark ? 'hover:bg-paper/12' : 'hover:bg-ink/8'"
              :aria-pressed="item === chosen"
              @click="choose(item)"
            >
              <span>
                <span class="block text-lg font-bold leading-tight tracking-tight md:text-2xl">{{ item.model }}</span>
                <span class="block text-[0.9375rem] md:text-base">{{ storageText(item) }}, {{ item.color }}</span>
              </span>
              <span class="shrink-0 text-lg font-bold tracking-tight md:text-2xl">{{ formatPrice(item.price) }}</span>
            </button>
          </li>
        </ul>
        <BaseButton :href="newIphoneChatUrl(chosen)" class="mt-7 max-md:w-full">Спросить о наличии</BaseButton>
      </div>
    </div>
  </section>
</template>
