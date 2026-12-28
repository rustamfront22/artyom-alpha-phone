// Телефон в открытой карточке: крутится пальцем или мышью, переворачивается по кнопке и просвечивается рентгеном.
import { Group } from 'three'
import { createView, focusOn } from '../engine'
import { createPhone } from '../models/phones'
import { createScreen } from '../models/screens'
import { createShadow } from '../models/shadow'
import { createXray } from '../models/xray'
import { gsap } from '../../motion/gsap'
import { clamp, damp } from '../../motion/math'
import { pictureBox } from './card'

const FULL = Math.PI * 2

export function createTurntable({ canvas, image, phone, facts, highlight, onReady }) {
  const pose = { turn: 0, tilt: 0, line: 0, fill: 1, level: facts.level, power: 1 }
  let spin = 0 // скорость после броска
  let film = null
  let drag = null
  let away = false
  let box = null

  const model = createPhone(phone.id)
  const size = model.userData
  const screen = createScreen(model, facts)
  const xray = createXray(model, { percent: phone.batteryPercent, highlight })
  const holder = new Group().add(model)
  const shadow = createShadow()

  const view = createView(canvas, {
    lens: (_, h) => h * 3.4, // так же, как в каталоге: в покое совпадает с картинкой
    onResize: () => (box = null),
    onFirstFrame: onReady,
    update(time, dt) {
      box ??= pictureBox(image, canvas)
      if (!drag && spin) {
        pose.turn += spin * dt
        spin *= 1 - damp(2.4, dt)
        if (Math.abs(spin) < 0.02) spin = 0
      }
      if (!drag && pose.tilt && !film?.isActive()) {
        pose.tilt *= 1 - damp(5, dt)
        if (Math.abs(pose.tilt) < 0.001) pose.tilt = 0
      }
      const unit = box.height / size.h
      model.scale.setScalar(unit)
      view.camera.setViewOffset(view.width, view.height, view.width / 2 - box.x, view.height / 2 - box.y, view.width, view.height)
      holder.rotation.set(pose.tilt, pose.turn, 0)
      holder.visible = !away
      shadow.visible = !away && pose.line < 0.5
      shadow.position.set(-box.height * 0.012, -box.height * 0.045, -size.d * unit - 2)
      shadow.fit({ width: size.w * unit, height: size.h * unit, depth: size.d * unit, turn: pose.turn })
      shadow.material.opacity = 0.3 * (1 - pose.line * 2)
      screen.set({ level: pose.level, time })
      xray.set(pose.line, pose.fill)
      if (away) xray.beam.visible = false
      // пока виден экран, уровень на нём чуть колышется
      const front = Math.cos(pose.turn) < -0.15 && pose.line < 1
      return !away && (Boolean(spin || drag || pose.tilt) || front || film?.isActive())
    },
  })
  view.scene.add(shadow, holder, xray.beam)

  const play = (build) => {
    spin = 0
    film?.kill()
    film = gsap.timeline({ onUpdate: view.invalidate })
    build(film)
  }
  const nearestBack = () => Math.round(pose.turn / FULL) * FULL

  const onDown = (event) => {
    if (event.button) return
    film?.kill()
    film = null
    spin = 0
    drag = { x: event.clientX, y: event.clientY, time: event.timeStamp }
    canvas.setPointerCapture(event.pointerId)
    view.invalidate()
  }
  const onMove = (event) => {
    if (!drag) return
    const dx = event.clientX - drag.x
    const elapsed = Math.max(4, event.timeStamp - drag.time) / 1000
    const step = dx / (box?.height * 0.24 || 100)
    pose.turn += step
    pose.tilt = clamp(pose.tilt + (event.clientY - drag.y) / 260, -0.5, 0.5)
    spin = spin * 0.6 + clamp(step / elapsed, -14, 14) * 0.4
    drag = { x: event.clientX, y: event.clientY, time: event.timeStamp }
  }
  const onUp = (event) => {
    if (!drag) return
    if (event.timeStamp - drag.time > 90) spin = 0 // палец остановился раньше, чем поднялся
    drag = null
    view.invalidate()
  }
  const onAway = ({ detail }) => {
    away = detail
    view.invalidate()
  }
  // место картинки может поменяться и без изменения canvas: подпись стала длиннее
  const places = new ResizeObserver(() => {
    box = null
    view.invalidate()
  })
  places.observe(image)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  image.addEventListener('phone-away', onAway)

  return {
    // Телефон прилетел: показывает экран с процентом аккумулятора и поворачивается обратно
    greet() {
      focusOn(view)
      play((timeline) =>
        timeline
          .set(pose, { level: 0 }, 0)
          .to(pose, { turn: Math.PI, duration: 1, ease: 'power2.inOut' }, 0.1)
          .to(pose, { level: facts.level, duration: 1.2, ease: 'power3.out' }, 0.6)
          .to(pose, { turn: FULL - 0.32, duration: 1.2, ease: 'power3.inOut' }, 2.5),
      )
    },
    flip() {
      const target = (Math.round(pose.turn / Math.PI) + 1) * Math.PI
      play((timeline) => timeline.to(pose, { turn: target, tilt: 0, level: facts.level, duration: 0.9, ease: 'back.out(1.3)' }))
    },
    scan(on) {
      play((timeline) => {
        timeline.to(pose, { turn: nearestBack() - (on ? 0.32 : 0), tilt: 0, level: facts.level, duration: 0.8, ease: 'power2.inOut' }, 0)
        if (on) timeline.set(pose, { fill: 0 }, 0).to(pose, { line: 1, duration: 1.7, ease: 'power1.inOut' }, 0.35).to(pose, { fill: 1, duration: 1.1, ease: 'power2.out' }, 1.1)
        else timeline.to(pose, { line: 0, duration: 0.9, ease: 'power1.inOut' }, 0)
      })
    },
    // Перед закрытием возвращается в позу картинки, чтобы перелёт начался без скачка
    settle() {
      focusOn(null)
      spin = 0
      const target = nearestBack()
      const still = Math.abs(pose.turn - target) < 0.05 && !pose.line && !film?.isActive()
      return new Promise((resolve) => {
        if (still) return resolve()
        play((timeline) => timeline.to(pose, { turn: target, tilt: 0, line: 0, duration: 0.32, ease: 'power2.inOut' }).call(resolve))
      })
    },
    destroy() {
      focusOn(null)
      film?.kill()
      places.disconnect()
      screen.dispose()
      view.destroy()
    },
  }
}
