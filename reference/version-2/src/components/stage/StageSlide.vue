<script setup>
import BaseButton from '../ui/BaseButton.vue'
import { cutoutUrl } from '../../utils/images'
import { stageText } from '../../utils/phoneText'
import { formatPrice } from '../../utils/price'
import { usePhoneDialog } from '../../composables/usePhoneDialog'

defineProps({
  phone: { type: Object, required: true },
  color: { type: String, required: true },
})
const { openPhone } = usePhoneDialog()
</script>

<template>
  <!-- Без закрепления это обычный блок со своим фоном; с закреплением все блоки лежат друг на друге -->
  <article
    class="stage-slide pinned:pointer-events-none pinned:absolute pinned:inset-0 pinned:bg-transparent!"
    :style="{ backgroundColor: `var(--color-${color})` }"
    :data-color="color"
    data-phone
  >
    <div
      class="shell grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-4 pt-7 pb-6 max-md:pinned:pb-[calc(var(--spacing-contact-bar)+1rem)] md:grid-cols-[1.25fr_1fr] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-10 md:gap-y-8 md:py-10"
    >
      <div class="md:row-start-2" data-stage-text>
        <h3 class="text-stage">{{ phone.model }}</h3>
        <p class="mt-3 max-w-[26em] md:mt-6 md:text-lead">{{ stageText(phone) }}</p>
        <p class="mt-2 text-[1.75rem] font-bold tracking-tight md:mt-6 md:text-[2.75rem]">{{ formatPrice(phone.price) }}</p>
      </div>
      <div class="flex min-h-0 items-center justify-center md:col-start-2 md:row-span-4 md:row-start-1" data-stage-phone>
        <img
          :src="cutoutUrl(phone.id)"
          :alt="`${phone.model}, изображение модели`"
          width="386"
          height="807"
          loading="lazy"
          decoding="async"
          data-phone-image
          class="h-[25rem] pinned:h-[min(100%,25rem)] w-full max-w-75 object-contain drop-shadow-[0_18px_22px_rgb(0_0_0/0.22)] md:h-[39rem] md:pinned:h-[min(78svh,39rem)]"
        />
      </div>
      <div class="md:row-start-3" data-stage-action>
        <BaseButton variant="dark" class="pointer-events-auto max-md:w-full" @click="openPhone(phone, $event)">Рассмотреть</BaseButton>
      </div>
    </div>
  </article>
</template>
