<script setup>
// Вырезанный телефон в рамке с постоянными пропорциями: новое фото любого размера не сломает сетку.
import { cutoutUrl } from '../../utils/images'

defineProps({
  phone: { type: Object, required: true },
  alt: { type: String, default: '' },
  eager: { type: Boolean, default: false },
})
</script>

<template>
  <span class="block aspect-[9/20]">
    <img
      :src="cutoutUrl(phone.id)"
      :alt="alt"
      width="414"
      height="920"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      draggable="false"
      data-phone-image
      class="size-full object-contain object-bottom"
    />
  </span>
</template>
