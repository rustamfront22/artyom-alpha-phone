<script setup>
import BaseButton from '../ui/BaseButton.vue'
import PhoneLineup from './PhoneLineup.vue'
import { chatUrl } from '../../utils/telegram'
</script>

<template>
  <section class="shell flex flex-col justify-between gap-6 overflow-clip pt-5 md:min-h-[min(calc(100svh-5rem),56rem)] md:pt-8">
    <div>
      <h1 class="max-w-[12ch] text-hero md:max-w-none">Телефон, за который отвечают лично</h1>
      <div class="mt-5 flex flex-col gap-6 md:mt-8 lg:flex-row lg:items-end lg:justify-between">
        <p class="max-w-[34em] text-lead text-mute">
          Б/у и новые смартфоны в Чирчике. Артём сам проверяет каждый аппарат и даёт гарантию до 6 месяцев.
        </p>
        <div class="flex shrink-0 flex-wrap gap-2.5">
          <BaseButton href="#phones" class="grow whitespace-nowrap max-md:px-4">Смотреть телефоны</BaseButton>
          <BaseButton :href="chatUrl" variant="outline" class="grow whitespace-nowrap max-md:px-4">Написать Артёму</BaseButton>
        </div>
      </div>
    </div>
    <PhoneLineup />
  </section>
</template>
