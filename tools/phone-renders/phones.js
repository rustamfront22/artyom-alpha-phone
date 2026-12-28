// Описания моделей. Ключ каталога внизу = id телефона из src/data/phones.js, размеры в миллиметрах,
// координаты камер от левого верхнего угла задней крышки.
import { THREE, contour, circle, sweep, round, slope, canvasTexture, mat, mesh, svgShape, lens, disc, flash, leatherBump, brushed, spun } from './kit.js'

// Общий корпус: рамка, заднее стекло, кнопки. Возвращает группу и перевод координат «мм от левого верхнего угла».
function body({ w, h, r, n, frame, frameRough = .35, frameMetal = 1, edge = .9, back, buttons = [] }) {
  const G = new THREE.Group()
  G.add(mesh(sweep(contour(w, h, r, n), [[.4, -4], [0, -3.2], ...round(0, 2.9, 1.1, 1.1)], {}), mat({ color: frame, metalness: frameMetal, roughness: frameRough })))
  G.add(mesh(sweep(contour(w - 2 * edge, h - 2 * edge, r - edge, n), [[0, 3.6], ...round(0, 3.95, .45, .3)], { uvBox: [w, h] }), back))
  for (const [side, y, len] of buttons) G.add(mesh(sweep(contour(1.6, len, .5, 2), [[0, -1.4], ...round(0, 1, .4)]), mat({ color: frame, metalness: frameMetal, roughness: frameRough }), side * (w / 2 - .32), h / 2 - y, 0))
  return { G, at: (x, y) => [x - w / 2, h / 2 - y], top: 4.25 }
}
// Лёгкий градиент цвета стекла: светлее к верхнему левому углу
const shade = (color, w, h, amount = .1, extra) => canvasTexture(w * 8 | 0, h * 8 | 0, (c, W, H) => { // считаем точно и добавляем шум, чтобы на гладком не было полос
  const col = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)), im = c.createImageData(W, H), L = W * W + H * H; let q = 1
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = (x * W + y * H) / L, k = amount * Math.cos(Math.min(1, t) * Math.PI) * .9, o = (y * W + x) * 4; for (let i = 0; i < 3; i++) { q = (q * 16807) % 2147483647; im.data[o + i] = (k > 0 ? col[i] + (255 - col[i]) * k : col[i] * (1 + k)) + (q / 2147483647 - .5) * 2.4 } im.data[o + 3] = 255 }
  c.putImageData(im, 0, 0); extra?.(c, 8, W, H) })

const matteGlass = (color, w, h, o = {}) => mat({ map: shade(color, w, h, .09), roughness: .42, metalness: .12, clearcoat: .25, clearcoatRoughness: .4, ...o })
const glossGlass = (color, w, h, o = {}) => mat({ map: shade(color, w, h, .1), roughness: .3, clearcoat: 1, clearcoatRoughness: .045, ...o })

