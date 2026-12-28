<script setup>
const steps = [
  { title: 'Напишите Артёму', text: 'В Telegram или по телефону. Уточните, что аппарат ещё в наличии, и договоритесь о встрече.' },
  { title: 'Приезжайте и проверьте', text: 'Камеры, экран, Face ID, аккумулятор: всё смотрите сами, без спешки.' },
  { title: 'Забирайте с гарантией', text: 'Есть вопрос после покупки? Пишите тому же человеку, у которого купили.' },
]
</script>

<template>
  <section class="bg-soft">
    <div class="shell pt-section">
      <h2 class="text-section">Как купить</h2>
      <ol class="mt-10 grid gap-9 md:mt-16 md:grid-cols-3 md:gap-12">
        <li v-for="(step, index) in steps" :key="step.title" class="grid grid-cols-[3.25rem_1fr] md:block">
          <span class="text-5xl font-bold leading-none tracking-tighter md:text-7xl" aria-hidden="true">{{ index + 1 }}</span>
          <div class="md:mt-6">
            <h3 class="text-xl tracking-tight md:text-2xl">{{ step.title }}</h3>
            <p class="mt-2 max-w-[26em] text-mute">{{ step.text }}</p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>
