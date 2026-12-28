// Сцена 2. Одна временная шкала, привязанная к прокрутке: вперёд и назад она проигрывается одинаково.
//
//   пауза → смена → пауза → смена → пауза → смена → пауза
//
// Во время смены старый телефон уходит вверх с поворотом, новый приходит снизу,
// текст меняется в середине, а цвет экрана перетекает всё это время.
import { onMounted, onUnmounted } from 'vue'
import { gsap, media } from '../motion/gsap'

const HOLD = 0.45 // пауза, чтобы успеть прочитать цену
const CHANGE = 1 // длительность одной смены

const tokenColor = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()

export function usePhoneStage(root) {
  let mm

  onMounted(() => {
    if (!root.value) return
    mm = gsap.matchMedia(root.value)

    mm.add({ pinned: media.pinned, wide: '(min-width: 768px)' }, ({ conditions }) => {
      if (!conditions.pinned) return // остаётся обычный список

      const slides = gsap.utils.toArray('.stage-slide', root.value).map((element) => ({
        text: element.querySelectorAll('[data-stage-text]'),
        action: element.querySelector('[data-stage-action]'),
        phone: element.querySelector('[data-stage-phone]'),
        color: tokenColor(element.dataset.color),
      }))
      const tilt = conditions.wide ? 8 : 5
      // на узком экране ждём, пока старый телефон уйдёт с места текста
      const textIn = conditions.wide ? 0.46 : 0.58
      const travel = () => window.innerHeight * 1.05

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.value,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
          invalidateOnRefresh: true,
        },
      })

      slides.slice(1).forEach((next, i) => {
        const previous = slides[i]
        const start = HOLD + i * (CHANGE + HOLD)

        timeline
          .fromTo(root.value, { backgroundColor: previous.color }, { backgroundColor: next.color, immediateRender: false, duration: CHANGE }, start)
          .to(previous.action, { autoAlpha: 0, duration: CHANGE * 0.2 }, start)
          .to(previous.text, { autoAlpha: 0, y: -28, duration: CHANGE * 0.3 }, start + CHANGE * 0.12)
          .to(previous.phone, { y: () => -travel(), rotation: -tilt, ease: 'power1.in', duration: CHANGE * 0.75 }, start)
          .fromTo(
            next.phone,
            { y: travel, rotation: tilt },
            { y: 0, rotation: 0, ease: 'power1.out', duration: CHANGE * 0.75 },
            start + CHANGE * 0.25,
          )
          .fromTo(next.text, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: CHANGE * 0.3 }, start + CHANGE * textIn)
          .fromTo(next.action, { autoAlpha: 0 }, { autoAlpha: 1, duration: CHANGE * 0.2 }, start + CHANGE * 0.8)
      })
      timeline.to({}, { duration: HOLD }) // последняя пауза перед каталогом
    })
  })

  onUnmounted(() => mm?.revert())
}
