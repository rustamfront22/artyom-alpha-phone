<script setup>
import LivePhone from '../ui/LivePhone.vue'
import { toneVar } from '../../utils/tone'
import { shortSpecs } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'
import { usePhoneDialog } from '../../composables/usePhoneDialog'

defineProps({
  phone: { type: Object, required: true },
  order: { type: Number, default: 0 }, // место в ряду: соседние телефоны разворачиваются по очереди
})
const { openPhone } = usePhoneDialog()
</script>

<template>
  <button type="button" class="group flex w-full flex-col rounded-[1.25rem] text-left" @click="openPhone(phone, $event)">
    <span class="relative flex w-full justify-center px-4 py-5 [clip-path:inset(-30%_0_0_0_round_1.25rem)] md:py-8" data-tile>
      <span class="absolute inset-0 rounded-[1.25rem]" :style="{ backgroundColor: toneVar(phone.tone) }" data-tile-color></span>
      <LivePhone :phone="phone" :delay="(order % 4) * 0.09" class="w-[68%] max-w-44" />
    </span>
    <span class="mt-3 text-[1.0625rem] font-semibold leading-tight tracking-tight md:text-xl">{{ phone.model }}</span>
    <span class="mt-1 text-[0.9375rem] text-mute">{{ shortSpecs(phone) }}</span>
    <span class="mt-1.5 text-lg font-bold tracking-tight md:text-xl">{{ formatPrice(phone.price) }}</span>
    <span v-if="phone.flaw" class="mt-1.5 text-[0.9375rem] leading-snug">Недостаток: {{ phone.flaw.toLowerCase() }}</span>
  </button>
</template>
