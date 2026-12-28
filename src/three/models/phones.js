// 3D-модели телефонов. Ключ каталога внизу = id телефона из src/data/phones.js.
// Размеры в миллиметрах, координаты камер от левого верхнего угла задней крышки.
// Если модели для телефона нет, сайт показывает обычную картинку public/img/{id}.webp.
import { bevel, brushed, canvasTexture, contour, glass, leather, mesh, metal, ownMaterials, plate, reflection, slope, solid, spun, sweep, textured } from './kit'
import { badge, blackDot, body, emblem, flash, lens, paint } from './parts'
import { apple, motorola as motorolaLogo, samsung } from './logos'

const matte = () => glass({ roughness: 0.42, metalness: 0.12, clearcoat: 0.3, clearcoatRoughness: 0.35 }, 'back')
const glossy = () => glass({ roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 }, 'back')

const island = { type: 'island', w: 19.6, h: 5.7, y: 3.4 }
const notch = (w) => ({ type: 'notch', w, h: 5.4 })
const hole = (r, y) => ({ type: 'hole', r, y })

// Кнопки: [сторона, центр по высоте, длина]. Слева на виде сзади питание, справа громкость и действие.
const iphoneButtons = [[-1, 52, 17], [1, 31, 6], [1, 45.5, 10.5], [1, 58.5, 10.5]]
const androidButtons = [[-1, 38, 22], [-1, 59, 11]]

function iphone(spec) {
  const { w, h, plate: island3d, lenses, ring = 0.9, lensR = 8.1, color, isMatte } = spec
  const rise = island3d.rise ?? 1.7
  const e = island3d.edge ?? 1.5
  const outline = contour(island3d.w + e, island3d.h + e, island3d.r + e / 2)
  const center = [island3d.x + island3d.w / 2, island3d.y + island3d.h / 2]
  const model = body({
    ...spec,
    back: isMatte ? matte() : glossy(),
    backMap: paint(w, h, color.back, { shadows: [{ outline, x: center[0], y: center[1] }] }),
    buttons: iphoneButtons,
  })
  const { camera, panel, at, top } = model

  const islandShadows = lenses.map(([x, y]) => ({ outline: contour(lensR * 2, lensR * 2, lensR, 2), x: x - island3d.x + e / 2, y: y - island3d.y + e / 2, blur: 2, alpha: 0.5 }))
  const islandGlass = isMatte
    ? glass({ roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }, 'island')
    : glass({ roughness: 0.42, metalness: 0.12, clearcoat: 0.1, clearcoatRoughness: 0.4 }, 'island')
  islandGlass.map = paint(island3d.w + e, island3d.h + e, island3d.color ?? color.back, { shadows: islandShadows, amount: 0.05 })
  const profile = [...slope(0, 0, e * 0.75, rise * 0.72), ...bevel(e * 0.75, rise * 0.72, e * 0.5, rise * 0.28).slice(1)]
  camera.add(mesh(sweep(outline, profile, { uvBox: [island3d.w + e, island3d.h + e] }), islandGlass, ...at(...center), top - 0.02))

  const z = top + rise
  const place = ([x, y]) => ({ x: at(x, y)[0], y: at(x, y)[1] })
  lenses.forEach((point) => camera.add(lens({ ...place(point), z: z - 0.15, r: lensR, ring, ringColor: color.ring, h: spec.lensH ?? 1.75 })))
  if (spec.flash) camera.add(flash({ ...place(spec.flash), z: z - 0.05, r: spec.flashR ?? 3.2, ringColor: color.ring }))
  if (spec.lidar) camera.add(blackDot({ ...place(spec.lidar), z: z - 0.05, r: 3 }))
  if (spec.mic) camera.add(blackDot({ ...place(spec.mic), z: z - 0.05, r: spec.micR ?? 0.55 }))
  panel.add(emblem(apple, 19.6, color.logo, { z: top + 0.03 }))
  return model.finish()
}

