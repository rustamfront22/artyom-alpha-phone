// Строительные блоки 3D-моделей: контуры, тела, материалы, рисованные текстуры. Единицы: миллиметры.
// Ось Z смотрит из задней крышки наружу, экран обращён к -Z.
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Сколько отрезков в скруглениях. Для съёмки в упор модель строится с запасом.
const detail = { corner: 12, circle: 56, bevel: 5 }
export const withDetail = (factor, build) => {
  const saved = { ...detail }
  for (const key in detail) detail[key] = Math.round(detail[key] * factor)
  const result = build()
  Object.assign(detail, saved)
  return result
}

const addNormals = (points) =>
  points.map(([x, y], i) => {
    const [ax, ay] = points[(i - 1 + points.length) % points.length]
    const [bx, by] = points[(i + 1) % points.length]
    const la = Math.hypot(x - ax, y - ay)
    const lb = Math.hypot(bx - x, by - y)
    const tx = (x - ax) / la + (bx - x) / lb
    const ty = (y - ay) / la + (by - y) / lb
    const length = Math.hypot(tx, ty)
    return { x, y, nx: ty / length, ny: -tx / length }
  })

// Прямоугольник со «сглаженными» углами, против часовой стрелки. n = 2 обычный радиус, больше 2 мягче.
export function contour(w, h, r, n = 2.25) {
  const a = Math.min(r * 1.16, w / 2, h / 2)
  const points = []
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]]
  corners.forEach(([sx, sy], quarter) => {
    for (let i = 0; i <= detail.corner; i++) {
      const step = (i / detail.corner) * (Math.PI / 2)
      const t = quarter % 2 ? Math.PI / 2 - step : step
      points.push([
        sx * (w / 2 - a + a * Math.max(0, Math.cos(t)) ** (2 / n)),
        sy * (h / 2 - a + a * Math.max(0, Math.sin(t)) ** (2 / n)),
      ])
    }
  })
  const unique = points.filter(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]
    return Math.hypot(x - nx, y - ny) > 1e-3
  })
  return addNormals(unique)
}

export const circle = (r, steps = detail.circle) =>
  addNormals(
    Array.from({ length: steps }, (_, i) => {
      const t = (i / steps) * Math.PI * 2
      return [r * Math.cos(t), r * Math.sin(t)]
    }),
  )

const makeGeometry = (position, normal, uv, index) => {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  return geometry
}

// Протягивает профиль [[отступ внутрь, z], ...] вдоль контура. top и bottom закрывают тело крышками.
export function sweep(outline, profile, { top = true, bottom = false, uvBox = [1, 1] } = {}) {
  const position = []
  const normal = []
  const uv = []
  const index = []
  const count = outline.length

  const segments = profile.slice(1).map(([inset, z], j) => {
    const dInset = inset - profile[j][0]
    const dz = z - profile[j][1]
    const length = Math.hypot(dInset, dz) || 1
    return [dz / length, dInset / length]
  })
  // Мягкие стыки сглаживаем, острые оставляем гранью
  const blend = (a, b) => {
    if (!a || !b || a[0] * b[0] + a[1] * b[1] < 0.72) return null
    const length = Math.hypot(a[0] + b[0], a[1] + b[1])
    return [(a[0] + b[0]) / length, (a[1] + b[1]) / length]
  }
  const vertex = (x, y, z, nx, ny, nz) => {
    position.push(x, y, z)
    normal.push(nx, ny, nz)
    uv.push(x / uvBox[0] + 0.5, y / uvBox[1] + 0.5)
  }
  const ring = ([inset, z], n) => {
    const start = position.length / 3
    outline.forEach((p) => vertex(p.x - p.nx * inset, p.y - p.ny * inset, z, p.nx * n[0], p.ny * n[0], n[1]))
    return start
  }
  const cap = ([inset, z], side) => {
    const center = position.length / 3
    vertex(0, 0, z, 0, 0, side)
    const start = ring([inset, z], [0, side])
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count
      index.push(center, start + (side > 0 ? i : next), start + (side > 0 ? next : i))
    }
  }

  segments.forEach((segment, j) => {
    const a = ring(profile[j], blend(segments[j - 1], segment) ?? segment)
    const b = ring(profile[j + 1], blend(segment, segments[j + 1]) ?? segment)
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count
      index.push(a + i, a + next, b + next, a + i, b + next, b + i)
    }
  })
  if (top) cap(profile.at(-1), 1)
  if (bottom) cap(profile[0], -1)
  return makeGeometry(position, normal, uv, index)
}