// Логотип: гладкий металл, градиент [верх, середина, низ]
function emblem(geometry, stops, x, y, z, size, k = {}) {
  const p = geometry.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / size + .5, p.getY(i) / size + .5); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  const map = canvasTexture(256, 256, (c, S) => { const g = c.createLinearGradient(S * .2, 0, S * .8, S); stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v)); c.fillStyle = g; c.fillRect(0, 0, S, S) })
  const m = mesh(geometry, mat({ map, roughness: .3, metalness: .2, ...k }), x, y, z); m.castShadow = false; return m
}
function iphone(svg, o) {
  const { w, h, r = 10.6, n = 2.25, matte, back, frame, frameRough, edge, plate, lensR = 8.1, ring = .9, ringColor, logo, buttons } = o
  const { G, at, top } = body({ w, h, r, n, frame, frameRough, edge, back: (matte ? matteGlass : glossGlass)(back, w, h), buttons })
  const [px, py] = at(plate.x + plate.w / 2, plate.y + plate.h / 2), rise = plate.rise ?? 1.7
  const pm = matte ? glossGlass(plate.color ?? back, plate.w, plate.h, { roughness: .2, clearcoatRoughness: .06 }) : matteGlass(plate.color ?? back, plate.w, plate.h, { clearcoat: .1 })
  const e = plate.edge ?? 1.5
  G.add(mesh(sweep(contour(plate.w + e, plate.h + e, plate.r + e / 2, 2.25), [...slope(0, 0, e * .75, rise * .72), ...round(e * .75, rise * .72, e * .5, rise * .28).slice(1)], { uvBox: [plate.w + e, plate.h + e] }), pm, px, py, top - .02))
  const z = top + rise
  for (const [x, y, k = {}] of o.lenses) { const [X, Y] = at(x, y); G.add(lens({ x: X, y: Y, z: z - .15, r: lensR, ring, ringColor: ringColor ?? frame, ringRough: o.ringRough ?? .2, h: o.lensH ?? 1.7, ...k })) }
  if (o.flash) { const [X, Y] = at(...o.flash); G.add(flash({ x: X, y: Y, z: z - .05, r: o.flashR ?? 3.2, ringColor: ringColor ?? frame })) }
  if (o.lidar) { const [X, Y] = at(...o.lidar); G.add(disc({ x: X, y: Y, z: z - .1, r: 3, h: .22, color: '#0a0607', rough: .06 })) }
  if (o.mic) { const [X, Y] = at(...o.mic); G.add(disc({ x: X, y: Y, z: z - .12, r: o.micR ?? .55, h: .16, color: '#0b0b0c', rough: .5, bevel: .02 })) }
  G.add(emblem(svgShape(svg.apple, 19.6), logo, 0, 0, top + .03, 20))
  return { G, w, h, exposure: o.exposure }
}
const sideButtons = (action) => [[-1, 52, 17], [1, 31, action], [1, 45.5, 10.5], [1, 58.5, 10.5]]
const pro15 = { w: 70.6, h: 146.6, r: 11.6, matte: true, edge: 1.15, frameRough: .36, plate: { x: 3, y: 3.4, w: 39.6, h: 41.2, r: 10.2 }, lenses: [[13.4, 13.4], [13.4, 33], [32, 23.2]], flash: [32, 9.5], lidar: [32, 37.4], mic: [37.6, 33.2], buttons: sideButtons(6) }


const pro13 = { matte: true, edge: .75, frameRough: .16, r: 10.6, lensR: 7.9, lenses: [], ring: .85 }
const at13 = (w, h, dx) => ({ ...pro13, w, h, plate: { x: 3.4 + dx * .3, y: 4, w: 36.2, h: 38.4, r: 9, rise: 1.5 }, lenses: [[12.1 + dx * .4, 13.7], [12.1 + dx * .4, 32.6], [29.4 + dx * .5, 23.1]], flash: [29.4 + dx * .5, 9.7], lidar: [29.4 + dx * .5, 36.2], mic: [35 + dx * .4, 32], buttons: sideButtons(6) })
const sierra = { exposure: 1.05, back: '#a5b7cd', frame: '#b7cadb', logo: ['#b9cde0', '#8fa9c2', '#a7bdd2'], ringColor: '#9fb6cc' }
const natural = { back: '#b0aeae', frame: '#b5b2ae', logo: ['#cccac9', '#959392', '#b3b1b0'], ringColor: '#c2bfbb', exposure: 1.06 }
const dual = (w, h, y, o) => ({ w, h, r: 10.4, matte: false, edge: .7, frameRough: .32, lensR: 6.2, ring: .75, lensH: 1.2, plate: { x: 3.9, y, w: 29.4, h: 29.4, r: 7.4, rise: 1.1, edge: .9 }, lenses: [[12, y + 7.4], [12, y + 21.6]], flash: [25, y + 14.6], flashR: 2.9, mic: [25, y + 7.2], micR: .8, buttons: sideButtons(6), ...o })

const leftButtons = [[-1, 38, 22], [-1, 59, 11]]
const soft = (color, w, h, o = {}, extra) => mat({ map: shade(color, w, h, .09, extra), roughness: .62, ...o })

