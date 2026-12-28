<script setup>
// Подпись к переднему телефону и стрелки. Те же действия, что пальцем, но для клавиатуры и мыши.
import { computed } from 'vue'
import { useShow } from '../../composables/useShow'
import { usePhoneDialog } from '../../composables/usePhoneDialog'
import { storageText } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'

const { items, carousel } = useShow()
const { openPhone } = usePhoneDialog()
const phone = computed(() => items[carousel.active.value].phone)

// Картинка переднего телефона лежит в карусели: из неё он вылетит в карточку
const open = () => {
  const images = document.querySelectorAll('[data-show-slot="hero"] [data-phone-image]')
  openPhone(phone.value, { currentTarget: images[carousel.active.value].parentElement })
}
</script>

<template>
  <div role="group" aria-label="Телефоны в наличии" class="flex items-center rounded-full bg-paper p-1 lg:w-fit lg:gap-1 lg:p-1.5">
    <button type="button" class="arrow order-1" aria-label="Предыдущий телефон" @click="carousel.step(-1)">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" /></svg>
    </button>
    <button
      type="button"
      class="order-2 flex min-h-11 min-w-0 grow items-center justify-center gap-x-2.5 rounded-full px-2 leading-tight hover:underline hover:underline-offset-4 lg:min-h-12 lg:min-w-[25rem] lg:text-lg"
      @click="open"
    >
      <span class="min-w-0 truncate"><span class="font-semibold">{{ phone.model }}</span><span class="max-[26rem]:hidden">, {{ storageText(phone) }}</span></span>
      <span class="shrink-0 font-bold">{{ formatPrice(phone.price) }}</span>
      <span class="sr-only">. Открыть карточку</span>
    </button>
    <button type="button" class="arrow order-3" aria-label="Следующий телефон" @click="carousel.step(1)">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7.5 4 6 6-6 6" /></svg>
    </button>
    <p class="sr-only" role="status">{{ phone.model }}, {{ formatPrice(phone.price) }}</p>
  </div>
</template>

<style scoped>
@reference '../../styles/base.css';
.arrow {
  @apply grid size-11 shrink-0 place-items-center rounded-full bg-ink text-paper transition-transform duration-200 active:scale-90 lg:size-12;
}
</style>