const pro15 = (color, o = {}) =>
  iphone({
    w: 70.6, h: 146.6, d: 8.25, r: 11.6, n: 2.25, side: 1.6, edge: 1.15, isMatte: true, color,
    frame: { color: color.frame, roughness: 0.36 },
    front: { bezel: 0.9, cutout: island },
    plate: { x: 3, y: 3.4, w: 39.6, h: 41.2, r: 10.2, color: color.island },
    lenses: [[13.4, 13.4], [13.4, 33], [32, 23.2]], flash: [32, 9.5], lidar: [32, 37.4], mic: [37.6, 33.2],
    ...o,
  })

const pro13 = (w, h, dx, color) =>
  iphone({
    w, h, d: 7.65, r: 10.6, n: 2.25, side: 0.55, edge: 0.75, isMatte: true, color,
    frame: { color: color.frame, roughness: 0.16 },
    front: { bezel: 2, cutout: notch(26.8) },
    plate: { x: 3.4 + dx * 0.3, y: 4, w: 36.2, h: 38.4, r: 9, rise: 1.5 },
    ring: 0.85, lensR: 7.9,
    lenses: [[12.1 + dx * 0.4, 13.7], [12.1 + dx * 0.4, 32.6], [29.4 + dx * 0.5, 23.1]],
    flash: [29.4 + dx * 0.5, 9.7], lidar: [29.4 + dx * 0.5, 36.2], mic: [35 + dx * 0.4, 32],
  })

const dual = (w, h, y, color, o) =>
  iphone({
    w, h, r: 10.4, n: 2.25, isMatte: false, color,
    ring: 0.75, lensR: 6.2, lensH: 1.6,
    plate: { x: 3.9, y, w: 29.4, h: 29.4, r: 7.4, rise: 1.1, edge: 0.9 },
    lenses: [[12, y + 7.4], [12, y + 21.6]], flash: [25, y + 14.6], flashR: 2.9, mic: [25, y + 7.2], micR: 0.8,
    ...o,
  })

const natural = { back: '#aeabaa', frame: '#b5b0a9', ring: '#c2beb8', logo: ['#dad8d6', '#8f8c8a', '#bab7b5'] }
const sierra = { back: '#9fb4cd', frame: '#b7cadb', ring: '#9fb6cc', logo: ['#d3e2f0', '#7f9bb8', '#adc2d8'] }

function motorola() {
  const w = 73
  const h = 161.2
  const color = '#74ced8'
  const grain = leather([4.4, 9.6])
  const island3d = contour(44.6, 47.2, 6.5, 2.3)
  const skin = (map) => glass({ map, bumpMap: grain, bumpScale: 0.7, roughness: 0.58, sheen: 0.3, sheenColor: '#d8ffff', sheenRoughness: 0.5 }, 'back')
  const { camera, panel, at, top, finish } = body({
    w, h, d: 7.9, r: 6, n: 2.2, side: 2.2, edge: 1.4,
    frame: { color: '#5cb2bb', metalness: 0.35, roughness: 0.42 },
    front: { bezel: 1.1, cutout: hole(1.9, 5.6) },
    lenses: [[14.3, 14.4], [14.3, 36], [34, 36]],
    back: skin(null),
    backMap: paint(w, h, color, { shadows: [{ outline: island3d, x: 23.6, y: 24.9, blur: 3 }] }),
    buttons: androidButtons,
  })
  const lenses = [[14.3, 14.4], [34, 14.4, true], [14.3, 36], [34, 36]]
  const shadows = lenses.map(([x, y]) => ({ outline: contour(16.2, 16.2, 8.1, 2), x: x - 1.3, y: y - 1.3, blur: 2, alpha: 0.5 }))
  camera.add(mesh(sweep(island3d, slope(0, 0, 2.6, 1.9), { uvBox: [44.6, 47.2] }), skin(paint(44.6, 47.2, color, { shadows, amount: 0.04 })), ...at(23.6, 24.9), top - 0.02))
  lenses.forEach(([x, y, light]) => camera.add(lens({ x: at(x, y)[0], y: at(x, y)[1], z: top + 1.75, r: 8.1, ring: 0.75, ringColor: '#dfeeee', ringRoughness: 0.15, h: 1.7, light })))
  const face = canvasTexture(256, 256, (context, s) => {
    const rays = context.createConicGradient(-2.2, s / 2, s / 2)
    ;[[0, '#c9f3f2'], [0.2, '#6fc3c5'], [0.45, '#a8e4e3'], [0.7, '#5db3b6'], [1, '#c9f3f2']].forEach(([stop, tone]) => rays.addColorStop(stop, tone))
    context.fillStyle = rays
    context.fillRect(0, 0, s, s)
    context.scale(s / 24, s / 24)
    context.fillStyle = '#4faab6'
    context.fill(new Path2D(motorolaLogo))
  })
  panel.add(badge({ x: at(36.5, 80.6)[0], y: at(36.5, 80.6)[1], z: top - 0.06, r: 6.6, map: face }))
  return finish()
}

