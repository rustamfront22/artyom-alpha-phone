<script setup>
import { ref } from 'vue'
import PhoneImage from '../ui/PhoneImage.vue'
import { honestExamples } from '../../data/showcase'
import { getPhoneById } from '../../services/catalog'
import { nameWithPrice } from '../../utils/phoneText'
import { usePhoneDialog } from '../../composables/usePhoneDialog'
import { useFlawUnderline } from '../../composables/useFlawUnderline'

const root = ref(null)
const { openPhone } = usePhoneDialog()
useFlawUnderline(root)
const examples = honestExamples.map(getPhoneById).filter((phone) => phone?.flaw)

const promises = [
  { title: '6 месяцев гарантии', text: 'На каждый телефон из каталога на этой странице.' },
  { title: 'Проверка при вас', text: 'Приезжаете в магазин и смотрите аппарат лично до оплаты.' },
  { title: 'Рассрочка', text: 'Можно забрать телефон сейчас и платить частями. Условия подскажет Артём.' },
]
</script>

<template>
  <section ref="root" class="bg-night text-paper">
    <div class="shell py-section">
      <h2 class="max-w-[14ch] text-section">О минусах говорим до покупки</h2>
      <p class="mt-6 max-w-[34em] text-lead text-night-mute">
        У б/у телефона бывает история. Она написана в объявлении, а не всплывает дома. Вот три примера из каталога.
      </p>

      <ul class="mt-14 md:mt-24">
        <li v-for="phone in examples" :key="phone.id">
          <button
            type="button"
            class="grid w-full grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-5 py-8 text-left md:grid-cols-[minmax(0,1fr)_10rem] md:gap-16 md:py-12"
            @click="openPhone(phone, $event)"
          >
            <span>
              <span class="inline-block" data-flaw>
                <span class="block text-[clamp(1.75rem,1rem+3.6vw,3.875rem)] font-bold leading-[1.05] tracking-[-0.035em]">{{ phone.flaw }}</span>
                <span class="mt-3 block h-1.5 origin-left bg-sun md:mt-4 md:h-2" data-flaw-line></span>
              </span>
              <span class="mt-4 block text-night-mute md:text-lead">{{ nameWithPrice(phone) }}</span>
            </span>
            <PhoneImage :phone="phone" />
          </button>
        </li>
      </ul>

      <dl class="mt-16 grid gap-8 md:mt-28 md:grid-cols-3 md:gap-12">
        <div v-for="promise in promises" :key="promise.title">
          <dt class="text-2xl font-bold tracking-tight">{{ promise.title }}</dt>
          <dd class="mt-2 max-w-[24em] text-night-mute">{{ promise.text }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