function motorola(svg) {
  const w = 73, h = 161.2, color = '#79d0da', bump = leatherBump(w, h, .42), skin = () => soft(color, w, h, { bumpMap: bump, bumpScale: .5, roughness: .6, sheen: .25, sheenColor: new THREE.Color('#d8ffff'), sheenRoughness: .5 })
  const { G, at, top } = body({ w, h, r: 6, n: 2.2, frame: '#5cb2bb', frameMetal: .35, frameRough: .42, edge: .8, back: skin(), buttons: leftButtons })
  const [px, py] = at(23.6, 24.9); G.add(mesh(sweep(contour(44.6, 47.2, 6.5, 2.3), slope(0, 0, 2.6, 1.9), { uvBox: [w, h] }), skin(), px, py, top - .02))
  for (const [x, y, k] of [[14.3, 14.4], [34, 14.4, { flashCore: true }], [14.3, 36], [34, 36]]) { const [X, Y] = at(x, y); G.add(lens({ x: X, y: Y, z: top + 1.7, r: 8.1, ring: .75, ringColor: '#dfeeee', ringRough: .15, h: 1.5, ...k })) }
  const badge = canvasTexture(1024, 1024, (c, S) => { const g = c.createConicGradient(-2.2, S / 2, S / 2); [[0, '#c9f3f2'], [.2, '#6fc3c5'], [.45, '#a8e4e3'], [.7, '#5db3b6'], [1, '#c9f3f2']].forEach(([p, v]) => g.addColorStop(p, v)); c.fillStyle = g; c.fillRect(0, 0, S, S); const d = svg.motorola.match(/ d="([^"]+)"/)[1]; c.save(); c.scale(S / 24, S / 24); c.fillStyle = '#4faab6'; c.fill(new Path2D(d)); c.restore() })
  const [lx, ly] = at(36.5, 80.6); G.add(disc({ x: lx, y: ly, z: top - .08, r: 6.6, h: .16, map: badge, rough: .25, metal: .15 }))
  return { G, w, h, quality: .55 }
}

function infinix() {
  const w = 74.6, h = 164.3, bump = leatherBump(w, h, .9)
  const label = (c, k) => { c.save(); c.translate(11.6 * k, 149 * k); c.rotate(-Math.PI / 2); c.font = `600 ${7 * k}px Onest`; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.14)'; c.fillText('Infinix', .12 * k, .14 * k); c.fillStyle = '#426553'; c.fillText('Infinix', 0, 0); c.restore() }
  const { G, at, top } = body({ w, h, r: 4.6, n: 2.2, frame: '#4b6e5b', frameMetal: .55, frameRough: .38, edge: .8, back: soft('#57806b', w, h, { bumpMap: bump, bumpScale: 1.1, roughness: .58 }, label), buttons: leftButtons })
  const bands = [[0, 'rgba(255,255,255,.28)'], [.16, 'rgba(255,255,255,0)'], [.34, 'rgba(0,0,0,.16)'], [.55, 'rgba(255,255,255,.22)'], [.78, 'rgba(0,0,0,.10)'], [1, 'rgba(255,255,255,.18)']]
  const metal = (W, H) => mat({ map: brushed(W, H, '#b8ae9a', bands), roughness: .4, metalness: .45 })
  const [px, py] = at(34.2, 28.6); G.add(mesh(sweep(contour(56.4, 46.4, 2.8, 2.1), [[0, 0], ...round(0, 1.3, .5)], { uvBox: [56.4, 46.4] }), metal(56.4, 46.4), px, py, top))
  const [qx, qy] = at(18.4, 28.6); G.add(mesh(sweep(contour(23.6, 45.2, 2.6, 2.1), [[0, 0], ...round(0, .3, .35)], { uvBox: [23.6, 45.2] }), metal(23.6, 45.2), qx, qy, top + 1.75))
  for (const y of [17.4, 39.8]) { const [X, Y] = at(18.4, y); G.add(lens({ x: X, y: Y, z: top + 2.2, r: 9.6, ring: .35, ringColor: '#6d6658', h: .9, iris: .42 })) }
  const [mx, my] = at(41.6, 17.4); G.add(lens({ x: mx, y: my, z: top + 1.7, r: 8, ring: .35, ringColor: '#6d6658', h: .9, iris: .36 }))
  const [hx, hy] = at(41.4, 40); const st = [[0, 'rgba(255,255,255,.85)'], [.12, 'rgba(120,115,105,.25)'], [.25, 'rgba(255,255,255,.75)'], [.4, 'rgba(110,105,95,.3)'], [.5, 'rgba(255,255,255,.85)'], [.62, 'rgba(120,115,105,.25)'], [.75, 'rgba(255,255,255,.75)'], [.9, 'rgba(110,105,95,.3)'], [1, 'rgba(255,255,255,.85)']]
  G.add(mesh(sweep(circle(8), [[0, 0], ...round(0, .35, .3), [.75, .4]], { cap: false }), mat({ color: '#d8d2c4', metalness: .8, roughness: .2 }), hx, hy, top + 1.75))
  G.add(disc({ x: hx, y: hy, z: top + 1.7, r: 7.2, h: .3, map: spun('#c4bfb2', st, 26), rough: .3, metal: .3 }))
  return { G, w, h, quality: .55 }
}

function redmi() {
  const w = 78, h = 163.3
  const text = (c, k) => { c.font = `600 ${4.1 * k}px Onest`; c.letterSpacing = `${.35 * k}px`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c3ab97'; c.fillText('REDMI', 39.2 * k, 133.6 * k) }
  const { G, at, top } = body({ w, h, r: 9.5, n: 2.4, frame: '#8a6d60', frameRough: .3, edge: .8, back: mat({ map: shade('#524240', w, h, .1, text), roughness: .46, metalness: .15, clearcoat: .2, clearcoatRoughness: .4 }), buttons: leftButtons })
  const [px, py] = at(39.2, 35.4), W = 51.4
  G.add(mesh(sweep(contour(W, W, 21, 2.5), [[0, 0], ...round(0, 1.1, 1), [1.5, 2.1], [1.7, 1.8]], { cap: false }), mat({ color: '#dcbd9b', metalness: 1, roughness: .16 }), px, py, top))
  const rays = Array.from({ length: 9 }, (_, i) => [i / 8, i % 2 ? 'rgba(70,50,35,.30)' : 'rgba(255,246,232,.55)'])
  G.add(mesh(sweep(contour(W - 3.2, W - 3.2, 19.4, 2.5), [[0, 1.6], [.05, 1.85]], { uvBox: [W - 3.2, W - 3.2] }), mat({ map: spun('#cdb196', rays), roughness: .32, metalness: .35, clearcoat: 1, clearcoatRoughness: .05 }), px, py, top))
  for (const [x, y, fl] of [[28.4, 24.5], [50, 24.5], [28.4, 46.3, 1], [50, 46.3]]) { const [X, Y] = at(x, y); G.add(lens({ x: X, y: Y, z: top + 1.6, r: 9.2, ring: .3, ringColor: '#8a7563', h: .75, iris: fl ? .001 : .44, tint: '#1c2730' }))
    if (fl) { G.add(flash({ x: X, y: Y + .3, z: top + 1.9, r: 2.3, ringColor: '#555' })); G.add(disc({ x: X + 2.6, y: Y - 3.2, z: top + 1.95, r: .8, h: .1, color: '#3a3f4a', bevel: .03 })) } }
  return { G, w, h }
}

function galaxyA(svg) {
  const w = 77.5, h = 162.2
  const { G, at, top } = body({ w, h, r: 9.6, n: 2.3, frame: '#c9ccd0', frameRough: .28, edge: .85, back: glossGlass('#f3f5f6', w, h, {}), buttons: leftButtons })
  const [px, py] = at(15.8, 28.2); G.add(mesh(sweep(contour(18, 45.6, 9, 2), [[0, 0], ...round(0, 1.2, .5)], {}), mat({ color: '#0c0d10', roughness: .22, clearcoat: 1, clearcoatRoughness: .06 }), px, py, top))
  for (const [y, i] of [[14.4, .5], [28.2, .52], [42, .36]]) { const [X, Y] = at(15.8, y); G.add(lens({ x: X, y: Y, z: top + 1.6, r: 7, ring: .5, ringColor: '#5a5d63', h: .9, iris: i })) }
  const [fx, fy] = at(31, 21.2); G.add(flash({ x: fx, y: fy, z: top - .05, r: 1.9, ringColor: '#b8bbbf' }))
  const [tx, ty] = at(38.75, 130.8); G.add(emblem(svgShape(svg.samsung, 0, 24), ['#b9bdc2', '#a6aab0'], tx, ty, top + .03, 24, { roughness: .4 }))
  return { G, w, h, exposure: 1.13 }
}

function galaxyUltra(svg) {
  const w = 77.6, h = 162.8
  const { G, at, top } = body({ w, h, r: 6.2, n: 2.2, frame: '#bcb5a9', frameRough: .3, edge: 1, back: mat({ map: shade('#ada8a0', w, h, .26), roughness: .4, metalness: .2, clearcoat: .3, clearcoatRoughness: .3 }), buttons: leftButtons })
  for (const [x, y, r, ring, k] of [[13.2, 13.6, 8.7, 1.25, { iris: .5 }], [13.2, 32.4, 8.7, 1.25, { iris: .56 }], [13.2, 51.2, 8.7, 1.25, { iris: .44 }], [30.7, 13.7, 5.1, .4, { iris: .5 }], [30.7, 32.5, 5.1, .4, { iris: .5 }]]) { const [X, Y] = at(x, y); G.add(lens({ x: X, y: Y, z: top - .1, r, ring, ringColor: r > 6 ? '#83807a' : '#77726a', ringRough: .2, h: r > 6 ? 2.3 : .9, ...k })) }
  const [fx, fy] = at(30.7, 23); G.add(flash({ x: fx, y: fy, z: top - .05, r: 1.9, ringColor: '#a9a49a' }))
  const [tx, ty] = at(38.8, 133); G.add(emblem(svgShape(svg.samsung, 0, 24.4), ['#4a4641', '#5a554f'], tx, ty, top + .03, 24, { roughness: .4 }))
  return { G, w, h }
}

export const catalog = {
  138: (s) => iphone(s, { ...at13(78.1, 160.8, 1), exposure: 1.08, back: '#f0e2d5', frame: '#e3c69d', logo: ['#f6e8d2', '#d6bf9f', '#e8d3b6'], ringColor: '#dcc4a0' }),
  139: (s) => iphone(s, { ...at13(71.5, 146.7, 0), ...sierra }),
  140: galaxyUltra,
  142: galaxyA,
  144: infinix,
  145: redmi,
  146: (s) => iphone(s, { ...pro15, w: 76.7, h: 159.9, ...natural }),
  147: (s) => iphone(s, { ...at13(78.1, 160.8, 1), ...sierra }),
  148: (s) => iphone(s, { ...pro15, ...natural }),
  149: (s) => iphone(s, { ...pro15, exposure: 1.13, back: '#f4f4f3', frame: '#dbd9d5', logo: ['#f4f3f1', '#c9c7c3', '#dedcd8'], ringColor: '#d8d6d2' }),
  150: (s) => iphone(s, { ...pro15, ...natural }),
  151: (s) => iphone(s, { ...pro15, w: 71.5, h: 149.6, back: '#434449', frame: '#77767a', logo: ['#6a6b71', '#232428', '#3a3b40'], ringColor: '#6b6b70', plate: { x: 3.2, y: 3.3, w: 39.4, h: 40.8, r: 10.2, color: '#36373c' }, lenses: [[13.3, 12.8], [13.3, 32.5], [32.3, 22.7]], flash: [32.2, 9], lidar: [32.2, 36.6], mic: [37.8, 32.6] }),
  153: (s) => iphone(s, { w: 77.8, h: 158, r: 10.4, matte: true, edge: .7, frameRough: .14, exposure: 1.08, back: '#eed9ca', frame: '#e6c5a2', logo: ['#f9ead9', '#cfb091', '#e6ccb1'], ringColor: '#d9bb9c', lensR: 6.1, ring: .7, lensH: 1.3, plate: { x: 2.7, y: 4, w: 29.6, h: 31, r: 7.6, rise: 1.1, edge: 1 }, lenses: [[10.6, 11.6], [10.6, 26.8], [24, 19.2]], flash: [23.8, 8.8], flashR: 2.8, mic: [23.8, 29.8], micR: .9, buttons: sideButtons(6) }),
  154: (s) => iphone(s, dual(71.5, 146.7, 4.8, { exposure: 1.08, back: '#b9b6f0', frame: '#aba7e0', ringColor: '#d3d0f5', logo: ['#ebe9fc', '#8b86c6', '#c9c5ee'] })),
  155: (s) => iphone(s, dual(75.7, 150.9, 3.7, { exposure: 1.08, back: '#d2cff3', frame: '#c6c2df', ringColor: '#e3e0f4', logo: ['#f6f5ff', '#9d99c4', '#d6d3f0']  , r: 10.8 })),
  156: motorola,
}
