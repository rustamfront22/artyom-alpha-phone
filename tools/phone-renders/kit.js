// Строительные блоки: контуры, профили, материалы, линзы. Единицы: миллиметры.
import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
export { THREE }

// Контур со «сглаженными» углами, против часовой стрелки
export function contour(w, h, r, n = 2.5, steps = 48) {
  const a = Math.min(r * 1.16, w / 2, h / 2), pts = []
  const corners = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]
  for (const [sx, sy, q] of corners) for (let i = 0; i <= steps; i++) {
    let t = (i / steps) * Math.PI / 2; if (q % 2) t = Math.PI / 2 - t
    pts.push([sx * (w / 2 - a + a * Math.cos(t) ** (2 / n)), sy * (h / 2 - a + a * Math.sin(t) ** (2 / n))])
  }
  return withNormals(dedupe(pts))
}
export const circle = (r, steps = 160) => withNormals(Array.from({ length: steps }, (_, i) => { const t = i / steps * Math.PI * 2; return [r * Math.cos(t), r * Math.sin(t)] }))
const dedupe = (p) => p.filter((q, i) => { const o = p[(i + 1) % p.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 1e-3 })
function withNormals(p) {
  return p.map((q, i) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; const l1 = Math.hypot(q[0] - a[0], q[1] - a[1]), l2 = Math.hypot(b[0] - q[0], b[1] - q[1])
    let tx = (q[0] - a[0]) / l1 + (b[0] - q[0]) / l2, ty = (q[1] - a[1]) / l1 + (b[1] - q[1]) / l2; const l = Math.hypot(tx, ty); return { x: q[0], y: q[1], nx: ty / l, ny: -tx / l } })
}
// Протягивает профиль [[отступ внутрь, z], ...] вдоль контура и закрывает сверху крышкой
export function sweep(c, profile, { cap = true, uvBox } = {}) {
  const pos = [], nor = [], idx = [], seg = []
  for (let j = 0; j < profile.length - 1; j++) { const dd = -(profile[j + 1][0] - profile[j][0]), dz = profile[j + 1][1] - profile[j][1], l = Math.hypot(dd, dz) || 1; seg.push([dz / l, -dd / l]) }
  const N = c.length
  const ring = (d, z, n) => { const s = pos.length / 3; for (const q of c) { pos.push(q.x - q.nx * d, q.y - q.ny * d, z); nor.push(q.nx * n[0], q.ny * n[0], n[1]) } return s }
  const smooth = (a, b) => { if (!a) return b; if (!b) return a; if (a[0] * b[0] + a[1] * b[1] < 0.72) return null; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l] }
  for (let j = 0; j < seg.length; j++) {
    const a = ring(...profile[j], smooth(seg[j - 1], seg[j]) ?? seg[j]), b = ring(...profile[j + 1], smooth(seg[j], seg[j + 1]) ?? seg[j])
    for (let i = 0; i < N; i++) { const k = (i + 1) % N; idx.push(a + i, a + k, b + k, a + i, b + k, b + i) }
  }
  if (cap) { const [d, z] = profile.at(-1); const s = pos.length / 3; const v = c.map((q) => new THREE.Vector2(q.x - q.nx * d, q.y - q.ny * d)); v.forEach((q) => { pos.push(q.x, q.y, z); nor.push(0, 0, 1) }); THREE.ShapeUtils.triangulateShape(v, []).forEach((t) => idx.push(s + t[0], s + t[1], s + t[2])) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx)
  if (uvBox) { const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / uvBox[0] + .5, pos[i + 1] / uvBox[1] + .5); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)) }
  return g
}
// Скругление кромки: четверть эллипса от (d0,z0) к (d0+b, z0+hb)
export const round = (d0, z0, b, hb = b, k = 12) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k * Math.PI / 2; return [d0 + b * (1 - Math.cos(t)), z0 + hb * Math.sin(t)] })
// Плавный подъём S-образной кромкой (остров камеры, «вытекающий» из стекла)
export const slope = (d0, z0, b, hb, k = 20) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k; return [d0 + b * t, z0 + hb * (t * t * (3 - 2 * t))] })

export function canvasTexture(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) } return t
}
export const mat = (o) => new THREE.MeshPhysicalMaterial(o)
export function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o }

