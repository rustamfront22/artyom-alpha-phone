// Секция о минусах: тёмная комната и фонарик. При прокрутке луч находит дефект, мы подъезжаем вплотную,
// и маркер обводит место. Телефон с заменённой камерой просвечивается рентгеном.
// Единица сцены равна пикселю, начало координат в середине места, отведённого телефону в вёрстке.
import { Group, MeshStandardMaterial, Raycaster, SpotLight, Vector3 } from 'three'
import { createView, warmUp } from '../engine'
import { createPhone } from '../models/phones'
import { createChip, createMark, createScratch } from '../models/flaws'
import { createXray } from '../models/xray'
import { ownMaterials } from '../models/kit'
import { clamp, damp, lerp, smoothstep } from '../../motion/math'
import { within } from '../../utils/layout'

// field: сколько миллиметров телефона видно в упор. Пары: поза телефона целиком и вблизи.
const kinds = {
  chip: { field: 40, turn: [-0.75, -0.42], tilt: [0.1, 0.36], roll: [0, 0.1], mark: [5, 4.5, 0.7] },
  scratch: { field: 66, turn: [Math.PI + 0.75, Math.PI - 0.4], tilt: [0.08, 0.24], roll: [0, -0.05], mark: [14.5, 8.6, 1] },
  camera: { field: 74, turn: [-0.6, -0.34], tilt: [0.06, 0.14], roll: [0, 0.03], mark: [25, 25.5, 1.25] },
}

const down = new Vector3(0, 0, -1)
function place(kind, model) {
  const { lenses, lensR, d } = model.userData
  if (kind === 'scratch') return new Vector3(9, 14, -d / 2 - 0.3)
  if (kind === 'camera') {
    const sum = lenses.reduce(([x, y], lens) => [x + lens[0], y + lens[1]], [0, 0])
    return new Vector3(sum[0] / lenses.length - 1, sum[1] / lenses.length, d / 2 + 2)
  }
  // скол лежит на защитном стекле первого объектива
  const point = new Vector3(lenses[0][0] + lensR * 0.42, lenses[0][1] - lensR * 0.34, 60)
  model.updateMatrixWorld(true)
  const [hit] = new Raycaster(point, down).intersectObject(model, true)
  point.z = (hit?.point.z ?? d / 2 + 2) + 0.08
  return point
}

