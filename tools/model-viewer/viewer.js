// Лист с моделью под разными углами. Открывать через npm run dev:
//   /tools/model-viewer/index.html?ids=151,154&angles=0,35,90,180&studio=day&bg=%23ffffff
import { DirectionalLight, Group, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { createStudios } from '/src/three/studio.js'
import { createPhone, finishes, paintable, unibody } from '/src/three/models/phones.js'
import { createCrown } from '/src/three/models/crown.js'
import { createXray } from '/src/three/models/xray.js'
import { createScreen } from '/src/three/models/screens.js'

const query = new URLSearchParams(location.search)
const list = (name, fallback) => (query.get(name) ?? fallback).split(',')
const ids = list('ids', '151')
const angles = list('angles', '0,35,75,145,180').map(Number)
const cell = { w: Number(query.get('w') ?? 300), h: Number(query.get('h') ?? 520) }
document.body.style.background = query.get('bg') ?? '#ffffff'

await Promise.all(['500', '600', '700', '800'].map((weight) => document.fonts.load(`${weight} 20px Onest`, 'Аб12')))
const canvas = document.body.appendChild(document.createElement('canvas'))
const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
renderer.setPixelRatio(Number(query.get('dpr') ?? 1))
renderer.setSize(cell.w * angles.length, cell.h * ids.length)
renderer.toneMapping = NeutralToneMapping
renderer.toneMappingExposure = Number(query.get('exposure') ?? 1)
const studios = createStudios(renderer)
const scene = new Scene()
scene.environment = studios[query.get('studio') ?? 'day']
scene.environmentIntensity = Number(query.get('env') ?? 0.85)
const key = new DirectionalLight('#ffffff', Number(query.get('key') ?? 1.4))
key.position.set(-0.6, 1, 1.4)
scene.add(key)
const camera = new PerspectiveCamera(14, cell.w / cell.h, 10, 3000)
const zoom = Number(query.get('zoom') ?? 1)
camera.position.set(0, 0, 780 / zoom)
const [ox, oy] = list('at', '0,0').map(Number)

const started = performance.now()
const models = ids.map((id) => {
  if (id === 'crown') {
    const crown = createCrown()
    crown.scale.setScalar(50)
    crown.position.y = -40
    return crown
  }
  if (id in finishes) {
    const model = unibody()
    paintable(model).paint(id)
    return model
  }
  const phone = id === 'new' ? unibody() : createPhone(Number(id))
  const level = Number(query.get('level') ?? 0.89)
  if (query.has('xray')) {
    const holder = new Group().add(phone)
    holder.userData.xray = createXray(phone, { percent: 89, highlight: query.get('xray') || 'battery' })
    scene.add(holder.userData.xray.beam)
    return holder
  }
  createScreen(phone, { number: String(Math.round(level * 100)), unit: '%', label: 'ёмкость аккумулятора', name: 'iPhone 16 Pro', details: '256 ГБ', level, tone: query.get('tone') ?? '#ffd02b' }).set({ level })
  return phone
})
console.log('собрано за', Math.round(performance.now() - started), 'мс')

renderer.setScissorTest(true)
renderer.localClippingEnabled = true
renderer.autoClear = false
models.forEach((model, row) => {
  scene.add(model)
  model.position.x -= ox
  model.position.y -= oy
  angles.forEach((angle, column) => {
    model.rotation.set((Number(query.get('tilt') ?? 0) * Math.PI) / 180, (angle * Math.PI) / 180, 0)
    const line = Number(list('line', '0.5')[column] ?? 0.5)
    model.updateMatrixWorld(true)
    model.userData.xray?.set(line, 1)
    const area = [column * cell.w, (ids.length - 1 - row) * cell.h, cell.w, cell.h]
    renderer.setViewport(...area)
    renderer.setScissor(...area)
    renderer.render(scene, camera)
  })
  scene.remove(model)
})
console.log('треугольников', renderer.info.render.triangles, 'программ', renderer.info.programs.length)
document.title = 'готово'
window.done = true
