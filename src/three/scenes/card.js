// Телефон в карточке каталога. В покое стоит ровно как картинка, но покачивается от прокрутки,
// поворачивается за мышью и при появлении разворачивается с ребра.
import { Group } from 'three'
import { createView } from '../engine'
import { createPhone } from '../models/phones'
import { createScreen } from '../models/screens'
import { createShadow } from '../models/shadow'
import { createSpring } from '../../motion/math'

// Где внутри рамки с object-contain стоит сама картинка
export const pictureBox = (image, canvas) => {
  const frame = image.getBoundingClientRect()
  const base = canvas.getBoundingClientRect()
  const ratio = image.naturalWidth / image.naturalHeight || 0.478
  const zoom = image.offsetWidth ? frame.width / image.offsetWidth : 1 // Flip может временно сжимать карточку
  const height = Math.min(frame.height, frame.width / ratio)
  const align = parseFloat(getComputedStyle(image).objectPosition.split(' ')[1]) / 100
  return {
    x: (frame.left + frame.width / 2 - base.left) / zoom,
    y: (frame.top + (frame.height - height) * align + height / 2 - base.top) / zoom,
    height: height / zoom,
  }
}

// Скорость прокрутки общая на все карточки
let last = { y: 0, time: 0 }
let speed = 0
const swinging = new Set()
const onScroll = () => {
  const now = performance.now()
  const elapsed = Math.max(8, now - last.time)
  speed = elapsed > 200 ? 0 : (window.scrollY - last.y) / elapsed
  last = { y: window.scrollY, time: now }
  swinging.forEach((swing) => swing(speed))
}

export function createCard({ canvas, image, tile, phone, facts, delay = 0, onReady }) {
  const turn = createSpring(0, { stiffness: 46, damping: 7.5 })
  const lean = createSpring(0, { stiffness: 60, damping: 9 })
  const lift = createSpring(1, { stiffness: 130, damping: 13 })
  let actor = null
  let box = null
  let away = false
  let wait = 0

  const build = () => {
    const model = createPhone(phone.id)
    const holder = new Group()
    holder.add(model)
    const shadow = createShadow()
    view.scene.add(shadow, holder)
    actor = { holder, model, shadow, size: model.userData, screen: null }
    turn.value = -1.75
    turn.velocity = 0
    wait = delay
  }

  const view = createView(canvas, {
    lens: (_, h) => h * 3.4,
    margin: '12%',
    onVisible: (visible) => {
      if (visible) swinging.add(swing)
      else swinging.delete(swing)
      if (swinging.size === 1 && visible) window.addEventListener('scroll', onScroll, { passive: true })
      if (!swinging.size) window.removeEventListener('scroll', onScroll)
    },
    onResize: () => (box = null),
    onFirstFrame: onReady,
    update(time, dt) {
      if (!actor) build()
      box ??= pictureBox(image, canvas)
      if (wait > 0) wait -= dt
      else turn.step(dt)
      lean.step(dt)
      lift.step(dt)
      const { holder, model, shadow, size } = actor
      const unit = (box.height / size.h) * lift.value
      model.scale.setScalar(unit)
      const x = box.x - view.width / 2
      const y = view.height / 2 - box.y
      // точка схода по центру телефона, чтобы в покое он совпадал с картинкой
      view.camera.setViewOffset(view.width, view.height, -x, y, view.width, view.height)
      holder.position.set(0, (lift.value - 1) * box.height * 0.6, 0)
      holder.rotation.set(lean.value, turn.value, 0)
      holder.visible = shadow.visible = !away
      shadow.position.set(-box.height * 0.012, holder.position.y - box.height * 0.045, -size.d * unit - 2)
      shadow.fit({ width: size.w * unit, height: size.h * unit, depth: size.d * unit, turn: turn.value })
      shadow.material.opacity = 0.3
      if (Math.abs(turn.value) > 1.45 && !actor.screen) {
        actor.screen = createScreen(model, facts)
        actor.screen.set({ level: facts.level })
      }
      return wait > 0 || !(turn.resting && lean.resting && lift.resting)
    },
  })

  const swing = (value) => {
    if (!actor || wait > 0) return
    turn.velocity += Math.max(-1.6, Math.min(1.6, value * 0.55))
    lean.velocity += Math.max(-0.8, Math.min(0.8, value * 0.22))
    view.invalidate()
  }
  const onMove = (event) => {
    if (event.pointerType === 'touch') return
    const area = tile.getBoundingClientRect()
    turn.target = ((event.clientX - area.left) / area.width - 0.5) * 1.5
    lean.target = ((event.clientY - area.top) / area.height - 0.5) * 0.4
    lift.target = 1.09
    view.invalidate()
  }
  const onLeave = () => {
    turn.target = lean.target = 0
    lift.target = 1
    view.invalidate()
  }
  const onAway = ({ detail }) => {
    away = detail
    if (detail) turn.value = turn.target = lean.value = lean.target = turn.velocity = lean.velocity = 0
    view.invalidate()
  }
  // Полный оборот: каталог перестроился
  const onNudge = () => {
    turn.velocity += 5
    view.invalidate()
  }
  tile.addEventListener('pointermove', onMove)
  tile.addEventListener('pointerleave', onLeave)
  image.addEventListener('phone-away', onAway)
  window.addEventListener('catalog-moved', onNudge)

  return () => {
    swinging.delete(swing)
    tile.removeEventListener('pointermove', onMove)
    tile.removeEventListener('pointerleave', onLeave)
    image.removeEventListener('phone-away', onAway)
    window.removeEventListener('catalog-moved', onNudge)
    view.destroy()
  }
}
