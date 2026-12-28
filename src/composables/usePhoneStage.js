// Главная сцена. Одна временная шкала, привязанная к прокрутке: вперёд и назад она проигрывается одинаково.
// Тексты и фон двигаются здесь, а 3D берёт отсюда текущее время (stage.time) и само решает, как стоит телефон.
import { onMounted, onUnmounted } from 'vue'
import { gsap, media } from '../motion/gsap'
import { smoothstep } from '../motion/math'
import { beats, SHOW, STEP, stageMoment } from '../motion/stageBeats'
import { useShow } from './useShow'

export function usePhoneStage(root) {
  const { slides, items, carousel, flood, stage } = useShow()
  let mm

  onMounted(() => {
    if (!root.value) return
    mm = gsap.matchMedia(root.value)

    mm.add({ pinned: media.pinned, wide: '(min-width: 768px)' }, ({ conditions }) => {
      if (!conditions.pinned) return // остаётся обычный список

      const parts = gsap.utils.toArray('.stage-slide', root.value).map((element) => ({
        text: element.querySelectorAll('[data-stage-text]'),
        action: element.querySelector('[data-stage-action]'),
        phone: element.querySelector('[data-stage-phone]'),
      }))
      const tones = slides.map(({ phone }) => phone.tone ?? 'sun')
      const tilt = conditions.wide ? 8 : 5
      const textIn = conditions.wide ? 0.5 : 0.6 // на узком экране ждём, пока телефон освободит место тексту
      const travel = () => window.innerHeight * 1.05
      const spot = { x: conditions.wide ? 75 : 50, y: conditions.wide ? 50 : 58 }

      // Пока сцена не доехала до верха экрана, цвет зависит от телефона на первом экране, потом от прокрутки сцены
      let ride = 0
      const paint = () => {
        if (ride === 1) {
          const { index, change } = stageMoment(timeline.time(), tones.length)
          return flood.mix(tones[index], tones[Math.min(index + 1, tones.length - 1)], smoothstep(0.2, 0.9, change), spot.x, spot.y)
        }
        if (ride === null) return
        const heroTone = items[carousel.active.value].phone.tone ?? 'sun'
        if (ride > 0 && heroTone !== tones[0]) flood.mix(heroTone, tones[0], smoothstep(0.1, 0.55, ride), spot.x, spot.y)
        else flood.set(heroTone)
      }
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: paint,
        scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom bottom', scrub: 0.3, invalidateOnRefresh: true },
      })

      parts.slice(1).forEach((next, i) => {
        const previous = parts[i]
        const start = i * STEP + SHOW
        const { change } = beats
        timeline
          .fromTo(previous.action, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 0, immediateRender: false, duration: change * 0.2 }, start)
          .fromTo(previous.text, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -28, immediateRender: false, duration: change * 0.3 }, start + change * 0.1)
          .to(previous.phone, { y: () => -travel(), rotation: -tilt, ease: 'power1.in', duration: change * 0.75 }, start)
          .fromTo(next.phone, { y: travel, rotation: tilt }, { y: 0, rotation: 0, ease: 'power1.out', duration: change * 0.75 }, start + change * 0.25)
          .fromTo(next.text, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: change * 0.3 }, start + change * textIn)
          .fromTo(next.action, { autoAlpha: 0 }, { autoAlpha: 1, duration: change * 0.2 }, start + change * 0.8)
      })
      timeline.to({}, { duration: SHOW }) // последний телефон остаётся в кадре
      stage.time = () => timeline.time()

      // Подъезд от первого экрана: текст появляется, когда телефон почти встал на место, а фон меняется на цвет сцены
      gsap.from([...parts[0].text, parts[0].action], {
        autoAlpha: 0,
        y: 24,
        ease: 'none',
        scrollTrigger: { trigger: root.value, start: 'top 18%', end: 'top 1%', scrub: true },
      })
      ride = null // до первой прокрутки фон не трогаем: первый экран ждёт, пока приземлится корона
      gsap.to({}, {
        scrollTrigger: {
          trigger: root.value,
          start: 'top bottom',
          end: 'top top',
          onUpdate: ({ progress }) => {
            if (!progress && ride === null) return
            ride = progress
            paint()
          },
        },
      })
      return () => (stage.time = () => 0)
    })
  })

  onUnmounted(() => mm?.revert())
}
