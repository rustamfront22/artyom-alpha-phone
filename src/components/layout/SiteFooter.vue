<script setup>
import { shop } from '../../data/shop'

const links = [
  { href: shop.instagramUrl, label: 'Instagram' },
  { href: shop.telegramChannelUrl, label: 'Telegram-канал' },
  { href: `https://t.me/${shop.telegramBot}`, label: 'Магазин в Telegram' },
]
</script>

<template>
  <!-- На мобильном снизу оставлено место под закреплённую кнопку -->
  <footer class="bg-soft pb-[calc(var(--spacing-contact-bar)+env(safe-area-inset-bottom))] md:pb-0">
    <div class="shell border-t border-line py-8 text-[0.9375rem] text-mute md:flex md:items-center md:justify-between md:gap-8">
      <ul class="flex flex-wrap gap-x-7">
        <li v-for="link in links" :key="link.href">
          <a :href="link.href" class="flex min-h-11 items-center text-ink underline underline-offset-4">{{ link.label }}</a>
        </li>
      </ul>
      <p class="mt-4 md:mt-0">Названия марок принадлежат их владельцам. Концепт сайта: ER WEB STUDIO.</p>
    </div>
  </footer>
</template>
