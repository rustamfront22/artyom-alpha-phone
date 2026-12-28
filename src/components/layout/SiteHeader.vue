<script setup>
import { chatUrl } from '../../utils/telegram'

const links = [
  { href: '#phones', label: 'Телефоны' },
  { href: '#honest', label: 'О минусах' },
  { href: '#new', label: 'Новые iPhone' },
  { href: '#shop', label: 'Магазин' },
]
</script>

<template>
  <!-- Лежит поверх первого экрана, чтобы цвет телефона заливал страницу до самого верха -->
  <header class="shell absolute inset-x-0 top-0 z-20 flex h-16 items-center justify-between gap-6 md:h-20">
    <a href="/" class="flex min-h-11 items-center gap-2.5 text-lg font-bold tracking-tight">
      <svg width="28" height="22" viewBox="0 0 26 20" aria-hidden="true" class="logo-crown fill-sun" data-logo-crown>
        <path d="M2 16 0 4l7 5 6-9 6 9 7-5-2 12zM2.4 17.6h21.2V20H2.4z" />
      </svg>
      Alpha Phone
    </a>
    <nav aria-label="Разделы" class="hidden md:block">
      <ul class="flex gap-7 lg:gap-9">
        <li v-for="link in links" :key="link.href">
          <a :href="link.href" class="flex min-h-11 items-center underline-offset-8 hover:underline">{{ link.label }}</a>
        </li>
      </ul>
    </nav>
    <a href="#shop" class="flex min-h-11 items-center font-medium underline underline-offset-4 md:hidden">Адрес и часы</a>
    <a :href="chatUrl" class="hidden min-h-11 items-center font-semibold underline underline-offset-8 lg:flex">Telegram</a>
  </header>
</template>
