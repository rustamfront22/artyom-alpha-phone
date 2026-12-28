// Новые iPhone: выбрали строку прайса, и новый цвет заливает телефон снизу вверх, пока он делает оборот.
// Краска идёт волной за счёт двух одинаковых моделей: старая видна выше линии, новая ниже.
import { Group, Plane, Vector3 } from 'three'
import { createView, warmUp } from '../engine'
import { paintable, unibody } from '../models/phones'
import { createScreen } from '../models/screens'
import { createShadow } from '../models/shadow'
import { gsap } from '../../motion/gsap'
import { clamp, damp } from '../../motion/math'
import { within } from '../../utils/layout'

const FULL = Math.PI * 2
const TILT = -0.42
const MAX = 163.4 / 150 // во сколько раз Pro Max больше

const isMax = (item) => item.model.includes('Max')

export async function createFinishes({ canvas, slot, items, onReady }) {
  const pose = { turn: TILT, line: 1, size: isMax(items[0]) ? MAX : 1, drop: 0 }
  const pointer = { x: 0, y: 0, goalX: 0, goalY: 0 }
  const box = { x: 0, y: 0, height: 1 }
  const above = new Plane(new Vector3(0, 1, 0), 0)
  const below = new Plane(new Vector3(0, -1, 0), 0)

  const view = createView(canvas, {
    lens: (_, h) => h * 3,
    margin: '5%',
    onResize: (current) => {
      Object.assign(box, within(slot, canvas.offsetParent))
      box.x -= canvas.offsetLeft
      box.y -= canvas.offsetTop
      box.height = Math.min(slot.offsetHeight / 1.08, slot.offsetWidth * 1.75)
      current.camera.setViewOffset(current.width, current.height, current.width / 2 - box.x, current.height / 2 - box.y, current.width, current.height)
    },
    onFirstFrame: onReady,
    update,
  })
  view.ready = false

  const makeSide = (plane) => {
    const model = unibody()
    const { materials, paint } = paintable(model)
    for (const material of materials) material.clippingPlanes = [plane]
    let screen = null
    return {
      model,
      dress(item, tone) {
        paint(item.tone)
        screen?.dispose()
        screen = createScreen(model, { number: String(item.storageGb), unit: '', label: 'гигабайт памяти', name: item.model, details: item.color, level: 1, tone })
        const { material } = model.getObjectByName('screen')
        material.clipping = true
        material.clippingPlanes = [plane]
        screen.set({ level: 1 })
      },
    }
  }
  const old = makeSide(above)
  const fresh = makeSide(below)
  const size = old.model.userData
  const holder = new Group().add(old.model, fresh.model)
  const shadow = createShadow()
  view.scene.add(shadow, holder)

  const tones = { wine: '#d98a99', graphite: '#c9c9cf', silver: '#ffffff' }
  let current = items[0]
  old.dress(current, tones[current.tone])
  fresh.dress(current, tones[current.tone])

  const onPointer = (event) => {
    if (event.pointerType === 'touch') return
    pointer.goalX = (event.clientX / window.innerWidth) * 2 - 1
    pointer.goalY = (event.clientY / window.innerHeight) * 2 - 1
    view.invalidate()
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  let film = null
  function update(time, dt) {
    pointer.x += (pointer.goalX - pointer.x) * damp(5, dt)
    pointer.y += (pointer.goalY - pointer.y) * damp(5, dt)
    const unit = (box.height / size.h) * pose.size
    old.model.scale.setScalar(unit)
    fresh.model.scale.setScalar(unit)
    const bob = Math.sin(time * 0.9) * box.height * 0.008
    holder.position.y = bob - pose.drop * box.height
    holder.rotation.set(0.05 + pointer.y * 0.1, pose.turn + pointer.x * 0.24 + Math.sin(time * 0.6) * 0.05, 0)

    // линия краски чуть качается, как поверхность в ведре
    const y = holder.position.y + (pose.line * 1.12 - 0.56) * size.h * unit
    const swell = Math.sin(pose.line * Math.PI)
    above.normal.set(Math.sin(time * 5) * 0.13 * swell, 1, 0).normalize()
    below.normal.copy(above.normal).negate()
    above.constant = -y * above.normal.y
    below.constant = y * above.normal.y
    old.model.visible = pose.line < 1
    fresh.model.visible = pose.line > 0

    const turned = holder.rotation.y
    shadow.position.set(-box.height * 0.014, holder.position.y - box.height * 0.045, -size.d * unit - 2)
    shadow.fit({ width: size.w * unit, height: size.h * unit, depth: size.d * unit, turn: turned })
    shadow.material.opacity = 0.34
    view.scene.environmentRotation.set(0, Math.sin(time * 0.3) * 0.3 + pointer.x * 0.3, 0)
    return true
  }

  await warmUp(view)
  view.ready = true
  view.measure()

  return {
    select(item) {
      if (item === current) return
      film?.kill()
      // прошлая заливка могла не закончиться: начинаем с того цвета, которого на телефоне больше
      if (pose.line > 0.5) old.dress(current, tones[current.tone])
      current = item
      fresh.dress(item, tones[item.tone])
      pose.line = 0
      pose.turn = clamp(((pose.turn - TILT) % FULL) + TILT, TILT - 0.4, TILT + FULL)
      film = gsap
        .timeline({ onComplete: () => (pose.turn = TILT) })
        .to(pose, { turn: TILT + FULL, duration: 1.5, ease: 'power2.inOut' }, 0)
        .to(pose, { line: 1, duration: 1.15, ease: 'power1.inOut' }, 0.12)
        .to(pose, { size: isMax(item) ? MAX : 1, duration: 0.7, ease: 'back.out(2)' }, 0.75)
    },
    // Первый выход: телефон поднимается снизу и делает оборот
    enter() {
      film?.kill()
      pose.drop = 1.25
      film = gsap
        .timeline({ onComplete: () => (pose.turn = TILT) })
        .to(pose, { drop: 0, duration: 1.2, ease: 'back.out(1.15)' }, 0)
        .fromTo(pose, { turn: TILT - FULL }, { turn: TILT, duration: 1.6, ease: 'power3.out' }, 0)
    },
    destroy() {
      film?.kill()
      window.removeEventListener('pointermove', onPointer)
      view.destroy()
    },
  }
}
