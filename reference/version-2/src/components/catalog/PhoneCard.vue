<script setup>
import PhoneImage from '../ui/PhoneImage.vue'
import { shortSpecs } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'
import { usePhoneDialog } from '../../composables/usePhoneDialog'

defineProps({ phone: { type: Object, required: true } })
const { openPhone } = usePhoneDialog()
</script>

<template>
  <button type="button" class="group flex w-full flex-col rounded-[1.25rem] text-left" @click="openPhone(phone, $event)">
    <span class="flex w-full justify-center rounded-[1.25rem] bg-soft px-4 py-5 md:py-8">
      <PhoneImage :phone="phone" class="w-[68%] max-w-44 transition-transform duration-250 ease-out group-hover:-translate-y-2" />
    </span>
    <span class="mt-3 text-[1.0625rem] font-semibold leading-tight tracking-tight md:text-xl">{{ phone.model }}</span>
    <span class="mt-1 text-[0.9375rem] text-mute">{{ shortSpecs(phone) }}</span>
    <span class="mt-1.5 text-lg font-bold tracking-tight md:text-xl">{{ formatPrice(phone.price) }}</span>
    <span v-if="phone.flaw" class="mt-1.5 text-[0.9375rem] leading-snug">Недостаток: {{ phone.flaw.toLowerCase() }}</span>
  </button>
</template>
