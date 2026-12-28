// Секция о минусах: жёлтая линия прочерчивается, когда строка доходит до центра экрана.
import { onMounted, onUnmounted } from 'vue'
import { gsap, media } from '../motion/gsap'

export function useFlawUnderline(root) {
  let mm

  onMounted(() => {
    mm = gsap.matchMedia(root.value)
    mm.add(media.motion, () => {
      gsap.utils.toArray('[data-flaw]', root.value).forEach((flaw) => {
        gsap.from(flaw.querySelector('[data-flaw-line]'), {
          scaleX: 0,
          duration: 0.6,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: flaw, start: 'center center', toggleActions: 'play none none reverse' },
        })
      })
    })
  })

  onUnmounted(() => mm?.revert())
}