export function svgShape(svgText, height, width) { // контур логотипа из SVG, по центру, заданной высоты
  const shapes = new SVGLoader().parse(svgText).paths.flatMap((p) => p.toShapes()); const g = new THREE.ShapeGeometry(shapes, 40)
  g.computeBoundingBox(); const b = g.boundingBox, s = width ? width / (b.max.x - b.min.x) : height / (b.max.y - b.min.y); g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0); g.scale(s, -s, 1)
  const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]
  const n = g.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 0, 1); return g
}

// Передняя линза объектива, рисуется на диске
export function lensFace({ tint = '#131b2e', core = '#76839f', iris = .5, flashCore = false } = {}) {
  return canvasTexture(1024, 1024, (c, S) => {
    const R = S / 2, disc = (r, f) => { c.fillStyle = f; c.beginPath(); c.arc(R, R, R * r, 0, 7); c.fill() }, line = (r, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(R, R, R * r, 0, 7); c.stroke() }
    disc(1.01, '#070709'); line(.97, 6, 'rgba(255,255,255,.12)')
    let g = c.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#26272b'); g.addColorStop(.45, '#0d0d10'); g.addColorStop(1, '#17181b'); disc(.93, g)
    line(.8, 3, 'rgba(255,255,255,.08)'); line(.735, 14, 'rgba(0,0,0,.75)'); line(.705, 4, 'rgba(200,205,220,.22)')
    disc(.69, '#08080a')
    if (flashCore) { g = c.createRadialGradient(R, R, 0, R, R, R * .4); g.addColorStop(0, '#fffef6'); g.addColorStop(.45, '#f4ecd6'); g.addColorStop(.8, '#d8d4ca'); g.addColorStop(1, '#8f8d88'); disc(.38, g); for (const r of [.12, .2, .28]) line(r, 4, 'rgba(120,110,90,.25)'); line(.52, 5, 'rgba(255,255,255,.10)'); return }
    g = c.createRadialGradient(R * .94, R * .92, 0, R, R, R * iris); g.addColorStop(0, '#040406'); g.addColorStop(.42, '#07080c'); g.addColorStop(.78, tint); g.addColorStop(1, '#060608'); disc(iris, g)
    line(iris, 5, 'rgba(170,185,220,.20)'); line(iris * .66, 3, 'rgba(150,165,210,.14)'); disc(iris * .36, '#020203')
    c.save(); c.beginPath(); c.arc(R, R, R * iris, 0, 7); c.clip(); c.filter = 'blur(14px)'; c.lineCap = 'round'; c.strokeStyle = core
    c.globalAlpha = .5; c.lineWidth = 26; c.beginPath(); c.arc(R, R, R * iris * .78, Math.PI * 1.1, Math.PI * 1.45); c.stroke()
    c.globalAlpha = .22; c.lineWidth = 20; c.beginPath(); c.arc(R, R, R * iris * .72, Math.PI * .15, Math.PI * .42); c.stroke(); c.restore()
    c.save(); c.filter = 'blur(5px)'; c.fillStyle = 'rgba(240,245,255,.85)'; c.beginPath(); c.ellipse(R * (1 - iris * .3), R * (1 - iris * .36), R * .045, R * .028, -.7, 0, 7); c.fill(); c.fillStyle = 'rgba(200,215,255,.4)'; c.beginPath(); c.ellipse(R * (1 + iris * .28), R * (1 + iris * .33), R * .026, R * .016, -.7, 0, 7); c.fill(); c.restore()
    // мягкое отражение софтбокса на защитном стекле
    c.save(); c.beginPath(); c.arc(R, R, R * .95, 0, 7); c.clip(); g = c.createLinearGradient(R * .2, R * .1, R * 1.05, R * 1.15); g.addColorStop(0, 'rgba(255,255,255,.30)'); g.addColorStop(.42, 'rgba(255,255,255,.10)'); g.addColorStop(.43, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); c.restore()
  })
}
export function lens(o) { // {x,y,z,r,ring,ringColor,ringRough,h, tint, core, iris, flashCore}
  const { x, y, z, r, ring = .9, ringColor = '#8d8d90', ringRough = .22, h = 1.6 } = o, G = new THREE.Group()
  const p = [[0, 0], ...round(0, h - .4, .35, .35), [ring * .72, h - .05], [ring, h - .4], [ring, h - .7]]
  const conic = canvasTexture(512, 512, (c, S) => { const g = c.createConicGradient(-2.6, S / 2, S / 2); [[0, '#fff'], [.1, '#fff'], [.25, '#a9a9a9'], [.42, '#e6e6e6'], [.55, '#8d8d8d'], [.75, '#d5d5d5'], [.9, '#9c9c9c'], [1, '#fff']].forEach(([k, v]) => g.addColorStop(k, v)); c.fillStyle = g; c.fillRect(0, 0, S, S) })
  G.add(mesh(sweep(circle(r), p, { cap: false, uvBox: [2 * r, 2 * r] }), mat({ color: ringColor, map: conic, metalness: .75, roughness: ringRough })))
  G.add(mesh(new THREE.CircleGeometry(r - ring + .02, 128), mat({ map: lensFace(o), roughness: .12, specularIntensity: .5 }), 0, 0, h - .5))
  G.position.set(x, y, z); return G
}
export function disc({ x, y, z, r, h = .3, color, rough = .1, metal = 0, map, bevel = .12 }) { const g = sweep(circle(r), [[0, 0], ...round(0, h - bevel, bevel)], { uvBox: [2 * r, 2 * r] }); return mesh(g, mat({ color: color ?? '#fff', roughness: rough, metalness: metal, map: map ?? null, clearcoat: .6, clearcoatRoughness: .08 }), x, y, z) }
export const flashMap = (warm = '#faf1dc') => canvasTexture(512, 512, (c, S) => { const R = S / 2; const g = c.createRadialGradient(R, R, 0, R, R, R); g.addColorStop(0, warm); g.addColorStop(.6, '#fbf8ef'); g.addColorStop(.85, '#e6e3db'); g.addColorStop(1, '#aeaba4'); c.fillStyle = g; c.fillRect(0, 0, S, S); for (let r = .22; r < .98; r += .15) { c.strokeStyle = 'rgba(110,100,80,.30)'; c.lineWidth = 9; c.beginPath(); c.arc(R, R, R * r, 0, 7); c.stroke() } })
export function flash({ x, y, z, r, ringColor = '#c9c9cc', warm }) { const G = new THREE.Group(); G.add(mesh(sweep(circle(r), [[0, 0], ...round(0, .15, .2), [.35, .3]], { cap: false }), mat({ color: ringColor, metalness: 1, roughness: .25 }))); G.add(mesh(new THREE.CircleGeometry(r - .3, 64), mat({ map: flashMap(warm), roughness: .15, clearcoat: 1 }), 0, 0, .22)); G.position.set(x, y, z); return G }

