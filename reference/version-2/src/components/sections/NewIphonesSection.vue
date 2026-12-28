<script setup>
import BaseButton from '../ui/BaseButton.vue'
import { getNewIphones, getNewIphonesDate } from '../../services/catalog'
import { storageText } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'
import { newIphoneChatUrl } from '../../utils/telegram'
</script>

<template>
  <section class="shell grid gap-10 py-section lg:grid-cols-[1fr_1.35fr] lg:gap-20">
    <div>
      <h2 class="text-section">Новые iPhone</h2>
      <p class="mt-5 max-w-[30em] text-mute">
        Цены из прайса магазина от {{ getNewIphonesDate() }}. Перед поездкой уточните наличие нужного цвета.
      </p>
      <BaseButton :href="newIphoneChatUrl" class="mt-7">Спросить о наличии</BaseButton>
    </div>
    <ul>
      <li
        v-for="item in getNewIphones()"
        :key="item.model + item.color"
        class="flex items-baseline justify-between gap-5 border-b border-line py-5 first:pt-0 lg:first:pt-3"
      >
        <div>
          <h3 class="text-xl tracking-tight md:text-2xl">{{ item.model }}</h3>
          <p class="text-mute">{{ storageText(item) }}, {{ item.color }}</p>
        </div>
        <p class="shrink-0 text-xl font-bold tracking-tight md:text-2xl">{{ formatPrice(item.price) }}</p>
      </li>
    </ul>
  </section>
</template>