export async function createHonesty({ track, canvas, examples, onReady }) {
  const steps = [...track.querySelectorAll('[data-flaw-step]')]
  const slots = steps.map(() => ({ x: 0, y: 0, width: 1, height: 1, size: 1 }))
  const pointer = { x: 0, y: 0, goalX: 0, goalY: 0 }
  let hold = 0.65 // сколько экранов прокрутки шаг стоит на месте
  let shown = null

  const measure = ({ height }) => {
    steps.forEach((step, i) => {
      const slot = within(step.querySelector('[data-flaw-slot]'), step)
      slots[i] = { ...slot, size: Math.min(slot.width, slot.height) }
    })
    hold = steps[0].parentElement.offsetHeight / Math.max(1, height) - 1
  }

  const view = createView(canvas, {
    studio: 'night',
    light: 0,
    margin: '0px',
    lens: (_, h) => h * 2.1,
    onResize: measure,
    onFirstFrame: onReady,
    update,
  })
  view.ready = false
  const lamp = new SpotLight('#fff4dc', 0, 0, 0.3, 0.55, 0)
  view.scene.add(lamp, lamp.target)

  const actors = examples.map(({ phone, show }) => {
    const model = createPhone(phone.id)
    ownMaterials(model)
    const kind = kinds[show]
    const flaw = place(show, model)
    const holder = new Group().add(model)
    const mark = createMark(...kind.mark)
    mark.position.copy(flaw)
    let decal = null
    let xray = null
    if (show === 'camera') {
      xray = createXray(model, { percent: phone.batteryPercent, highlight: 'camera' })
      view.scene.add(xray.beam)
    } else {
      decal = show === 'chip' ? createChip(3.6) : createScratch(21)
      decal.position.copy(flaw)
      if (show === 'scratch') {
        decal.rotation.y = Math.PI
        // погасший экран под фонариком не чёрный: на стекле видно пятно света
        model.getObjectByName('screen').material = new MeshStandardMaterial({ color: '#363a42', roughness: 0.62 })
      }
      model.add(decal)
    }
    model.add(mark)
    holder.visible = false
    view.scene.add(holder)
    return { kind, show, model, holder, flaw, mark, decal, xray, size: model.userData }
  })

  const point = new Vector3()
  const onPointer = (event) => {
    if (event.pointerType === 'touch') return
    pointer.goalX = (event.clientX / window.innerWidth) * 2 - 1
    pointer.goalY = (event.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  // Телефон улетел в открытую карточку
  let away = false
  const onAway = ({ detail }) => {
    away = detail
    view.invalidate()
  }
  track.addEventListener('phone-away', onAway)

  function update(time, dt) {
    const page = -track.getBoundingClientRect().top / view.height
    shown = shown === null || Math.abs(page - shown) > 1.5 ? page : shown + (page - shown) * damp(13, dt)
    pointer.x += (pointer.goalX - pointer.x) * damp(5, dt)
    pointer.y += (pointer.goalY - pointer.y) * damp(5, dt)

    // Ближайший шаг: x = 0, когда его текст встал на место, hold, когда поехал дальше
    const length = hold + 1
    const index = clamp(Math.round((shown - hold / 2) / length), 0, actors.length - 1)
    const x = shown - index * length
    const last = index === actors.length - 1
    const power = (index ? smoothstep(-0.5, -0.1, x) : smoothstep(-0.8, -0.35, x)) * (last ? 1 : 1 - smoothstep(hold + 0.02, hold + 0.42, x))

    actors.forEach(({ holder, xray }, i) => {
      holder.visible = i === index && power > 0 && !away
      if (xray && i !== index) xray.beam.visible = false
    })
    const slot = slots[index]
    const { kind, show, model, holder, flaw, mark, decal, xray, size } = actors[index]
    const drift = (index && x < 0 ? -x * 0.45 : 0) - (!last && x > hold ? (x - hold) * 0.45 : 0)
    view.camera.setViewOffset(view.width, view.height, view.width / 2 - slot.x, view.height / 2 - slot.y - drift * view.height, view.width, view.height)

    const zoom = show === 'camera' ? smoothstep(0.02, 0.42, x) : smoothstep(-0.2, 0.3, x)
    const far = Math.min((slot.height * 0.8) / size.h, (slot.width * 0.8) / size.w)
    const close = slot.size / kind.field
    const unit = far * (close / far) ** zoom
    model.scale.setScalar(unit)
    holder.rotation.set(
      lerp(kind.tilt[0], kind.tilt[1], zoom) + pointer.y * 0.08 + Math.sin(time * 0.7) * 0.015,
      lerp(kind.turn[0], kind.turn[1], zoom) - (1 - smoothstep(-0.7, 0.05, x)) * 0.9 + pointer.x * 0.14 + Math.sin(time * 0.5) * 0.03,
      lerp(kind.roll[0], kind.roll[1], zoom),
    )
    point.copy(flaw).multiplyScalar(unit).applyEuler(holder.rotation)
    holder.position.copy(point).multiplyScalar(-zoom)

    // Луч сначала шарит по телефону, потом находит дефект и чуть дрожит, как в руке
    const reach = smoothstep(-0.45, 0.24, x)
    const aim = slot.size
    const goalX = lerp(-0.7, 0, reach) * aim + Math.sin(reach * Math.PI) * aim * 0.35 + (Math.sin(time * 0.9) * 0.045 + pointer.x * 0.2) * aim
    const goalY = lerp(-0.75, 0, reach) * aim + (Math.cos(time * 1.3) * 0.035 - pointer.y * 0.16) * aim
    lamp.position.set(aim * 0.3, aim * 0.75, aim * 2)
    lamp.target.position.set(goalX, goalY, 0)
    lamp.angle = lerp(0.17, 0.2, zoom)
    lamp.intensity = 7 * power
    view.scene.environmentIntensity = 0.34 * power

    mark.draw(show === 'camera' ? smoothstep(0.36, 0.56, x) : smoothstep(0.26, 0.46, x))
    mark.material.opacity = power
    if (show === 'scratch') decal.material.opacity = power * (0.12 + 0.88 * Math.exp(-((goalX * goalX + goalY * goalY) / (aim * aim * 0.09)))) * smoothstep(0, 0.6, zoom)
    if (xray) {
      xray.set(smoothstep(-0.22, 0.24, x))
      if (!holder.visible) xray.beam.visible = false
    }
    return true
  }

  await warmUp(view)
  actors.forEach(({ holder }) => (holder.visible = false))
  view.ready = true
  view.measure()

  return () => {
    window.removeEventListener('pointermove', onPointer)
    track.removeEventListener('phone-away', onAway)
    view.destroy()
  }
}