function infinix() {
  const w = 74.6
  const h = 164.3
  const label = (context, k) => {
    context.save()
    context.translate(11.6 * k, 149 * k)
    context.rotate(-Math.PI / 2)
    context.font = `600 ${7 * k}px Onest`
    context.textBaseline = 'middle'
    context.fillStyle = '#3f6250'
    context.fillText('Infinix', 0, 0)
    context.restore()
  }
  const island3d = contour(56.4, 46.4, 2.8, 2.1)
  const { camera, at, top, finish } = body({
    w, h, d: 8.1, r: 4.6, n: 2.2, side: 2, edge: 1.2,
    frame: { color: '#4b6e5b', metalness: 0.55, roughness: 0.38 },
    front: { bezel: 1.1, cutout: hole(1.9, 5.6) },
    lenses: [[18.4, 17.4], [18.4, 39.8], [41.6, 17.4]], lensR: 9,
    back: glass({ bumpMap: leather([2.6, 5.7]), bumpScale: 1.5, roughness: 0.56, sheen: 0.2, sheenColor: '#cfeedd' }, 'back'),
    backMap: paint(w, h, '#537c67', { shadows: [{ outline: island3d, x: 34.2, y: 28.6 }], extra: label }),
    buttons: androidButtons,
  })
  const bands = [[0, 'rgba(255,255,255,.28)'], [0.16, 'rgba(255,255,255,0)'], [0.34, 'rgba(0,0,0,.16)'], [0.55, 'rgba(255,255,255,.22)'], [0.78, 'rgba(0,0,0,.10)'], [1, 'rgba(255,255,255,.18)']]
  const steel = textured(brushed('#b8ae9a', bands), { roughness: 0.36, metalness: 0.55 }, 'island')
  camera.add(mesh(sweep(island3d, [[0, 0], ...bevel(0, 1.3, 0.5)], { uvBox: [56.4, 46.4] }), steel, ...at(34.2, 28.6), top))
  camera.add(mesh(sweep(contour(23.6, 45.2, 2.6, 2.1), [[0, 0], ...bevel(0, 0.3, 0.35)], { uvBox: [23.6, 45.2] }), steel, ...at(18.4, 28.6), top + 1.75))
  const eye = (x, y, z, r, iris) => camera.add(lens({ x: at(x, y)[0], y: at(x, y)[1], z, r, ring: 0.35, ringColor: '#6d6658', h: 1.1, iris }))
  eye(18.4, 17.4, top + 2.2, 9.6, 0.42)
  eye(18.4, 39.8, top + 2.2, 9.6, 0.42)
  eye(41.6, 17.4, top + 1.7, 8, 0.36)
  const rays = [0, 1, 2, 3].flatMap((i) => [[i / 4, 'rgba(255,255,255,.85)'], [i / 4 + 0.13, 'rgba(115,110,100,.28)']]).concat([[1, 'rgba(255,255,255,.85)']])
  camera.add(mesh(sweep(contour(16, 16, 8, 2), [[0, 0], ...bevel(0, 0.35, 0.3), [0.75, 0.4]], { top: false }), metal('#d8d2c4', 0.2, 0.9, 'frame'), ...at(41.4, 40), top + 1.75))
  camera.add(badge({ x: at(41.4, 40)[0], y: at(41.4, 40)[1], z: top + 1.95, r: 7.2, map: spun('#c4bfb2', rays, 26), roughness: 0.3, metalness: 0.4 }))
  return finish()
}

