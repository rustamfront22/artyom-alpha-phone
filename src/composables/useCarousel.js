// Карусель первого экрана: перетаскивание с инерцией, стрелки, выбор. Как это выглядит, решают слушатели onMove.
import { ref } from 'vue'
import { gsap, allowsMotion } from '../motion/gsap'

const DRAG_START = 6 // пикселей, после которых касание считается перетаскиванием

export function createCarousel(count, start) {
  const state = { position: start }
  const active = ref(start)
  const dragging = ref(false)
  const listeners = new Set()
  let goal = start
  let tween

  const wrap = (value) => ((value % count) + count) % count
  const notify = () => {
    active.value = wrap(Math.round(state.position))
    listeners.forEach((listener) => listener(state.position))
  }
  const moveTo = (target, options = {}) => {
    goal = target
    tween?.kill()
    if (!allowsMotion()) {
      state.position = target
      return notify()
    }
    tween = gsap.to(state, { position: target, duration: 0.65, ease: 'power3.out', onUpdate: notify, ...options })
    return tween
  }

  let pointer = null
  const onPointerDown = (event) => {
    if (event.button) return
    pointer = { id: event.pointerId, x: event.clientX, last: event.clientX, time: event.timeStamp, speed: 0, from: state.position, moved: false }
  }
  // unit: сколько пикселей нужно протащить, чтобы сменился один телефон
  const onPointerMove = (event, unit) => {
    if (!pointer || pointer.id !== event.pointerId) return
    const dx = event.clientX - pointer.x
    if (!pointer.moved) {
      if (Math.abs(dx) < DRAG_START) return
      pointer.moved = true
      pointer.x = event.clientX
      pointer.from = state.position
      dragging.value = true
      tween?.kill()
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    const elapsed = Math.max(1, event.timeStamp - pointer.time)
    pointer.speed = pointer.speed * 0.6 + ((event.clientX - pointer.last) / elapsed) * 0.4
    pointer.last = event.clientX
    pointer.time = event.timeStamp
    state.position = pointer.from - dx / unit
    notify()
  }
  // Возвращает true, если это было касание без движения
  const onPointerUp = (event, unit) => {
    if (!pointer || pointer.id !== event.pointerId) return false
    const { moved, speed, time } = pointer
    pointer = null
    dragging.value = false
    if (!moved) return event.type === 'pointerup'
    const throwBy = event.timeStamp - time > 90 ? 0 : (-speed * 230) / unit
    const near = Math.round(state.position + Math.max(-3, Math.min(3, throwBy)))
    moveTo(near, { duration: 0.75 })
    return false
  }

  return {
    state,
    active,
    dragging,
    count,
    moveTo,
    step: (direction) => moveTo(Math.round(goal) + direction),
    // Ближайшим путём по кругу
    select: (index) => {
      const delta = wrap(index - Math.round(state.position) + count / 2) - count / 2
      moveTo(Math.round(state.position) + Math.round(delta))
    },
    onMove: (listener) => {
      listeners.add(listener)
      listener(state.position)
      return () => listeners.delete(listener)
    },
    onPointerDown,
    onPointerMove,
    onPointerUp,
  }
}
