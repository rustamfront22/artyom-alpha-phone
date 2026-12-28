// Дефекты крупным планом и маркер, которым их обводят. Нарисованы условно: место на настоящем аппарате может отличаться.
import {
  AdditiveBlending, BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry,
} from 'three'
import { canvasTexture } from './kit'

// Скол на стекле: неровная раковина, волны от удара и светлый острый край. size в мм.
export function createChip(size) {
  const map = canvasTexture(512, 512, (context, s) => {
    const edge = [0.33, 0.29, 0.36, 0.27, 0.34, 0.24, 0.3, 0.37, 0.28, 0.33, 0.23, 0.31]
    const points = edge.map((r, i) => {
      const angle = (i / edge.length) * Math.PI * 2
      return [s / 2 + Math.cos(angle) * r * s, s / 2 + Math.sin(angle) * r * s * 0.82]
    })
    const outline = () => {
      context.beginPath()
      points.forEach(([x, y], i) => context[i ? 'lineTo' : 'moveTo'](x, y))
      context.closePath()
    }
    const glow = context.createLinearGradient(s * 0.2, s * 0.2, s * 0.8, s * 0.8)
    glow.addColorStop(0, 'rgba(255,255,255,.95)')
    glow.addColorStop(0.45, 'rgba(190,205,215,.5)')
    glow.addColorStop(1, 'rgba(255,255,255,.8)')
    context.save()
    outline()
    context.clip()
    context.fillStyle = 'rgba(20,24,28,.85)'
    context.fillRect(0, 0, s, s)
    context.fillStyle = glow
    context.globalAlpha = 0.55
    context.fillRect(0, 0, s, s)
    context.globalAlpha = 1
    for (let i = 1; i < 11; i++) {
      context.strokeStyle = i % 2 ? 'rgba(255,255,255,.62)' : 'rgba(10,14,18,.5)'
      context.lineWidth = 3 + i * 0.7
      context.beginPath()
      context.ellipse(s * 0.24, s * 0.3, i * s * 0.056, i * s * 0.047, 0.4, 0, 7)
      context.stroke()
    }
    context.restore()
    outline()
    context.strokeStyle = '#ffffff'
    context.lineWidth = 7
    context.lineJoin = 'bevel'
    context.stroke()
    context.lineWidth = 2.4
    ;[[0, 0.47, 0.06], [3, 0.49, -0.12], [7, 0.46, 0.1]].forEach(([i, reach, bend]) => {
      const angle = (i / edge.length) * Math.PI * 2
      context.beginPath()
      context.moveTo(...points[i])
      context.lineTo(s / 2 + Math.cos(angle + bend) * reach * s, s / 2 + Math.sin(angle + bend) * reach * s)
      context.stroke()
    })
    context.fillStyle = 'rgba(255,255,255,.85)'
    ;[[0.86, 0.3, 9], [0.14, 0.62, 7], [0.7, 0.86, 8]].forEach(([x, y, r]) => {
      context.beginPath()
      context.moveTo(x * s - r, y * s)
      context.lineTo(x * s + r * 0.4, y * s - r)
      context.lineTo(x * s + r, y * s + r * 0.8)
      context.fill()
    })
  })
  const material = new MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.3, roughness: 0.25, transparent: true, depthWrite: false })
  const chip = new Mesh(new PlaneGeometry(size, size), material)
  chip.renderOrder = 5
  return chip
}

// Царапина на экране: видна, только когда по ней идёт свет, поэтому яркостью управляет сцена
export function createScratch(length) {
  const map = canvasTexture(1024, 384, (context, w, h) => {
    context.lineCap = 'round'
    const line = (from, bend, to, width, alpha) => {
      const shine = context.createLinearGradient(from[0] * w, 0, to[0] * w, 0)
      ;[[0, 0.1], [0.12, 0.8], [0.34, 0.5], [0.52, 1], [0.7, 0.6], [0.86, 0.95], [1, 0.05]].forEach(([stop, a]) => shine.addColorStop(stop, `rgba(255,255,255,${a * alpha})`))
      context.strokeStyle = shine
      context.lineWidth = width
      context.beginPath()
      context.moveTo(from[0] * w, from[1] * h)
      context.quadraticCurveTo(bend[0] * w, bend[1] * h, to[0] * w, to[1] * h)
      context.stroke()
    }
    context.shadowColor = 'rgba(255,255,255,.8)'
    context.shadowBlur = 9
    line([0.05, 0.74], [0.48, 0.4], [0.95, 0.24], 5, 1)
    context.shadowBlur = 0
    line([0.3, 0.63], [0.5, 0.5], [0.66, 0.44], 2, 0.5)
    line([0.62, 0.5], [0.76, 0.4], [0.9, 0.36], 1.6, 0.4)
  })
  const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, opacity: 0 })
  const scratch = new Mesh(new PlaneGeometry(length, (length * 384) / 1024), material)
  scratch.renderOrder = 6
  return scratch
}

// Круг жёлтым маркером: концы перехлёстываются, толщина чуть гуляет. draw(0..1) обводит.
export function createMark(rx, ry, width, color = '#ffd02b') {
  const steps = 140
  const position = []
  const index = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = 2.3 - t * Math.PI * 2.16
    const drift = 0.97 + 0.08 * t + 0.018 * Math.sin(angle * 3)
    const thick = width * (0.5 + 0.5 * Math.min(1, t * 9)) * (0.86 + 0.14 * Math.sin(angle * 2)) * Math.min(1, 0.35 + (1 - t) * 9)
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    position.push(c * (rx * drift - thick / 2), s * (ry * drift - thick / 2), 0, c * (rx * drift + thick / 2), s * (ry * drift + thick / 2), 0)
    if (i) {
      const a = (i - 1) * 2
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setIndex(index)
  const mark = new Mesh(geometry, new MeshBasicMaterial({ color, side: DoubleSide, transparent: true, depthTest: false, toneMapped: false }))
  mark.renderOrder = 40
  mark.draw = (amount) => {
    mark.visible = amount > 0.004
    geometry.setDrawRange(0, Math.round(steps * amount) * 6)
  }
  mark.draw(0)
  return mark
}