function redmi() {
  const w = 78
  const h = 163.3
  const label = (context, k) => {
    context.font = `600 ${4.1 * k}px Onest`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillStyle = '#c3ab97'
    context.fillText('REDMI', 39.2 * k, 133.6 * k)
  }
  const size = 51.4
  const rim = contour(size, size, 21, 2.5)
  const { camera, at, top, finish } = body({
    w, h, d: 7.9, r: 9.5, n: 2.4, side: 2.4, edge: 1.5,
    frame: { color: '#8a6d60', roughness: 0.3 },
    front: { bezel: 1, cutout: hole(1.8, 5.4) },
    lenses: [[28.4, 24.5], [50, 24.5], [50, 46.3]], lensR: 9,
    back: glass({ roughness: 0.46, metalness: 0.15, clearcoat: 0.25, clearcoatRoughness: 0.4 }, 'back'),
    backMap: paint(w, h, '#4e3e3b', { shadows: [{ outline: rim, x: 39.2, y: 35.4 }], extra: label }),
    buttons: androidButtons,
  })
  const center = at(39.2, 35.4)
  camera.add(mesh(sweep(rim, [[0, 0], ...bevel(0, 1.1, 1), [1.5, 2.1], [1.7, 1.8]], { top: false }), metal('#dcbd9b', 0.16, 1, 'frame'), ...center, top))
  const rays = Array.from({ length: 9 }, (_, i) => [i / 8, i % 2 ? 'rgba(70,50,35,.30)' : 'rgba(255,246,232,.55)'])
  const face = glass({ map: spun('#cdb196', rays), roughness: 0.32, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05 }, 'island')
  camera.add(mesh(sweep(contour(size - 3.2, size - 3.2, 19.4, 2.5), [[0, 1.6], [0.05, 1.85]], { uvBox: [size - 3.2, size - 3.2] }), face, ...center, top))
  ;[[28.4, 24.5], [50, 24.5], [28.4, 46.3, true], [50, 46.3]].forEach(([x, y, light]) =>
    camera.add(lens({ x: at(x, y)[0], y: at(x, y)[1], z: top + 1.65, r: 9.2, ring: 0.3, ringColor: '#8a7563', h: 1.2, iris: 0.44, light })),
  )
  return finish()
}

function galaxyA() {
  const w = 77.5
  const h = 162.2
  const pill = contour(18, 45.6, 9, 2)
  const { camera, panel, at, top, finish } = body({
    w, h, d: 7.4, r: 9.6, n: 2.3, side: 0.9, edge: 0.85,
    frame: { color: '#c9ccd0', roughness: 0.28 },
    front: { bezel: 1.3, cutout: hole(1.9, 5.4) },
    lenses: [[15.8, 14.4], [15.8, 28.2], [15.8, 42]], lensR: 6.6,
    back: glossy(),
    backMap: paint(w, h, '#eceef0', { shadows: [{ outline: pill, x: 15.8, y: 28.2, alpha: 0.32 }], amount: 0.04 }),
    buttons: androidButtons,
  })
  camera.add(mesh(sweep(pill, [[0, 0], ...bevel(0, 1.2, 0.5)]), solid('#0c0d10', 0.16, 'island'), ...at(15.8, 28.2), top))
  ;[[14.4, 0.5], [28.2, 0.52], [42, 0.36]].forEach(([y, iris]) => camera.add(lens({ x: at(15.8, y)[0], y: at(15.8, y)[1], z: top + 1.6, r: 7, ring: 0.5, ringColor: '#5a5d63', h: 1.2, iris })))
  camera.add(flash({ x: at(31, 21.2)[0], y: at(31, 21.2)[1], z: top - 0.05, r: 1.9, ringColor: '#b8bbbf' }))
  panel.add(emblem(samsung, 24, ['#b9bdc2', '#a3a7ad'], { x: at(38.75, 130.8)[0], y: at(38.75, 130.8)[1], z: top + 0.03, metalness: 0.3, roughness: 0.35 }))
  return finish()
}

