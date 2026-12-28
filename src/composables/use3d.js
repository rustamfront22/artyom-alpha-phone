// Подключает объёмную версию. Сначала показывается обычная страница, потом, когда всё загрузилось, подъезжает 3D.
// Если 3D не потянуть или человек просил меньше движения, остаются картинки.
import { onMounted, onUnmounted } from 'vue'
import { allowsMotion } from '../motion/gsap'

const flag = (name) => new URLSearchParams(window.location.search).has(name)
const idle = (timeout = 800) =>
  new Promise((resolve) => (window.requestIdleCallback ? requestIdleCallback(resolve, { timeout }) : setTimeout(resolve, 60)))
const loaded = () =>
  new Promise((resolve) => (document.readyState === 'complete' ? resolve() : window.addEventListener('load', resolve, { once: true })))

let promise
export function load3d() {
  promise ??= (async () => {
    if (flag('static') || !allowsMotion()) return null
    if (navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory < 2)) return null
    await loaded()
    await idle()
    const three = await import('../three/index.js')
    if (!three.startEngine({ software: flag('soft3d') })) return null
    await Promise.all(['500', '700', '800'].map((weight) => document.fonts.load(`${weight} 20px Onest`, 'Аб12')))
    return three
  })().catch((error) => {
    console.warn('3D не запустилось, показываем картинки', error)
    return null
  })
  return promise
}

// Ждёт, пока элемент окажется недалеко от экрана: тяжёлые сцены собираются только к моменту, когда до них долистали
export const near = (element, margin = '130%') =>
  new Promise((resolve) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1).isIntersecting) return
        observer.disconnect()
        resolve()
      },
      { rootMargin: `${margin} 0%` },
    )
    observer.observe(element)
  })

// setup(three) вызывается, когда 3D готово; вернуть можно функцию очистки
export function use3d(setup) {
  let cleanUp
  let alive = true
  onMounted(async () => {
    const three = await load3d()
    if (!three || !alive) return
    try {
      cleanUp = await setup(three)
    } catch (error) {
      console.warn('Сцена не собралась, остаются картинки', error)
    }
    if (!alive) cleanUp?.()
  })
  onUnmounted(() => {
    alive = false
    cleanUp?.()
  })
}
