// Студия: окружение с софтбоксами, накопление кадров со смещением света (мягкие тени и сглаживание), экспорт WebP.
import { THREE } from './kit.js'
let renderer
function environment(r) {
  const s = new THREE.Scene(); const add = (w, h, x, y, z, v, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide, map: tex ?? null })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.34, .345, .355), side: THREE.BackSide })))
  add(9, 7, -7, 9, 7, 5.5); add(3, 14, 12, 1, 4, 3.2); add(2.2, 14, -12, -2, 3, 2.4); add(12, 3, 2, -11, 5, .9); add(7, 5, -3.2, 5.2, 14, 1.5); add(5, 9, 6, -5, 13, .12)
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .02).texture; p.dispose(); return t
}
const neutral = (r, g, b) => { const S = .8 - .04, D = .15; const x = Math.min(r, g, b), o = x < .08 ? x - 6.25 * x * x : .04; r -= o; g -= o; b -= o; const pk = Math.max(r, g, b); if (pk < S) return [r, g, b]; const d = 1 - S, np = 1 - d * d / (pk + d - S), k = np / pk; r *= k; g *= k; b *= k; const w = 1 - 1 / (D * (pk - np) + 1); return [r + (np - r) * w, g + (np - g) * w, b + (np - b) * w] }
const enc = (v) => { v = Math.min(1, Math.max(0, v)); return 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055) }
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }

export function shoot(group, w, h, { pxPerMm = 9, samples = 64, exposure = 1, margin = .7, quality = .9 } = {}) {
  renderer ??= new THREE.WebGLRenderer({ antialias: false, alpha: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
  const env = (shoot.env ??= environment(renderer))
  const W = Math.round((w + 2 * margin) * pxPerMm), H = Math.round((h + 2 * margin) * pxPerMm)
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .82; scene.add(group)
  const key = new THREE.DirectionalLight('#fdfcff', 1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = -95; sc.right = 95; sc.top = 95; sc.bottom = -95; sc.near = 50; sc.far = 500; key.shadow.normalBias = .12; key.shadow.bias = -.0004; scene.add(key, key.target)
  const D = 620, cam = new THREE.PerspectiveCamera(2 * Math.atan((h / 2 + margin) / D) * 180 / Math.PI, W / H, 100, 1200); cam.position.set(0, 0, D)
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, colorSpace: THREE.LinearSRGBColorSpace }), buf = new Float32Array(W * H * 4), acc = new Float64Array(W * H * 4)
  renderer.setClearColor(0, 0); renderer.setRenderTarget(rt)
  for (let i = 1; i <= samples; i++) { const a = halton(i, 2) - .5, b = halton(i, 3) - .5, u = halton(i, 5) - .5, v = halton(i, 7) - .5
    cam.setViewOffset(W, H, a, b, W, H); key.position.set(-105 + 190 * u, 135 + 170 * v, 210); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); for (let k = 0; k < buf.length; k++) acc[k] += buf[k] }
  renderer.setRenderTarget(null); rt.dispose(); key.shadow.map?.dispose()
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H)
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const s = ((H - 1 - y) * W + q) * 4, t = (y * W + q) * 4, al = acc[s + 3]; if (al <= 0) continue; const [r, g, b] = neutral(acc[s] / al * exposure, acc[s + 1] / al * exposure, acc[s + 2] / al * exposure); const dz = Math.random() - .5; im.data[t] = enc(r) + dz; im.data[t + 1] = enc(g) + dz; im.data[t + 2] = enc(b) + dz; im.data[t + 3] = 255 * al / samples }
  x.putImageData(im, 0, 0); return c.toDataURL('image/webp', quality)
}
