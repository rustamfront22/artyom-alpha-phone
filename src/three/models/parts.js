// Детали телефонов: корпус, объективы, вспышка, логотип.
import { CylinderGeometry, Group, PlaneGeometry, SphereGeometry } from 'three'
import {
  bake, bevel, canvasTexture, circle, contour, flat, glass, mesh, metal, plate, reflection, sideProfile, solid, sweep,
  textured, traceOutline,
} from './kit'

const PX = 5 // точек текстуры на миллиметр задней крышки

// Рисунок задней крышки: ровный цвет, мягкий перелив к углу и тени под выступами
export function paint(w, h, color, { shadows = [], extra, amount = 0.07 } = {}) {
  return canvasTexture(w * PX, h * PX, (context, W, H) => {
    context.fillStyle = color
    context.fillRect(0, 0, W, H)
    const shine = context.createLinearGradient(0, 0, W, H)
    shine.addColorStop(0, `rgba(255,255,255,${amount * 1.4})`)
    shine.addColorStop(0.5, 'rgba(128,128,128,0)')
    shine.addColorStop(1, `rgba(0,0,0,${amount})`)
    context.fillStyle = shine
    context.fillRect(0, 0, W, H)
    shadows.forEach(({ outline, x, y, blur = 2.6, alpha = 0.42 }) => {
      context.save()
      context.shadowColor = `rgba(18,14,20,${alpha})`
      context.shadowBlur = blur * PX
      context.shadowOffsetX = 0.5 * PX
      context.shadowOffsetY = 1.1 * PX
      context.fillStyle = color
      traceOutline(context, outline, (px) => (px + x) * PX, (py) => (y - py) * PX)
      context.fill()
      context.restore()
    })
    extra?.(context, PX)
  })
}

// Корпус: рамка с кнопками, задняя крышка и чёрная панель экрана. Возвращает части и перевод координат
// «мм от левого верхнего угла задней крышки» в координаты модели.
export function body({ w, h, d, r, n, side, edge, frame, back, backMap, buttons = [], front, lenses = [], lensR = 8 }) {
  const phone = new Group()
  const frameMetal = metal(frame.color, frame.roughness ?? 0.3, frame.metalness ?? 1, 'frame')

  const shell = new Group()
  shell.name = 'shell'
  shell.add(mesh(sweep(contour(w, h, r, n), sideProfile(d, side), { bottom: true }), frameMetal))
  buttons.forEach(([direction, y, length]) => {
    const button = sweep(contour(1.6, length, 0.5, 2), [[0, -1.5], ...bevel(0, 1.1, 0.4)], { bottom: true })
    shell.add(mesh(button, frameMetal, direction * (w / 2 - 0.3), h / 2 - y, 0))
  })
  const slab = sweep(contour(w - 2 * edge, h - 2 * edge, r - edge, n), [[0, -0.35], ...bevel(0, 0, 0.35, 0.22)])
  slab.rotateY(Math.PI)
  shell.add(mesh(slab, solid('#050506', 0.35, 'bezel'), 0, 0, -d / 2))
  phone.add(bake(shell))

  // Экран: отдельная деталь, картинку на него ставит сцена
  const inset = edge + front.bezel
  const screenW = w - 2 * inset
  const screenH = h - 2 * inset
  const screenOutline = contour(screenW, screenH, Math.max(2.4, r - inset), n)
  const screen = mesh(plate(screenOutline, -d / 2 - 0.235, screenW, screenH, -1), flat('#050506', 'screen-off'))
  screen.name = 'screen'
  phone.add(screen)
  const cover = mesh(plate(contour(w - 2 * edge - 0.7, h - 2 * edge - 0.7, r - edge, n), -d / 2 - 0.25, w, h, -1), reflection(0.05, 0.4))
  cover.name = 'cover'
  cover.renderOrder = 2
  phone.add(cover)

  const panel = new Group()
  panel.name = 'back'
  if (backMap) back.map = backMap
  panel.add(
    mesh(sweep(contour(w - 2 * edge, h - 2 * edge, r - edge, n), [[0, -0.35], ...bevel(0, -0.05, 0.45, 0.3)], { uvBox: [w, h] }), back, 0, 0, d / 2),
  )

  const camera = new Group()
  camera.name = 'camera'

  return {
    phone,
    panel,
    camera,
    at: (x, y) => [x - w / 2, h / 2 - y],
    top: d / 2 + 0.25,
    finish() {
      phone.add(bake(panel), bake(camera))
      phone.userData = { w, h, d, r, n, screenW, screenH, front, lensR, lenses: lenses.map(([x, y]) => [x - w / 2, h / 2 - y]) }
      return phone
    },
  }
}