// Шумы для фактур
const rnd = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
export function leatherBump(w, h, cell = 1.15, k = 7) { // ячейки Вороного: зерно кожи
  return canvasTexture(w * k | 0, h * k | 0, (c, W, H) => { const R = rnd(77), s = cell * k, nx = Math.ceil(W / s) + 2, ny = Math.ceil(H / s) + 2, P = Array.from({ length: nx * ny }, () => [R(), R()]), im = c.createImageData(W, H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const gx = x / s | 0, gy = y / s | 0; let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = gx + i + 1, Y = gy + j + 1; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const q = P[Y * nx + X], d = Math.hypot((gx + i + q[0]) - x / s, (gy + j + q[1]) - y / s); if (d < a) { b = a; a = d } else if (d < b) b = d } const v = Math.min(1, (b - a) * 2.6) * 215 + R() * 14; const o = (y * W + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255 }
    c.putImageData(im, 0, 0) }, { srgb: false })
}
export const brushed = (w, h, base, bands, k = 10) => canvasTexture(w * k | 0, h * k | 0, (c, W, H) => { // шлифовка вдоль горизонтали
  const g = c.createLinearGradient(0, 0, W, 0); bands.forEach(([p, v]) => g.addColorStop(p, v)); c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = g; c.fillRect(0, 0, W, H); const R = rnd(5)
  for (let i = 0; i < H * 3; i++) { const y = R() * H, l = W * (.3 + R()), x = R() * W - l / 2; c.fillStyle = R() > .5 ? `rgba(255,255,255,${R() * .10})` : `rgba(0,0,0,${R() * .10})`; c.fillRect(x, y, l, 1) } })
export const spun = (base, stops, rings = 0) => canvasTexture(1024, 1024, (c, S) => { const R = S / 2, g = c.createConicGradient(-.9, R, R); stops.forEach(([p, v]) => g.addColorStop(p, v)); c.fillStyle = base; c.fillRect(0, 0, S, S); c.fillStyle = g; c.fillRect(0, 0, S, S); for (let i = 1; i <= rings; i++) { c.strokeStyle = `rgba(0,0,0,${i % 2 ? .10 : .03})`; c.lineWidth = 2; c.beginPath(); c.arc(R, R, R * i / rings, 0, 7); c.stroke() } })
