<script setup>
import { ref } from 'vue'
import CatalogFilters from './CatalogFilters.vue'
import PhoneCard from './PhoneCard.vue'
import { getCatalogDate } from '../../services/catalog'
import { useCatalogList } from '../../composables/useCatalogList'
import { useCatalogFlip } from '../../composables/useCatalogFlip'

const grid = ref(null)
const { brand, sort, sorted, isShown, shownCount, brands } = useCatalogList()
useCatalogFlip(grid, [brand, sort])
</script>

<template>
  <section class="shell py-section">
    <h2 class="text-section">В наличии сейчас</h2>
    <CatalogFilters v-model:brand="brand" v-model:sort="sort" :brands="brands" class="mt-7 md:mt-10" />
    <p class="sr-only" role="status">Показано телефонов: {{ shownCount }}</p>
    <ul ref="grid" class="relative mt-6 grid grid-cols-2 gap-x-3 gap-y-9 md:mt-8 md:grid-cols-3 md:gap-x-5 md:gap-y-12 lg:grid-cols-4">
      <li v-for="(phone, i) in sorted" :key="phone.id" :data-flip-id="phone.id" :class="{ hidden: !isShown(phone) }">
        <PhoneCard :phone="phone" :order="i" />
      </li>
    </ul>
    <p class="mt-10 max-w-[46em] text-[0.9375rem] text-mute">
      Наличие и цены по каналу магазина на {{ getCatalogDate() }}. На витрине показаны изображения моделей. Живые фото
      самого аппарата открываются в карточке.
    </p>
  </section>
</template>