const lensDome = glass(
  { color: '#0a1024', roughness: 0.04, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420 },
  'dome',
)
const lensBarrel = metal('#1b1c20', 0.32, 0.55, 'barrel')

// Объектив с настоящей глубиной: кольцо, ступеньки внутри, выпуклая линза и защитное стекло сверху
export function lens({ x, y, z, r, ring = 0.9, ringColor, ringRoughness = 0.22, h = 1.7, iris = 0.5, light = false }) {
  const group = new Group()
  group.position.set(x, y, z)
  const inner = r - ring
  const rim = [[0, 0], ...bevel(0, h - 0.4, 0.35), [ring * 0.72, h - 0.05], [ring, h - 0.35], [ring, h - 0.7]]
  group.add(mesh(sweep(circle(r), rim, { top: false }), metal(ringColor, ringRoughness, 1, 'frame')))
  const steps = [[0, h - 0.5], [inner * 0.1, h - 0.6], [inner * 0.12, h - 0.85], [inner * 0.26, h - 0.95], [inner * 0.28, h - 1.2], [inner * 0.42, h - 1.28], [inner * 0.44, h - 1.5]]
  group.add(mesh(sweep(circle(inner), steps.map(([d, sz]) => [d, Math.max(0.04, sz)])), lensBarrel))
  if (light) {
    group.add(flash({ x: 0, y: 0, z: Math.max(0.05, h - 1.4), r: inner * 0.42, ringColor: '#3a3b40' }))
  } else {
    const dome = new SphereGeometry(inner * iris, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2)
    dome.rotateX(Math.PI / 2)
    dome.scale(1, 1, 0.42)
    group.add(mesh(dome, lensDome, 0, 0, Math.max(0.05, h - 1.5)))
  }
  group.add(mesh(plate(circle(inner), h - 0.42, 1, 1), reflection(0.03, 0.7)))
  return group
}

let flashMap
const flashTexture = () =>
  (flashMap ??= canvasTexture(256, 256, (context, size) => {
    const c = size / 2
    const glow = context.createRadialGradient(c, c, 0, c, c, c)
    glow.addColorStop(0, '#fff6dd')
    glow.addColorStop(0.6, '#fbf6ea')
    glow.addColorStop(1, '#b9b4a8')
    context.fillStyle = glow
    context.fillRect(0, 0, size, size)
    context.strokeStyle = 'rgba(110,100,80,.3)'
    context.lineWidth = 5
    for (let r = 0.22; r < 0.98; r += 0.15) {
      context.beginPath()
      context.arc(c, c, c * r, 0, 7)
      context.stroke()
    }
  }))
let flashGlass
export function flash({ x, y, z, r, ringColor = '#c9c9cc' }) {
  flashGlass ??= textured(flashTexture(), { roughness: 0.18 }, 'flash')
  const group = new Group()
  group.position.set(x, y, z)
  group.add(mesh(sweep(circle(r, 32), [[0, 0], ...bevel(0, 0.15, 0.2, 0.2, 3), [0.35, 0.3]], { top: false }), metal(ringColor, 0.25, 1, 'frame')))
  group.add(mesh(plate(circle(r - 0.3, 32), 0.24, 2 * r, 2 * r), flashGlass))
  return group
}

export const blackDot = ({ x, y, z, r }) =>
  mesh(sweep(circle(r, 28), [[0, 0], ...bevel(0, 0.1, 0.1, 0.1, 2)]), solid('#08080a', 0.12, 'sensor'), x, y, z)

// Логотип: накладка с прозрачным фоном. path рисуется в поле 24 на 24, size это сторона поля в мм.
export function emblem(path, size, stops, { x = 0, y = 0, z, metalness = 0.75, roughness = 0.2 }) {
  const map = canvasTexture(512, 512, (context, s) => {
    const fill = context.createLinearGradient(4, 0, 20, 24)
    stops.forEach((color, i) => fill.addColorStop(i / Math.max(1, stops.length - 1), color))
    context.scale(s / 24, s / 24)
    context.fillStyle = fill
    context.fill(new Path2D(path))
  })
  const material = textured(map, { metalness, roughness, transparent: true, depthWrite: false }, 'emblem')
  material.userData.order = 1
  return mesh(new PlaneGeometry(size, size), material, x, y, z)
}

// Круглый значок с рисунком
export const badge = ({ x, y, z, r, map, roughness = 0.25, metalness = 0.15 }) =>
  mesh(sweep(circle(r), [[0, 0], ...bevel(0, 0.06, 0.1, 0.1, 2)], { uvBox: [2 * r, 2 * r] }), textured(map, { roughness, metalness }, 'badge'), x, y, z)

export const rod = (radius, length, material) => mesh(new CylinderGeometry(radius, radius, length, 24), material)
