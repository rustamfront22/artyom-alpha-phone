// Каталог: при смене фильтра или порядка карточки переезжают на новые места.
import { nextTick, onMounted, onUnmounted, watch } from 'vue'
import { gsap, Flip, ScrollTrigger, allowsMotion } from '../motion/gsap'

export function useCatalogFlip(grid, sources) {
  let context
  onMounted(() => (context = gsap.context(() => {}, grid.value)))
  onUnmounted(() => context?.revert())

  // flush: 'pre' срабатывает до обновления страницы, поэтому успеваем запомнить старые места
  watch(
    sources,
    async () => {
      const cards = [...grid.value.children]
      const before = allowsMotion() ? Flip.getState(cards) : null
      Flip.killFlipsOf(cards)
      gsap.set(cards, { clearProps: 'all' }) // если прошлый переезд ещё не закончился
      await nextTick()
      ScrollTrigger.refresh() // высота каталога изменилась, сдвигаем точки следующих сцен
      if (!before) return
      window.dispatchEvent(new Event('catalog-moved')) // 3D-телефоны в карточках делают поворот

      context.add(() => {
        Flip.from(before, {
          targets: cards,
          duration: 0.5,
          ease: 'power2.inOut',
          absoluteOnLeave: true,
          onEnter: (items) => gsap.fromTo(items, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.3, delay: 0.15 }),
          onLeave: (items) => gsap.to(items, { opacity: 0, scale: 0.92, duration: 0.2 }),
          onComplete: () => gsap.set(cards, { clearProps: 'all' }),
        })
      })
    },
    { flush: 'pre' },
  )
}
