// Первый экран: телефоны один раз поднимаются снизу, от центра к краям.
import { onMounted, onUnmounted } from 'vue'
import { gsap, media } from '../motion/gsap'

export function useHeroIntro(row) {
  let mm

  onMounted(() => {
    if (!row.value) return
    mm = gsap.matchMedia(row.value)
    mm.add(media.motion, () => {
      const visible = [...row.value.children].filter((item) => item.offsetParent)
      gsap.from(visible, {
        yPercent: 115,
        duration: 0.7,
        ease: 'power3.out',
        stagger: { each: 0.07, from: 'center' },
        clearProps: 'transform',
      })
    })
  })

  onUnmounted(() => mm?.revert())
}
