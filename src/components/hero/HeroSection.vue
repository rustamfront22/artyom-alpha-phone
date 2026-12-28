<script setup>
import BaseButton from '../ui/BaseButton.vue'
import PhoneCarousel from './PhoneCarousel.vue'
import CarouselControls from './CarouselControls.vue'
import { chatUrl } from '../../utils/telegram'
</script>

<template>
  <!-- --phone-h: высота переднего телефона. По ней считаются и картинки, и 3D -->
  <section
    class="relative flex min-h-[max(35rem,100svh)] flex-col overflow-x-clip pt-16 [--phone-h:clamp(21rem,58svh,36rem)] md:pt-20 lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto] lg:[--phone-h:min(100svh_-_17rem,44rem)]"
  >
    <div class="pointer-events-none relative z-10 px-gutter pt-3 md:pt-6 lg:self-center lg:pr-0">
      <h1 class="text-hero whitespace-nowrap">
        <span class="block">Телефон,</span>
        <span class="block">за который</span>
        <span class="block">отвечают лично</span>
      </h1>
      <p class="mt-3 max-w-[31em] text-[1.0625rem] leading-snug md:mt-6 md:text-lead">
        Б/у и новые смартфоны в Чирчике. Артём сам проверяет каждый аппарат и даёт гарантию до 6 месяцев.
      </p>
      <div class="mt-7 hidden flex-wrap gap-2.5 lg:flex">
        <BaseButton href="#phones" variant="dark" class="pointer-events-auto">Смотреть телефоны</BaseButton>
        <BaseButton :href="chatUrl" variant="outline" class="pointer-events-auto">Написать Артёму</BaseButton>
      </div>
    </div>

    <PhoneCarousel class="min-h-72 flex-1 lg:col-start-2 lg:row-span-2 lg:row-start-1" />

    <div class="absolute inset-x-0 bottom-0 z-10 px-gutter pb-4 lg:static lg:pb-10">
      <CarouselControls />
      <div class="mt-2.5 flex gap-2.5 lg:hidden">
        <BaseButton href="#phones" variant="dark" class="grow whitespace-nowrap max-md:px-4">Смотреть телефоны</BaseButton>
        <BaseButton :href="chatUrl" variant="light" class="whitespace-nowrap max-md:px-4">Написать<span class="max-md:sr-only">&nbsp;Артёму</span></BaseButton>
      </div>
    </div>
  </section>
</template>
