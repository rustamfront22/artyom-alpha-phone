// Подключение GSAP в одном месте. Композаблы берут gsap и плагины отсюда.
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(ScrollTrigger, Flip)

export const media = {
  motion: '(prefers-reduced-motion: no-preference)',
  // должно совпадать с вариантом pinned в styles/tokens.css
  pinned: '(prefers-reduced-motion: no-preference) and (min-height: 480px)',
}
export const allowsMotion = () => window.matchMedia(media.motion).matches

export { gsap, ScrollTrigger, Flip }
