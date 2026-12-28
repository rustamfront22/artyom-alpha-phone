// Первый экран и главная сцена. Телефоны стоят каруселью, корона перепрыгивает на того, кто впереди.
// При прокрутке передний телефон уезжает в сцену, крутится и на ребре превращается в следующую модель.
//
// Начало координат сцены находится там, где на экране стоит главный телефон (точка схода), единица равна пикселю.
import { Color, Euler, Group, Quaternion, Vector3 } from 'three'
import { createView, warmUp } from '../engine'
import { createPhone } from '../models/phones'
import { createCrown } from '../models/crown'
import { createScreen } from '../models/screens'
import { createShadow } from '../models/shadow'
import { gsap } from '../../motion/gsap'
import { LENS, layouts, offsetOf, placeAt } from '../../motion/carouselLayout'
import { SHOW, STEP, beats, stageMoment } from '../../motion/stageBeats'
import { clamp, createSpring, damp, lerp, smoothstep } from '../../motion/math'
import { within } from '../../utils/layout'

const TAU = Math.PI * 2
const FULL_HEIGHT = 155 // мм: телефон такой высоты занимает место в карусели целиком
const breathe = () => new Promise((resolve) => (window.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 120 }) : setTimeout(resolve, 16)))

export async function createShow({ root, canvas, items, slides, carousel, flood, stage }) {
  const count = items.length
  const wideScreen = window.matchMedia('(min-width: 1024px)')
  const slideIndex = slides.map(({ id }) => items.findIndex(({ phone }) => phone.id === id))
  const hero = { x: 0, y: 0, height: 1 }
  const pinned = { slots: [], top: 1, end: 1 } // место телефона в каждом слайде сцены
  const logo = { x: 0, y: 0, size: 28 }
  let layout = layouts.narrow
  let rootHeight = 0

  const measureSlots = (view) => {
    layout = wideScreen.matches ? layouts.wide : layouts.narrow
    Object.assign(hero, within(root.querySelector('[data-show-slot="hero"]'), root))
    const inner = root.querySelector('[data-stage-inner]')
    const section = inner.parentElement
    pinned.slots = [...inner.querySelectorAll('[data-stage-phone] img')].map((image) => {
      const { x, y, height } = within(image, inner)
      const size = height * 0.83 // сверху остаётся место под корону
      return { x, y: y + (height - size) / 2, height: size }
    })
    pinned.top = section.offsetTop
    pinned.end = section.offsetTop + section.offsetHeight - inner.offsetHeight
    rootHeight = root.offsetHeight
    const crownBox = document.querySelector('[data-logo-crown]')?.getBoundingClientRect()
    if (crownBox) Object.assign(logo, { x: crownBox.left + crownBox.width / 2, y: crownBox.bottom + window.scrollY, size: crownBox.width })
    if (view) Object.assign(view.haze, { near: hero.height * (LENS + 0.4), far: hero.height * (LENS + 8.5) })
  }
  measureSlots()

  const view = createView(canvas, {
    lens: () => hero.height * LENS,
    onResize: measureSlots,
    update: (time, dt) => update(time, dt),
    onFirstFrame: () => {
      document.documentElement.classList.add('has-3d')
      begin()
    },
    margin: '0px',
  })
  view.ready = false
  measureSlots(view)

  // --- телефоны
  const order = items.map((_, i) => i).sort((a, b) => Math.abs(offsetOf(a, carousel.state.position, count, count / 2)) - Math.abs(offsetOf(b, carousel.state.position, count, count / 2)))
  const actors = []
  for (const i of order) {
    await breathe()
    const { phone, facts } = items[i]
    const model = createPhone(phone.id)
    const holder = new Group()
    holder.add(model)
    const shadow = createShadow()
    view.scene.add(shadow, holder)
    actors[i] = { holder, model, shadow, size: model.userData, screen: createScreen(model, facts), dip: createSpring(0, { stiffness: 210, damping: 13 }), tone: phone.tone ?? 'sun' }
  }
  const crown = createCrown()
  view.scene.add(crown)
  await breathe()
  await warmUp(view)

  // --- движение
  const wake = { amount: 0 }
  const pointer = { x: 0, y: 0, goalX: 0, goalY: 0 }
  const fog = { a: new Color('#ffffff'), b: new Color('#ffffff') }
  let scroll = window.scrollY
  let owner = carousel.active.value // на ком корона
  let started = false

  const seat = { position: new Vector3(), quaternion: new Quaternion(), scale: 1 }
  const flight = { active: false, t: 1, duration: 0.55, from: new Vector3(), fromTurn: new Quaternion(), fromScale: 1, arc: 0 }
  const squash = createSpring(1, { stiffness: 260, damping: 11 })
  const jaunty = new Quaternion().setFromEuler(new Euler(0.1, 0, -0.14))
  const spin = new Quaternion()
  const up = new Vector3(0, 1, 0)
  const point = new Vector3()

  const fly = (duration, arc) => {
    flight.from.copy(crown.position)
    flight.fromTurn.copy(crown.quaternion)
    flight.fromScale = crown.scale.x
    Object.assign(flight, { active: true, t: 0, duration, arc })
  }
  const land = () => {
    flight.active = false
    squash.velocity = -7
    actors[owner].dip.velocity = -hero.height * 0.55
    const { x, y } = vanish
    flood.wave(actors[owner].tone, (x / view.width) * 100, ((y - hero.height * 0.42) / view.height) * 100)
  }

  // Первый выход: телефоны просыпаются, карусель прокручивается кругом, корона прыгает с логотипа
  function begin() {
    started = true
    const calm = scroll > hero.height * 0.3 || carousel.dragging.value || carousel.state.position !== owner
    gsap.to(wake, { amount: 1, duration: 1.1, ease: 'power2.out' })
    if (calm) {
      if (scroll < pinned.top * 0.5) flood.wave(actors[carousel.active.value].tone, 50, 60)
      owner = carousel.active.value
      return
    }
    crown.position.set(logo.x - vanish.x, vanish.y - logo.y, 0)
    crown.quaternion.identity()
    crown.scale.setScalar(logo.size / crown.userData.width)
    fly(1.75, hero.height * 0.16)
    carousel.moveTo(carousel.state.position + count, { duration: 1.9, ease: 'power3.inOut' })
  }

  const stopListening = carousel.onMove(() => {
    if (!started || carousel.active.value === owner) return
    if (flight.active && flight.duration > 1) return // первый прыжок ждёт, пока карусель остановится
    owner = carousel.active.value
    fly(0.55, hero.height * 0.3)
  })
  const onPointer = (event) => {
    if (event.pointerType === 'touch') return
    pointer.goalX = (event.clientX / window.innerWidth) * 2 - 1
    pointer.goalY = (event.clientY / window.innerHeight) * 2 - 1
  }
  const onTilt = ({ gamma, beta }) => {
    if (gamma === null) return
    pointer.goalX = clamp(gamma / 32, -1, 1)
    pointer.goalY = clamp((beta - 45) / 40, -1, 1)
  }
  // Телефон вылетел в карточку: на это время прячем его здесь
  let away = false
  const onAway = ({ detail }) => (away = detail)
  root.addEventListener('phone-away', onAway)
  window.addEventListener('pointermove', onPointer, { passive: true })
  if (window.matchMedia('(pointer: coarse)').matches) window.addEventListener('deviceorientation', onTilt, { passive: true })

  const vanish = { x: hero.x, y: hero.y }
  const backTurn = () => (layout === layouts.wide ? -0.44 : -0.36)

  // Поворот телефона в сцене: спинка, экран, ребро, спинка следующего
  const stageTurn = (local, isLast) => {
    const back = backTurn()
    const { back: hold, turn, front, change } = beats
    if (local < hold) return back + 0.1 * (local / hold)
    if (local < hold + turn) return lerp(back + 0.1, Math.PI - 0.2, smoothstep(0, 1, (local - hold) / turn))
    const drift = Math.PI - 0.2 + 0.26 * clamp((local - hold - turn) / front)
    if (local < SHOW || isLast) return drift
    return lerp(Math.PI + 0.06, TAU + back, smoothstep(0, 1, (local - SHOW) / change))
  }

  function update(time, dt) {
    const page = window.scrollY
    scroll += (page - scroll) * damp(16, dt)
    if (Math.abs(page - scroll) < 0.3) scroll = page
    pointer.x += (pointer.goalX - pointer.x) * damp(5, dt)
    pointer.y += (pointer.goalY - pointer.y) * damp(5, dt)

    const ride = clamp(scroll / pinned.top) // дорога от первого экрана к сцене
    const eased = smoothstep(0, 1, ride)
    const { index, local, change } = stageMoment(ride < 1 ? 0 : stage.time(), slides.length)
    const here = pinned.slots[index]
    const next = pinned.slots[Math.min(index + 1, pinned.slots.length - 1)]
    const shift = smoothstep(0.2, 0.85, change)
    const spot = { x: lerp(here.x, next.x, shift), y: lerp(here.y, next.y, shift), height: lerp(here.height, next.height, shift) }
    const height = lerp(hero.height, spot.height, eased)

    // Слой с 3D чуть выше экрана на мобильном и отлипает раньше текста, поэтому сдвиг возвращаем
    const layerShift = Math.min(0, rootHeight - page - view.height)
    const leaving = Math.max(0, page - pinned.end)
    vanish.x = lerp(hero.x, spot.x, eased)
    vanish.y = lerp(hero.y, spot.y, eased) - layerShift - leaving
    view.camera.setViewOffset(view.width, view.height, view.width / 2 - vanish.x, view.height / 2 - vanish.y, view.width, view.height)

    // Кто сейчас главный и как повёрнут
    const active = carousel.active.value
    let main = active
    let turn = 0
    let hop = 0
    let fill = 0
    if (ride < 1) {
      const from = placeAt(layout, 0).turn * wake.amount
      turn = lerp(from, TAU + backTurn(), smoothstep(0.06, 0.98, ride))
      if (ride > 0 && turn > Math.PI / 2) main = slideIndex[0]
      hop = clamp((ride - 0.12) / 0.6)
      fill = smoothstep(0.3, 0.62, ride)
    } else {
      turn = stageTurn(local, index === slides.length - 1)
      const swapped = turn > Math.PI * 1.5
      main = slideIndex[swapped ? index + 1 : index]
      if (swapped) turn -= TAU
      hop = clamp((change - 0.08) / 0.84)
      fill = smoothstep(beats.back + beats.turn * 0.45, beats.back + beats.turn + beats.front * 0.5, local) * (swapped ? 0 : 1)
    }

    const calm = 1 - eased * 0.55
    actors.forEach((actor, i) => {
      const { holder, model, shadow, size, screen, dip } = actor
      const isMain = i === main
      const offset = offsetOf(i, carousel.state.position, count, layout.lead(count))
      const place = placeAt(layout, offset)
      const bob = Math.sin(time * 0.9 + i * 1.7) * hero.height * 0.007 * wake.amount
      const sway = Math.sin(time * 0.6 + i * 2.1) * 0.05 * wake.amount
      let shown = place.alpha
      let unit
      if (isMain && ride > 0) {
        unit = lerp(height / FULL_HEIGHT, height / size.h, eased)
        holder.position.set(0, bob, 0)
        holder.rotation.set(0.02 + pointer.y * 0.1, turn + (sway + pointer.x * 0.22) * calm, 0)
        shown = 1
      } else {
        // Остальные при прокрутке разъезжаются
        const away = ride * 2.4
        unit = hero.height / FULL_HEIGHT
        const near = 1 - clamp(Math.abs(offset))
        holder.position.set(place.x * hero.height * (1 + away), (-place.y - away * 0.12) * hero.height + bob + scroll * 0.3 * (ride > 0 ? 1 : 0), place.z * hero.height)
        holder.rotation.set((0.02 + pointer.y * 0.1 * near) * wake.amount, place.turn * wake.amount + sway + pointer.x * lerp(0.1, 0.22, near) * wake.amount, 0)
        if (ride > 0.62 || (ride > 0 && i === active && main !== active)) shown = 0
      }
      dip.step(dt)
      holder.position.y += dip.value
      model.scale.setScalar(unit)
      holder.visible = shadow.visible = shown > 0.02
      if (isMain && away) holder.visible = shadow.visible = false
      if (!holder.visible) return
      shadow.position.set(holder.position.x - height * 0.012, holder.position.y - height * 0.045, holder.position.z - size.d * unit - 2)
      shadow.fit({ width: size.w * unit, height: size.h * unit, depth: size.d * unit, turn: holder.rotation.y })
      shadow.material.opacity = 0.34 * shown * wake.amount
      screen.set({ level: isMain ? screen.level * fill : 0, time })
    })

    // --- корона
    const { holder, size } = actors[ride > 0 ? main : owner]
    const unit = holder.children[0].scale.x
    seat.scale = size.w * 0.285 * unit
    point.set(size.w * 0.02, size.h / 2 - 1.4, 0).multiplyScalar(unit).applyEuler(holder.rotation)
    seat.position.copy(holder.position).add(point)
    seat.quaternion.copy(holder.quaternion).multiply(jaunty)

    crown.visible = started
    if (flight.active) {
      flight.t = Math.min(1, flight.t + dt / flight.duration)
      const t = flight.t
      const go = smoothstep(0, 1, t)
      crown.position.lerpVectors(flight.from, seat.position, go)
      crown.position.y += 4 * t * (1 - t) * flight.arc
      crown.quaternion.slerpQuaternions(flight.fromTurn, seat.quaternion, go).multiply(spin.setFromAxisAngle(up, go * TAU))
      crown.scale.setScalar(lerp(flight.fromScale, seat.scale, go))
      if (t === 1) {
        owner = carousel.active.value
        land()
      }
    } else {
      crown.position.copy(seat.position)
      crown.quaternion.copy(seat.quaternion)
      if (hop > 0 && hop < 1) {
        crown.position.y += 4 * hop * (1 - hop) * height * 0.3
        crown.quaternion.multiply(spin.setFromAxisAngle(up, smoothstep(0, 1, hop) * TAU))
      }
      const settle = squash.step(dt)
      const stretch = hop > 0 && hop < 1 ? 1 + 0.12 * Math.sin(hop * Math.PI) : settle
      crown.scale.set(seat.scale / Math.sqrt(stretch), seat.scale * stretch, seat.scale / Math.sqrt(stretch))
      if (ride > 0) owner = ride < 1 && main === active ? active : main
      if (ride === 0 && owner !== active) owner = active
    }

    // Блики медленно ползут по корпусам
    view.scene.environmentRotation.set(0, Math.sin(time * 0.23) * 0.35 + pointer.x * 0.35, 0)

    // Дальние телефоны тонут в цвете фона
    const { from, to, amount } = flood.state
    fog.a.set(flood.cssColor(from))
    fog.b.set(flood.cssColor(to))
    view.haze.color.copy(fog.a).lerp(fog.b, smoothstep(0.2, 0.8, amount))
    return true
  }

  measureSlots(view)
  view.ready = true
  view.measure()

  return () => {
    stopListening()
    root.removeEventListener('phone-away', onAway)
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('deviceorientation', onTilt)
    view.destroy()
  }
}
