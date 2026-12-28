// Один рендерер на весь сайт. Каждая секция просит «вид» (createView): свой canvas в обычной вёрстке, своя сцена и камера.
// Видеокарта рисует все видимые виды в общий буфер, а оттуда картинка копируется в canvas секции.
// Поэтому телефоны не дрожат при прокрутке, слушаются вёрстки, и браузеру хватает одного WebGL.
// Кадры рисуются только по запросу: если на экране ничего не движется, работы нет.
import { Color, DirectionalLight, Fog, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { gsap } from '../motion/gsap'
import { createStudios } from './studio'

const views = new Set()
let renderer
let studios
let running = false
let quietFrames = 0
let failed = false
let solo = null // пока открыта карточка, рисуем только её

// Туман один на все сцены: если у каждой свой, three.js на каждом кадре заново подбирает шейдеры.
// Вид задаёт свою дымку в view.haze, перед отрисовкой она переносится сюда.
const fog = new Fog('#ffffff', 1e6, 2e6)
export const createHaze = () => ({ color: new Color('#ffffff'), near: 1e6, far: 2e6 })

// Чёткость. Начинаем с возможностей экрана и снижаем, если устройство не успевает.
const steps = [2, 1.6, 1.25, 1]
let step = 0
const ratio = () => Math.min(window.devicePixelRatio || 1, steps[step])

export function startEngine({ software = false } = {}) {
  const canvas = document.createElement('canvas')
  const options = { antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !software }
  const context = canvas.getContext('webgl2', options)
  if (!context) return false
  renderer = new WebGLRenderer({ canvas, context, ...options })
  renderer.setPixelRatio(1)
  renderer.toneMapping = NeutralToneMapping
  renderer.autoClear = false
  renderer.setScissorTest(true)
  renderer.localClippingEnabled = true // нужно рентгену
  studios = createStudios(renderer)
  // Видеокарту может отобрать система. Тогда возвращаем обычные картинки.
  canvas.addEventListener('webglcontextlost', () => {
    failed = true
    gsap.ticker.remove(frame)
    document.documentElement.classList.remove('has-3d')
    document.documentElement.classList.add('lost-3d')
  })
  return true
}

function measure(view) {
  const { clientWidth, clientHeight } = view.canvas
  if (!clientWidth || !clientHeight) return
  view.width = clientWidth
  view.height = clientHeight
  const width = Math.round(clientWidth * ratio())
  const height = Math.round(clientHeight * ratio())
  if (view.canvas.width !== width || view.canvas.height !== height) {
    view.canvas.width = width
    view.canvas.height = height
    view.context.globalCompositeOperation = 'copy'
  }
  // В плоскости z = 0 одна единица сцены равна одному пикселю вёрстки
  const distance = view.lens(clientWidth, clientHeight)
  view.camera.aspect = clientWidth / clientHeight
  view.camera.fov = (Math.atan(clientHeight / 2 / distance) * 360) / Math.PI
  view.camera.near = distance * 0.2
  view.camera.far = distance * 4
  view.camera.position.set(0, 0, distance)
  view.camera.updateProjectionMatrix()
  view.distance = distance
  view.onResize?.(view)
  invalidate(view)
}

export function invalidate(view) {
  view.dirty = true
  if (failed || running) return
  running = true
  quietFrames = 0
  gsap.ticker.add(frame)
}

const paint = (batch, bufferHeight) => {
  for (const { view, x, y, width, height } of batch) {
    view.context.drawImage(renderer.domElement, x, bufferHeight - y - height, width, height, 0, 0, width, height)
  }
}

function draw(list) {
  const buffer = renderer.domElement
  const wantWidth = Math.max(buffer.width, ...list.map(({ canvas }) => canvas.width))
  const wantHeight = Math.max(buffer.height, ...list.map(({ canvas }) => canvas.height))
  if (wantWidth !== buffer.width || wantHeight !== buffer.height) renderer.setSize(wantWidth, wantHeight, false)

  let batch = []
  let x = 0
  let y = 0
  let rowHeight = 0
  const clear = () => {
    renderer.setScissor(0, 0, wantWidth, wantHeight)
    renderer.clear()
    batch = []
    x = y = rowHeight = 0
  }
  clear()
  for (const view of list) {
    const { width, height } = view.canvas
    if (x + width > wantWidth) {
      x = 0
      y += rowHeight
      rowHeight = 0
    }
    if (y + height > wantHeight) {
      paint(batch, wantHeight)
      clear()
    }
    renderer.setViewport(x, y, width, height)
    renderer.setScissor(x, y, width, height)
    fog.color.copy(view.haze.color)
    fog.near = view.haze.near
    fog.far = view.haze.far
    renderer.render(view.scene, view.camera)
    batch.push({ view, x, y, width, height })
    x += width
    rowHeight = Math.max(rowHeight, height)
  }
  paint(batch, wantHeight)
}

// Следим за частотой кадров. Если упала, рисуем в меньшем разрешении; если не помогло, возвращаем как было.
const pace = { sum: 0, count: 0, before: 0, locked: false }
function watchPace(delta) {
  if (pace.locked || document.hidden || delta > 250) return
  pace.sum += delta
  if (++pace.count < 45) return
  const average = pace.sum / pace.count
  pace.sum = pace.count = 0
  if (pace.before) {
    if (average > pace.before * 0.87) {
      step -= 1
      pace.locked = true
    }
    pace.before = 0
    if (pace.locked) views.forEach(measure)
  } else if (average > 24 && step < steps.length - 1 && steps[step + 1] < (window.devicePixelRatio || 1)) {
    pace.before = average
    step += 1
    views.forEach(measure)
  }
}

function frame(time, delta) {
  const list = []
  for (const view of views) {
    if ((solo && view !== solo) || !view.ready || !view.visible || !view.width || !(view.dirty || view.live)) continue
    view.dirty = false
    try {
      view.live = view.update(time, Math.min(delta, 64) / 1000, view) === true
      list.push(view)
    } catch (error) {
      // сбой одной сцены не должен останавливать остальные
      console.warn('3D-сцена остановлена', error)
      view.destroy()
    }
  }
  if (list.length) {
    draw(list)
    list.forEach((view) => {
      if (view.shown) return
      view.shown = true
      view.onFirstFrame?.()
    })
    watchPace(delta)
    quietFrames = 0
  } else if (++quietFrames > 20) {
    running = false
    gsap.ticker.remove(frame)
  }
}

// update(time, delta, view) вызывается перед каждым кадром. Вернула true, значит движение продолжается.
export function createView(canvas, { update, onResize, onFirstFrame, onVisible, studio = 'day', lens = (w, h) => Math.max(w, h) * 2.4, light = 1.4, margin = '15%' }) {
  const scene = new Scene()
  scene.environment = studios[studio]
  scene.environmentIntensity = 0.85
  scene.fog = fog
  if (light) {
    const key = new DirectionalLight('#ffffff', light)
    key.position.set(-0.6, 1, 1.4)
    scene.add(key)
  }
  const view = {
    canvas,
    context: canvas.getContext('2d'),
    scene,
    camera: new PerspectiveCamera(),
    lens,
    update,
    onResize,
    onFirstFrame,
    haze: createHaze(),
    visible: false,
    ready: true,
    dirty: true,
    live: false,
    width: 0,
    height: 0,
  }
  const sizes = new ResizeObserver(() => measure(view))
  const visibility = new IntersectionObserver(
    (entries) => {
      view.visible = entries.at(-1).isIntersecting
      onVisible?.(view.visible)
      if (view.visible) invalidate(view)
    },
    { rootMargin: margin },
  )
  view.invalidate = () => invalidate(view)
  view.measure = () => measure(view)
  view.destroy = () => {
    views.delete(view)
    sizes.disconnect()
    visibility.disconnect()
  }
  measure(view)
  views.add(view)
  sizes.observe(canvas)
  visibility.observe(canvas)
  return view
}

export function focusOn(view) {
  solo = view
  if (view) invalidate(view)
  else views.forEach(invalidate)
}

// Готовит шейдеры и текстуры заранее, чтобы первый кадр не подвис
export async function warmUp(view) {
  await renderer.compileAsync(view.scene, view.camera)
  view.scene.traverse(({ material }) => {
    for (const map of [material?.map, material?.bumpMap, material?.uniforms?.mask?.value]) if (map) renderer.initTexture(map)
  })
}

export const isRunning = () => !failed && Boolean(renderer)
export const stats = () => ({ ratio: ratio(), views: views.size, running, ...renderer?.info.render, ...renderer?.info.memory })