function galaxyUltra() {
  const w = 77.6
  const h = 162.8
  const eyes = [[13.2, 13.6, 8.7, 0.5], [13.2, 32.4, 8.7, 0.56], [13.2, 51.2, 8.7, 0.44], [30.7, 13.7, 5.1, 0.5], [30.7, 32.5, 5.1, 0.5]]
  const { camera, panel, at, top, finish } = body({
    w, h, d: 8.2, r: 6.2, n: 2.2, side: 0.8, edge: 1,
    frame: { color: '#bcb5a9', roughness: 0.3 },
    front: { bezel: 1, cutout: hole(1.8, 5.2) },
    lenses: eyes, lensR: 7,
    back: glass({ roughness: 0.38, metalness: 0.25, clearcoat: 0.35, clearcoatRoughness: 0.3 }, 'back'),
    backMap: paint(w, h, '#a8a39b', { shadows: eyes.map(([x, y, r]) => ({ outline: contour(r * 2, r * 2, r, 2), x, y, blur: r / 3 })), amount: 0.16 }),
    buttons: androidButtons,
  })
  eyes.forEach(([x, y, r, iris]) =>
    camera.add(lens({ x: at(x, y)[0], y: at(x, y)[1], z: top - 0.1, r, ring: r > 6 ? 1.25 : 0.4, ringColor: r > 6 ? '#83807a' : '#77726a', ringRoughness: 0.2, h: r > 6 ? 2.3 : 1.3, iris })),
  )
  camera.add(flash({ x: at(30.7, 23)[0], y: at(30.7, 23)[1], z: top - 0.05, r: 1.9, ringColor: '#a9a49a' }))
  panel.add(emblem(samsung, 24.4, ['#4a4641', '#5a554f'], { x: 0, y: at(0, 133)[1], z: top + 0.03, metalness: 0.4, roughness: 0.35 }))
  return finish()
}

// iPhone 17 Pro и 18 Pro: цельный алюминиевый корпус с широкой полосой камер. Материалы свои у каждого экземпляра,
// чтобы сцена могла плавно перекрашивать телефон.
export function unibody() {
  const w = 71.9
  const h = 150
  const d = 8.75
  const aluminium = metal('#e3e4e5', 0.4, 0.62, 'frame').clone()
  aluminium.name = 'frame'
  const paper = glass({ color: '#f0f0ef', roughness: 0.4, metalness: 0.1, clearcoat: 0.3, clearcoatRoughness: 0.35 }, 'panel')
  const { camera, panel, at, top, finish } = body({
    w, h, d, r: 12.4, n: 2.25, side: 2.6, edge: 1.9,
    frame: { color: '#dfe0e1', roughness: 0.36 },
    front: { bezel: 0.7, cutout: { ...island, w: 15.4, h: 5.2 } },
    back: aluminium,
    buttons: iphoneButtons,
  })
  const bar = contour(w - 4.6, 46.4, 12.2)
  camera.add(mesh(sweep(bar, slope(0, 0, 3, 2.1)), aluminium, ...at(w / 2, 25.6), top - 0.05))
  const z = top + 2.05
  ;[[14.6, 14.6], [14.6, 35.6], [33.6, 25.1]].forEach(([x, y]) => camera.add(lens({ x: at(x, y)[0], y: at(x, y)[1], z: z - 0.1, r: 8.8, ring: 1.1, ringColor: '#d6d7d9', h: 2 })))
  camera.add(flash({ x: at(59.6, 14.4)[0], y: at(59.6, 14.4)[1], z: z - 0.1, r: 3, ringColor: '#8f9094' }))
  camera.add(blackDot({ x: at(59.6, 35.4)[0], y: at(59.6, 35.4)[1], z: z - 0.05, r: 3 }))
  camera.add(blackDot({ x: at(59.6, 25)[0], y: at(59.6, 25)[1], z: z - 0.05, r: 0.5 }))
  panel.add(mesh(plate(contour(w - 9.4, h - 57.5, 9.5), 0.02, 1, 1), paper, 0, at(0, 51.5 + (h - 57.5) / 2)[1], top))
  panel.add(emblem(apple, 18.6, ['#ffffff', '#a9aaad', '#dcdcde'], { y: at(0, 96)[1], z: top + 0.06 }))
  const model = finish()
  // рамка и кольца объективов красятся вместе с корпусом
  model.traverse((object) => {
    if (object.isMesh && object.name === 'frame') object.material = aluminium
  })
  model.userData.paint = { aluminium, panel: paper, logo: model.getObjectByName('emblem').material }
  return model
}

