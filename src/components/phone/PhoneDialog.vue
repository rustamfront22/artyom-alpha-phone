<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import BaseButton from '../ui/BaseButton.vue'
import BatteryScale from './BatteryScale.vue'
import FlawNotice from './FlawNotice.vue'
import PhoneGallery from './PhoneGallery.vue'
import { usePhoneDialog } from '../../composables/usePhoneDialog'
import { usePhoneFlight } from '../../composables/usePhoneFlight'
import { boxText, storageText } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'
import { phoneBotUrl, phoneChatUrl } from '../../utils/telegram'
import { shop, telHref } from '../../data/shop'

const { current, clearPhone } = usePhoneDialog()
const dialog = ref(null)
const scrim = ref(null)
const panel = ref(null)
const gallery = ref(null)
const flight = usePhoneFlight({ dialog, panel, scrim })
const getCutout = () => gallery.value.showCutout()
let closing = false

const phone = computed(() => current.value?.phone)
const facts = computed(() => [shop.warranty, boxText(phone.value), ...(phone.value.notes ?? [])])
const artyom = shop.phones[0]

const lockScroll = (locked) => {
  const root = document.documentElement
  const scrollbar = window.innerWidth - root.clientWidth
  root.style.overflow = locked ? 'hidden' : ''
  document.body.style.paddingRight = locked && scrollbar ? `${scrollbar}px` : ''
}

watch(current, async (opened) => {
  if (!opened) return
  await nextTick()
  lockScroll(true)
  dialog.value.showModal()
  flight.open(opened.sourceImage, getCutout, () => gallery.value?.greet())
})

const requestClose = async () => {
  if (closing) return
  closing = true
  await gallery.value.settle()
  flight.close(current.value.sourceImage, getCutout, () => dialog.value.close())
}

// Срабатывает при любом закрытии: крестик, фон, Esc
const onClosed = () => {
  const trigger = current.value?.trigger
  closing = false
  flight.stop()
  lockScroll(false)
  clearPhone()
  trigger?.focus({ preventScroll: true })
}

onUnmounted(() => lockScroll(false))
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="phone-dialog-title"
    class="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-clip bg-transparent text-ink backdrop:bg-transparent open:flex open:items-center open:justify-center"
    @cancel.prevent="requestClose"
    @close="onClosed"
  >
    <div v-if="phone" ref="scrim" class="absolute inset-0 bg-black/60" @click="requestClose"></div>
    <div
      v-if="phone"
      ref="panel"
      class="relative max-h-dvh w-full overflow-y-auto overscroll-contain bg-paper max-md:h-dvh md:max-h-[calc(100dvh-3rem)] md:w-[min(66rem,100%-3rem)] md:rounded-[1.75rem]"
    >
      <div class="pointer-events-none sticky top-0 z-10 flex h-0 justify-end">
        <button type="button" class="pointer-events-auto m-3 grid size-12 shrink-0 place-items-center rounded-full bg-paper outline-ink ring-1 ring-line hover:bg-soft" aria-label="Закрыть" @click="requestClose">
          <svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m1 1 12 12M13 1 1 13" /></svg>
        </button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2">
        <PhoneGallery ref="gallery" :key="phone.id" :phone="phone" />
        <div class="flex flex-col px-5 pt-5 md:px-10 md:pt-14 md:pb-8">
          <h2 id="phone-dialog-title" class="text-[2rem] leading-[1.05] md:pr-10 md:text-[2.5rem]">{{ phone.model }}, {{ storageText(phone) }}</h2>
          <p class="mt-3 text-[1.75rem] font-bold leading-tight tracking-tight">{{ formatPrice(phone.price) }}</p>
          <FlawNotice v-if="phone.flaw" :text="phone.flaw" class="mt-4 md:mt-6" />
          <BatteryScale v-if="phone.batteryPercent" :percent="phone.batteryPercent" class="mt-6" />
          <ul class="mt-5">
            <li v-for="fact in facts" :key="fact" class="border-t border-line py-3">{{ fact }}</li>
          </ul>
          <div class="mt-auto pt-3 text-[0.9375rem] text-mute">
            <a :href="telHref(artyom.number)" class="flex min-h-11 items-center">
              <span>Позвонить Артёму: <span class="whitespace-nowrap text-ink underline underline-offset-4">{{ artyom.number }}</span></span>
            </a>
            <a :href="phoneBotUrl(phone)" class="flex min-h-11 items-center text-ink underline underline-offset-4">Открыть в магазине Telegram</a>
          </div>
          <div class="sticky bottom-0 -mx-5 mt-3 bg-paper px-5 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:static md:mx-0 md:p-0">
            <BaseButton :href="phoneChatUrl(phone)" class="w-full">Спросить в Telegram</BaseButton>
          </div>
        </div>
      </div>
    </div>
  </dialog>
</template>
