// Заливка фона цветом телефона: новый цвет расходится кругом от точки, где стоит телефон.
import { gsap, allowsMotion } from '../motion/gsap'

const cssColor = (tone) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${tone}`).trim()
const themeMeta = () => document.querySelector('meta[name="theme-color"]')

// page: заливка первого экрана, она меняет ещё и цвет панели браузера
export function createFlood({ page = true } = {}) {
  let elements = null
  let tween
  // from и to это имена цветов, amount 0..1 показывает, насколько разошёлся круг
  const state = { from: 'paper', to: 'paper', amount: 0, x: 50, y: 50 }
  let painted = {}

  const paint = () => {
    if (!elements) return
    const { from, to, amount, x, y } = state
    if (painted.from !== from) elements.base.style.backgroundColor = cssColor(from)
    if (painted.to !== to) elements.wave.style.backgroundColor = cssColor(to)
    elements.wave.style.clipPath = `circle(${(amount * 150).toFixed(2)}% at ${x.toFixed(2)}% ${y.toFixed(2)}%)`
    elements.wave.style.visibility = amount > 0 ? 'visible' : 'hidden'
    const current = amount > 0.5 ? to : from
    if (page && painted.current !== current) {
      themeMeta()?.setAttribute('content', cssColor(current))
      document.documentElement.classList.toggle('flooded', current !== 'paper')
    }
    painted = { from, to, current }
  }

  return {
    state,
    attach(base, wave) {
      elements = { base, wave }
      painted = {}
      paint()
    },
    set(tone) {
      tween?.kill()
      Object.assign(state, { from: tone, to: tone, amount: 0 })
      paint()
    },
    // Волна по времени: корона приземлилась или выбран другой телефон
    wave(tone, x = 50, y = 50) {
      if (!allowsMotion()) return this.set(tone)
      if (tone === (state.amount > 0 ? state.to : state.from)) return
      tween?.kill()
      Object.assign(state, { from: state.amount > 0.35 ? state.to : state.from, to: tone, amount: 0, x, y })
      tween = gsap.to(state, {
        amount: 1,
        duration: 1,
        ease: 'power2.inOut',
        onUpdate: paint,
        onComplete: () => this.set(tone),
      })
    },
    // Смешение по прокрутке: положение круга задаётся снаружи
    mix(from, to, amount, x, y) {
      tween?.kill()
      Object.assign(state, { from, to, amount, x, y })
      paint()
    },
    cssColor,
  }
}