// Цвета новых iPhone: корпус, вставка на спинке, яблоко
export const finishes = {
  wine: ['#7c3343', '#551f2b', '#c07a88'],
  graphite: ['#47474b', '#262628', '#96969c'],
  silver: ['#e3e4e5', '#f0f0ef', '#ffffff'],
}
// Материалы у модели свои, поэтому перекрашивается только она. Возвращает функцию покраски.
export function paintable(model) {
  const copies = ownMaterials(model)
  const { aluminium, panel, logo } = model.userData.paint
  const parts = [aluminium, panel, logo].map((material) => copies.get(material))
  return { materials: [...copies.values()], paint: (tone) => finishes[tone].forEach((color, i) => parts[i].color.set(color)) }
}

const catalog = {
  138: () => pro13(78.1, 160.8, 1, { back: '#ecdccd', frame: '#e3c69d', ring: '#dcc4a0', logo: ['#fff3e0', '#c9ae8b', '#ead4b6'] }),
  139: () => pro13(71.5, 146.7, 0, sierra),
  140: galaxyUltra,
  142: galaxyA,
  144: infinix,
  145: redmi,
  146: () => pro15(natural, { w: 76.7, h: 159.9 }),
  147: () => pro13(78.1, 160.8, 1, sierra),
  148: () => pro15(natural),
  149: () => pro15({ back: '#eeeeec', frame: '#dbd9d5', ring: '#d8d6d2', logo: ['#ffffff', '#bdbab6', '#e4e2df'] }),
  150: () => pro15(natural),
  151: () =>
    pro15(
      { back: '#3c3d42', frame: '#77767a', ring: '#6b6b70', island: '#313237', logo: ['#77787f', '#1b1c1f', '#4a4b51'] },
      { w: 71.5, h: 149.6, plate: { x: 3.2, y: 3.3, w: 39.4, h: 40.8, r: 10.2, color: '#313237' }, lenses: [[13.3, 12.8], [13.3, 32.5], [32.3, 22.7]], flash: [32.2, 9], lidar: [32.2, 36.6], mic: [37.8, 32.6] },
    ),
  153: () =>
    iphone({
      w: 77.8, h: 158, d: 8.1, r: 10.4, n: 2.25, side: 3.4, edge: 2.1, isMatte: true,
      color: { back: '#ead3c2', ring: '#d9bb9c', logo: ['#fff0e0', '#c3a180', '#e8cfb5'] },
      frame: { color: '#e6c5a2', roughness: 0.14 },
      front: { bezel: 1.2, cutout: notch(34.8) },
      ring: 0.7, lensR: 6.1, lensH: 1.6,
      plate: { x: 2.9, y: 4.2, w: 29.6, h: 31, r: 7.6, rise: 1.1, edge: 1 },
      lenses: [[10.8, 11.8], [10.8, 27], [24.2, 19.4]], flash: [24, 9], flashR: 2.8, mic: [24, 30], micR: 0.9,
    }),
  154: () => dual(71.5, 146.7, 4.8, { back: '#b0ace9', ring: '#d3d0f5', logo: ['#ffffff', '#7f79c0', '#cfcbf3'] }, { d: 7.4, side: 0.6, edge: 0.7, frame: { color: '#aba7e0', roughness: 0.32 }, front: { bezel: 2.1, cutout: notch(34.8) } }),
  155: () => dual(75.7, 150.9, 3.9, { back: '#cac6ee', ring: '#e3e0f4', logo: ['#ffffff', '#928dbd', '#dad7f3'] }, { d: 8.3, r: 10.8, side: 3.3, edge: 2, frame: { color: '#c6c2df', roughness: 0.32 }, front: { bezel: 2.4, cutout: notch(34.8) } }),
  156: motorola,
}

export const hasModel = (id) => id in catalog
const templates = new Map()

// Готовая модель. Копии делят геометрию и материалы, поэтому почти ничего не стоят.
export function createPhone(id) {
  if (!templates.has(id)) templates.set(id, catalog[id]())
  const phone = templates.get(id).clone()
  phone.userData = { ...templates.get(id).userData, id }
  return phone
}
export const isBuilt = (id) => templates.has(id)
