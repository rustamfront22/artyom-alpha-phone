<script setup>
import BaseButton from '../ui/BaseButton.vue'
import { shop, routeUrl, telHref } from '../../data/shop'
import { chatUrl } from '../../utils/telegram'
import { livePhotoUrls } from '../../utils/images'

const { daily, saturday } = shop.hours
const signPhoto = livePhotoUrls(shop.signPhotoId)[0]
</script>

<template>
  <section class="bg-soft">
    <div class="shell grid gap-10 py-section md:grid-cols-2 md:items-center xl:grid-cols-[30rem_1fr] lg:gap-20">
      <img
        :src="signPhoto"
        alt="iPhone в руке на фоне вывески Alpha Phone B-29"
        width="480"
        height="642"
        loading="lazy"
        decoding="async"
        class="aspect-[3/4] w-full max-w-120 rounded-[1.25rem] object-cover"
      />
      <div>
        <h2 class="text-section">Ищите вывеску B-29</h2>
        <dl class="mt-8 grid gap-x-10 gap-y-6 lg:grid-cols-2">
          <div>
            <dt class="text-mute">Адрес</dt>
            <dd class="mt-1 text-lg font-medium">{{ shop.city }}, {{ shop.spot }}<br />Код на карте: {{ shop.mapCode }}</dd>
          </div>
          <div>
            <dt class="text-mute">Часы работы</dt>
            <dd class="mt-1 text-lg font-medium">Каждый день {{ daily.from }}–{{ daily.to }}<br />Суббота до {{ saturday.to }}</dd>
          </div>
          <div v-for="person in shop.phones" :key="person.number">
            <dt class="text-mute">{{ person.name }}</dt>
            <dd>
              <a :href="telHref(person.number)" class="inline-flex min-h-11 items-center whitespace-nowrap text-lg font-medium underline underline-offset-4">{{ person.number }}</a>
            </dd>
          </div>
        </dl>
        <div class="mt-8 flex flex-wrap gap-2.5">
          <BaseButton :href="routeUrl" variant="dark">Построить маршрут</BaseButton>
          <BaseButton :href="chatUrl" variant="outline">Написать в Telegram</BaseButton>
        </div>
      </div>
    </div>
  </section>
</template>
