// Перелёт телефона из сетки в открытую карточку и обратно.
// Летит временная копия картинки, а оригиналы на это время скрыты: так перелёт не обрезают края карточки.
import { onUnmounted } from 'vue'
import { gsap, allowsMotion } from '../motion/gsap'

const FLIGHT = 0.5

// Где на экране видна сама картинка внутри рамки с object-fit: contain
function pictureRect(img) {
  const box = img.getBoundingClientRect()
  const style = getComputedStyle(img)
  const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
  const scale = Math.min((box.width - padX) / img.naturalWidth, box.height / img.naturalHeight)
  const width = img.naturalWidth * scale
  const height = img.naturalHeight * scale
  const alignY = parseFloat(style.objectPosition.split(' ')[1]) / 100
  return { x: box.left + (box.width - width) / 2, y: box.top + (box.height - height) * alignY, width, height }
}

const canFlyFrom = (img) => {
  if (!img?.isConnected || !img.naturalWidth) return false
  const { top, bottom, width } = img.getBoundingClientRect()
  return width > 0 && bottom > 0 && top < window.innerHeight
}

export function usePhoneFlight({ dialog, panel, scrim }) {
  let timeline
  let cleanUp = () => {}

  const stop = () => {
    timeline?.kill()
    cleanUp()
  }

  // Копия стоит на месте to, а начинает движение (или заканчивает его) в from
  const makeCopy = (img, place) => {
    const copy = img.cloneNode()
    copy.removeAttribute('class')
    copy.removeAttribute('data-replaced-by-3d')
    copy.alt = ''
    copy.style.cssText = `position:fixed;left:0;top:0;z-index:20;max-width:none;pointer-events:none;transform-origin:0 0;width:${place.width}px;height:${place.height}px`
    dialog.value.append(copy)
    return copy
  }
  const at = (rect, base) => ({ x: rect.x, y: rect.y, scaleX: rect.width / base.width, scaleY: rect.height / base.height })

  // Событие phone-away слушает 3D: вместе с картинкой прячется и объёмный телефон
  const setAway = (img, detail) => {
    img.style.visibility = detail ? 'hidden' : ''
    img.dispatchEvent(new CustomEvent('phone-away', { detail, bubbles: true }))
  }
  const hideDuringFlight = (copy, ...images) => {
    images.forEach((img) => setAway(img, true))
    cleanUp = () => {
      copy.remove()
      images.forEach((img) => setAway(img, false))
      cleanUp = () => {}
    }
  }

  async function open(sourceImage, getCutout, landed) {
    if (!allowsMotion()) return landed()
    stop()
    gsap.set([panel.value, scrim.value], { opacity: 0 })
    const cutout = getCutout()
    await cutout.decode().catch(() => {})
    if (!dialog.value?.open) return

    timeline = gsap.timeline()
    timeline.to(scrim.value, { opacity: 1, duration: 0.25 }, 0).to(panel.value, { opacity: 1, duration: 0.3 }, 0.1)
    if (!canFlyFrom(sourceImage) || !cutout.naturalWidth) return timeline.call(landed)

    const to = pictureRect(cutout)
    const copy = makeCopy(cutout, to)
    hideDuringFlight(copy, sourceImage, cutout)
    timeline.fromTo(copy, at(pictureRect(sourceImage), to), { ...at(to, to), duration: FLIGHT, ease: 'power3.inOut' }, 0)
    timeline.call(() => {
      cleanUp()
      landed()
    })
  }

  function close(sourceImage, getCutout, done) {
    if (!allowsMotion()) return done()
    stop()
    const cutout = getCutout()
    const finish = () => {
      cleanUp()
      done()
    }
    timeline = gsap.timeline({ onComplete: finish })
    if (canFlyFrom(sourceImage) && cutout.naturalWidth) {
      const from = pictureRect(cutout)
      const to = pictureRect(sourceImage)
      const copy = makeCopy(cutout, from)
      hideDuringFlight(copy, sourceImage, cutout)
      timeline.fromTo(copy, at(from, from), { ...at(to, from), duration: FLIGHT * 0.85, ease: 'power3.inOut' }, 0)
    }
    timeline.to([panel.value, scrim.value], { opacity: 0, duration: 0.25 }, 0)
  }

  onUnmounted(stop)
  return { open, close, stop }
}
