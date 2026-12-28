<script setup>
// Ссылка, если передан href, иначе кнопка.
defineProps({
  href: { type: String, default: '' },
  variant: { type: String, default: 'primary' }, // primary | dark | light | outline
})

const variants = {
  primary: 'bg-sun text-ink hover:bg-sun-deep',
  dark: 'bg-ink text-paper hover:bg-ink/85',
  light: 'bg-paper text-ink hover:bg-paper/80',
  outline: 'text-ink ring-2 ring-inset ring-ink hover:bg-ink hover:text-paper',
}
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    :href="href || undefined"
    :type="href ? undefined : 'button'"
    class="inline-flex min-h-13 items-center justify-center rounded-full px-6 text-center font-semibold leading-tight transition-colors duration-200 focus-visible:outline-ink"
    :class="variants[variant]"
  >
    <slot />
  </component>
</template>