// Плоская фигура по контуру. facing: 1 смотрит назад, -1 вперёд (текстура при этом не зеркалится).
export function plate(outline, z, w, h, facing = 1) {
  const position = [0, 0, z]
  const normal = [0, 0, facing]
  const uv = [0.5, 0.5]
  const index = []
  outline.forEach((p, i) => {
    const next = (i + 1) % outline.length
    position.push(p.x, p.y, z)
    normal.push(0, 0, facing)
    uv.push((facing * p.x) / w + 0.5, p.y / h + 0.5)
    index.push(0, 1 + (facing > 0 ? i : next), 1 + (facing > 0 ? next : i))
  })
  return makeGeometry(position, normal, uv, index)
}

// Скругление кромки сверху: четверть эллипса от (inset, z) внутрь на b и вверх на hb
export const bevel = (inset, z, b, hb = b, steps = detail.bevel) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * (Math.PI / 2)
    return [inset + b * (1 - Math.cos(t)), z + hb * Math.sin(t)]
  })

// Боковина целиком: симметричный профиль толщиной d со скруглением c
export const sideProfile = (d, c) => {
  const steps = c > 2 ? detail.bevel * 2 : detail.bevel
  const lower = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * (Math.PI / 2)
    return [c * (1 - Math.sin(t)), -d / 2 + c * (1 - Math.cos(t))]
  })
  return [...lower, ...bevel(0, d / 2 - c, c, c, steps)]
}

// Плавный подъём S-образной кромкой: остров камеры «вытекает» из стекла
export const slope = (inset, z, b, hb, steps = detail.bevel * 2) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    return [inset + b * t, z + hb * (t * t * (3 - 2 * t))]
  })

export function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const object = new Mesh(geometry, material)
  object.position.set(x, y, z)
  return object
}

// Склеивает всё внутри группы по материалам, чтобы видеокарта рисовала телефон в несколько вызовов
export function bake(group) {
  group.updateMatrixWorld(true)
  const inverse = group.matrixWorld.clone().invert()
  const parts = new Map()
  group.traverse((object) => {
    if (!object.isMesh) return
    const geometry = object.geometry.index ? object.geometry.clone() : object.geometry
    geometry.applyMatrix4(inverse.clone().multiply(object.matrixWorld))
    if (!parts.has(object.material)) parts.set(object.material, [])
    parts.get(object.material).push(geometry)
  })
  const baked = new Group()
  baked.name = group.name
  for (const [material, geometries] of parts) {
    const object = new Mesh(mergeGeometries(geometries), material)
    object.name = material.name
    object.renderOrder = material.userData.order ?? 0
    baked.add(object)
  }
  return baked
}

// Материалы. Одинаковые настройки дают один и тот же объект.
const materials = new Map()
const cached = (key, create) => {
  if (!materials.has(key)) materials.set(key, create())
  return materials.get(key)
}
const named = (material, name, order) => {
  material.name = name
  if (order) material.userData.order = order
  return material
}

export const metal = (color, roughness = 0.3, metalness = 1, name = 'metal') =>
  cached(`metal ${color} ${roughness} ${metalness} ${name}`, () =>
    named(new MeshStandardMaterial({ color, roughness, metalness }), name),
  )

export const solid = (color, roughness = 0.5, name = 'solid') =>
  cached(`solid ${color} ${roughness} ${name}`, () => named(new MeshStandardMaterial({ color, roughness }), name))

export const flat = (color, name = 'flat') =>
  cached(`flat ${color} ${name}`, () => named(new MeshBasicMaterial({ color }), name))

export const glass = (options, name = 'glass') =>
  named(new MeshPhysicalMaterial({ dithering: true, ...options }), name)

export const textured = (map, options = {}, name = 'textured') =>
  named(new MeshStandardMaterial({ map, ...options }), name)

