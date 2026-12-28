<script setup>
// Тёмная секция. Три шага: каждый стоит на месте, пока луч фонарика ищет дефект на 3D-модели, потом уезжает.
// Без 3D и при отключённых анимациях остаётся список с картинками.
import { ref } from 'vue'
import PhoneImage from '../ui/PhoneImage.vue'
import { honestExamples } from '../../data/showcase'
import { getPhoneById } from '../../services/catalog'
import { nameWithPrice } from '../../utils/phoneText'
import { usePhoneDialog } from '../../composables/usePhoneDialog'
import { useFlawUnderline } from '../../composables/useFlawUnderline'
import { near, use3d } from '../../composables/use3d'

const root = ref(null)
const track = ref(null)
const canvas = ref(null)
const live = ref(false)
const { openPhone } = usePhoneDialog()
useFlawUnderline(root)
const examples = honestExamples.map(({ id, show }) => ({ phone: getPhoneById(id), show })).filter(({ phone }) => phone?.flaw)

use3d(async (three) => {
  if (!examples.length) return
  await near(track.value)
  return three.createHonesty({ track: track.value, canvas: canvas.value, examples, onReady: () => (live.value = true) })
})

const promises = [
  { title: '6 месяцев гарантии', text: 'На каждый телефон из каталога на этой странице.' },
  { title: 'Проверка при вас', text: 'Приезжаете в магазин и смотрите аппарат лично до оплаты.' },
  { title: 'Рассрочка', text: 'Можно забрать телефон сейчас и платить частями. Условия подскажет Артём.' },
]
</script>

<template>
  <section ref="root" class="bg-night text-paper">
    <div class="shell pt-section">
      <h2 class="max-w-[14ch] text-section">О минусах говорим до покупки</h2>
      <p class="mt-6 max-w-[34em] text-lead text-night-mute">
        У б/у телефона бывает история. Она написана в объявлении, а не всплывает дома. Вот три примера из каталога.
      </p>
    </div>

    <div ref="track" class="relative max-pinned:mt-10" :class="{ 'is-staged': live }">
      <div class="pointer-events-none absolute inset-0 hidden pinned:block" aria-hidden="true">
        <canvas ref="canvas" class="sticky top-0 block h-svh w-full max-md:mask-b-from-52% max-md:mask-b-to-74% md:mask-l-from-52% md:mask-l-to-72%"></canvas>
      </div>
      <ul class="relative">
        <li v-for="{ phone } in examples" :key="phone.id" class="pinned:h-[165svh]" data-phone>
          <div
            class="shell grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-5 py-8 md:grid-cols-[minmax(0,1fr)_10rem] md:gap-16 md:py-12 pinned:sticky pinned:top-0 pinned:h-svh pinned:grid-cols-1 pinned:grid-rows-[minmax(0,1fr)_auto] pinned:pt-6 pinned:pb-[calc(var(--spacing-contact-bar)+1.25rem)] pinned:md:grid-cols-2 pinned:md:grid-rows-1 pinned:md:pb-12"
            data-flaw-step
          >
            <div class="pinned:max-md:order-2">
              <h3 class="inline-block" data-flaw>
                <span class="block text-[clamp(1.75rem,1rem+3.6vw,4.5rem)] leading-[1.03]">{{ phone.flaw }}</span>
                <span class="mt-3 block h-1.5 origin-left bg-sun md:mt-5 md:h-2" data-flaw-line></span>
              </h3>
              <p class="mt-4 text-night-mute md:mt-6 md:text-lead">{{ nameWithPrice(phone) }}</p>
              <button
                type="button"
                class="mt-4 inline-flex min-h-12 items-center rounded-full bg-paper px-6 font-semibold text-ink transition-colors hover:bg-sun md:mt-8"
                @click="openPhone(phone, $event)"
              >
                Открыть карточку<span class="sr-only"> {{ phone.model }}</span>
              </button>
            </div>
            <div class="pinned:flex pinned:size-full pinned:items-center pinned:justify-center" data-flaw-slot>
              <PhoneImage :phone="phone" class="pinned:h-4/5" />
            </div>
          </div>
        </li>
      </ul>
    </div>

    <div class="shell pt-12 pb-section">
      <p v-if="live" class="text-night-mute max-pinned:hidden">Дефекты на 3D-моделях показаны условно. Как выглядит сам аппарат, видно на живых фото в карточке.</p>
      <dl class="mt-14 grid gap-8 md:mt-20 md:grid-cols-3 md:gap-12">
        <div v-for="promise in promises" :key="promise.title">
          <dt class="text-2xl font-bold tracking-tight">{{ promise.title }}</dt>
          <dd class="mt-2 max-w-[24em] text-night-mute">{{ promise.text }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
