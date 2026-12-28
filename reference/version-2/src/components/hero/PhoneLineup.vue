<script setup>
// Ряд телефонов в одном масштабе: ширина каждого пропорциональна реальной ширине корпуса.
import { computed, ref } from 'vue'
import PhoneImage from '../ui/PhoneImage.vue'
import { getPhoneById, withPhones } from '../../services/catalog'
import { lineup, lineupStart } from '../../data/showcase'
import { usePhoneDialog } from '../../composables/usePhoneDialog'
import { useHeroIntro } from '../../composables/useHeroIntro'
import { nameWithPrice, storageText } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'

const { openPhone } = usePhoneDialog()
const row = ref(null)
useHeroIntro(row)
const items = withPhones(lineup)
const activeId = ref(getPhoneById(lineupStart) ? lineupStart : items[0]?.id)
const active = computed(() => getPhoneById(activeId.value))

const visibility = { mobile: 'block', tablet: 'hidden md:block', desktop: 'hidden xl:block' }

// Мышь: наведение показывает, клик открывает. Палец: первое касание показывает, второе открывает.
let touch = false
let wasActive = true
const onEnter = (event, id) => {
  if (event.pointerType !== 'touch') activeId.value = id
}
const onPointerDown = (event, id) => {
  touch = event.pointerType === 'touch'
  wasActive = activeId.value === id
}
const onClick = (event, phone) => {
  const onlyShow = touch && !wasActive
  touch = false
  activeId.value = phone.id
  if (!onlyShow) openPhone(phone, event)
}
</script>

<template>
  <div v-if="active">
    <div class="flex min-h-12 items-center justify-between gap-4 md:justify-center">
      <p class="leading-tight">
        <span class="font-semibold">{{ active.model }}</span>
        <span class="text-mute">, {{ storageText(active) }}</span>
      </p>
      <p class="shrink-0 font-semibold">{{ formatPrice(active.price) }}</p>
    </div>
    <ul ref="row" class="flex items-end gap-2 pt-5 md:gap-4 md:pt-7 xl:gap-5">
      <li
        v-for="{ id, from, phone } in items"
        :key="id"
        class="min-w-0"
        :class="visibility[from]"
        :style="{ flex: `${phone.bodyWidthMm} 1 0` }"
      >
        <button
          type="button"
          class="block w-full rounded-t-2xl transition-transform duration-250 ease-out"
          :class="activeId === id ? '-translate-y-4 md:-translate-y-6' : ''"
          :aria-label="`${nameWithPrice(phone)}. Открыть карточку`"
          @pointerenter="onEnter($event, id)"
          @pointerdown="onPointerDown($event, id)"
          @focus="touch || (activeId = id)"
          @click="onClick($event, phone)"
        >
          <PhoneImage :phone="phone" :eager="from === 'mobile'" />
        </button>
      </li>
    </ul>
  </div>
</template>