// Прозрачное защитное стекло: рисует только отражения поверх того, что под ним.
// Силу задаёт opacity: envMapIntensity three.js не учитывает, когда свет берётся из scene.environment.
export const reflection = (roughness = 0.04, strength = 1) =>
  cached(`reflection ${roughness} ${strength}`, () =>
    named(
      new MeshStandardMaterial({
        color: '#000000',
        roughness,
        metalness: 0,
        opacity: strength,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
      'reflection',
      2,
    ),
  )

export function canvasTexture(width, height, draw, { color = true, repeat } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  draw(canvas.getContext('2d'), canvas.width, canvas.height)
  const texture = new CanvasTexture(canvas)
  if (color) texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  if (repeat) {
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(...repeat)
  }
  return texture
}

// Контур в 2D-канву: им рисуются тени под островом камеры и рамка экрана
export function traceOutline(context, outline, toX, toY) {
  context.beginPath()
  outline.forEach((p, i) => context[i ? 'lineTo' : 'moveTo'](toX(p.x), toY(p.y)))
  context.closePath()
}

const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

// Зерно кожи: ячейки Вороного на бесшовной плитке
export const leather = (repeat) => {
  const size = 256
  const cells = 26
  const next = random(77)
  const seeds = Array.from({ length: cells * cells }, () => [next(), next()])
  const draw = (context) => {
    const image = context.createImageData(size, size)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * cells
        const v = (y / size) * cells
        let first = 9
        let second = 9
        for (let j = -1; j < 2; j++) {
          for (let i = -1; i < 2; i++) {
            const cx = Math.floor(u) + i
            const cy = Math.floor(v) + j
            const seed = seeds[((cy + cells) % cells) * cells + ((cx + cells) % cells)]
            const distance = Math.hypot(cx + seed[0] - u, cy + seed[1] - v)
            if (distance < first) {
              second = first
              first = distance
            } else if (distance < second) second = distance
          }
        }
        const value = Math.min(1, (second - first) * 2.6) * 215 + next() * 14
        const offset = (y * size + x) * 4
        image.data[offset] = image.data[offset + 1] = image.data[offset + 2] = value
        image.data[offset + 3] = 255
      }
    }
    context.putImageData(image, 0, 0)
  }
  return canvasTexture(size, size, draw, { color: false, repeat })
}

// Шлифованный металл с полосами света
export const brushed = (base, bands) =>
  canvasTexture(512, 512, (context, w, h) => {
    const shine = context.createLinearGradient(0, 0, w, 0)
    bands.forEach(([stop, color]) => shine.addColorStop(stop, color))
    context.fillStyle = base
    context.fillRect(0, 0, w, h)
    context.fillStyle = shine
    context.fillRect(0, 0, w, h)
    const next = random(5)
    for (let i = 0; i < h * 3; i++) {
      const length = w * (0.3 + next())
      context.fillStyle = `rgba(${next() > 0.5 ? '255,255,255' : '0,0,0'},${next() * 0.1})`
      context.fillRect(next() * w - length / 2, next() * h, length, 1)
    }
  })

// Металл, проточенный по кругу: лучи от центра
export const spun = (base, stops, rings = 0) =>
  canvasTexture(512, 512, (context, size) => {
    const center = size / 2
    const rays = context.createConicGradient(-0.9, center, center)
    stops.forEach(([stop, color]) => rays.addColorStop(stop, color))
    context.fillStyle = base
    context.fillRect(0, 0, size, size)
    context.fillStyle = rays
    context.fillRect(0, 0, size, size)
    for (let i = 1; i <= rings; i++) {
      context.strokeStyle = `rgba(0,0,0,${i % 2 ? 0.1 : 0.03})`
      context.lineWidth = 1.2
      context.beginPath()
      context.arc(center, center, (center * i) / rings, 0, 7)
      context.stroke()
    }
  })

// Копия материалов для одной модели: сцена меняет их, не задевая телефоны в других секциях.
// Заодно three.js не переключает общий материал между секциями с разным светом на каждом кадре.
export function ownMaterials(model) {
  const copies = new Map()
  model.traverse((object) => {
    if (!object.isMesh) return
    if (!copies.has(object.material)) copies.set(object.material, object.material.clone())
    object.material = copies.get(object.material)
  })
  return copies
}
