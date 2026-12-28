// Рентген: линия сканера идет по телефону, выше неё обычный корпус, ниже видно, что внутри.
// Расположение деталей условное, это схема, а не снимок конкретного аппарата.
import {
  AdditiveBlending, BoxGeometry, Color, CylinderGeometry, DoubleSide, EdgesGeometry, Group, LineBasicMaterial, LineSegments,
  Mesh, MeshBasicMaterial, Plane, PlaneGeometry, ShaderMaterial, TorusGeometry, Vector3,
} from 'three'
import { canvasTexture, contour, plate } from './kit'

const vertexShader = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  varying vec3 vNormalView;
  varying vec3 vToEye;
  void main() {
    #include <begin_vertex>
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vToEye = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }`

const fragmentShader = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  uniform vec3 color;
  uniform float body;
  uniform float edge;
  varying vec3 vNormalView;
  varying vec3 vToEye;
  void main() {
    #include <clipping_planes_fragment>
    float rim = pow(1.0 - abs(dot(normalize(vNormalView), normalize(vToEye))), 2.2);
    vec3 light = color * (body + rim * edge);
    gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)));
  }`

const glow = (color, body, edge, planes) =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { color: { value: new Color(color) }, body: { value: body }, edge: { value: edge } },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
    side: DoubleSide,
    clipping: true,
    clippingPlanes: planes,
    toneMapped: false,
  })

// Деталь: слабое свечение внутри и чёткий контур
const block = (w, h, d, x, y, z, material, edges) => {
  const geometry = new BoxGeometry(w, h, d)
  const mesh = new Mesh(geometry, material)
  const frame = new LineSegments(new EdgesGeometry(geometry), edges)
  frame.renderOrder = 13
  mesh.add(frame)
  mesh.position.set(x, y, z)
  return mesh
}

// percent: ёмкость аккумулятора или null. highlight: 'battery' | 'camera', что подсветить жёлтым
export function createXray(phone, { percent = null, highlight = 'battery', accent = '#ffd02b' } = {}) {
  const { w, h, d, lenses, lensR } = phone.userData
  const above = new Plane(new Vector3(0, 1, 0), 0) // что выше линии
  const below = new Plane(new Vector3(0, -1, 0), 0)

  const shell = glow('#9fc3e6', 0.012, 0.5, [below])
  const parts = glow('#8fb6d6', 0.05, 0.22, [below])
  const chips = glow('#b9d6ee', 0.085, 0.25, [below])
  const hot = glow(accent, 0.07, 0.3, [below])
  const line = (color, opacity) => new LineBasicMaterial({ color, transparent: true, opacity, depthTest: false, toneMapped: false, clippingPlanes: [below] })
  const outline = line('#9cc4e6', 0.75)
  const hotOutline = line(accent, 1)

  // Обычные детали обрезаем сверху от линии, а их копии светятся снизу
  const solids = []
  const twins = new Group()
  phone.traverse((object) => {
    if (!object.isMesh) return
    // материалы общие на все копии телефона, поэтому берём свои; у экрана материал и так свой
    if (object.material.isShaderMaterial) object.material.clipping = true
    else object.material = object.material.clone()
    object.material.clippingPlanes = [above]
    solids.push(object)
    if (['screen', 'cover', 'reflection', 'emblem'].includes(object.name)) return
    const twin = new Mesh(object.geometry, highlight === 'camera' && object.parent.name === 'camera' ? hot : shell)
    twin.renderOrder = 10
    twins.add(twin)
  })

  const inside = new Group()
  const box = (w, h, d, x, y, z, material) => block(w, h, d, x, y, z, material, material === hot ? hotOutline : outline)
  const left = -w / 2
  const top = h / 2
  const at = (x, y) => [left + x * w, top - y * h]
  // плата, шлейфы, динамик, мотор вибрации, катушка зарядки
  inside.add(box(w * 0.25, h * 0.42, 1.2, ...at(0.8, 0.5), 0, parts))
  ;[[0.8, 0.36, 0.17, 0.07], [0.8, 0.46, 0.17, 0.08], [0.77, 0.56, 0.11, 0.05], [0.86, 0.61, 0.07, 0.03], [0.8, 0.66, 0.16, 0.035]].forEach(([x, y, cw, ch]) => inside.add(box(cw * w, ch * h, 1.6, ...at(x, y), 0.8, chips)))
  inside.add(box(w * 0.36, h * 0.075, 3, ...at(0.27, 0.915), 0, parts), box(w * 0.36, h * 0.075, 3, ...at(0.72, 0.915), 0, parts))
  inside.add(box(w * 0.13, h * 0.03, 2, ...at(0.5, 0.955), -1, chips))
  ;[1, 0.9, 0.8].forEach((k) => {
    const coil = new Mesh(new TorusGeometry(w * 0.3 * k, 0.35, 6, 56), parts)
    coil.position.set(0, top - 0.54 * h, d / 2 - 1.6)
    inside.add(coil)
  })
  ;[[0.07, 0.42], [0.93, 0.27], [0.07, 0.87], [0.93, 0.87], [0.07, 0.03], [0.93, 0.03]].forEach(([x, y]) => {
    const screw = new Mesh(new CylinderGeometry(1, 1, 2.4, 12), chips)
    screw.rotation.x = Math.PI / 2
    screw.position.set(...at(x, y), 0)
    inside.add(screw)
  })

  // модули камер
  const camera = highlight === 'camera' ? hot : parts
  lenses.forEach(([x, y]) => {
    const barrel = new Mesh(new CylinderGeometry(lensR * 0.72, lensR * 0.72, 5.4, 28), camera)
    barrel.rotation.x = Math.PI / 2
    barrel.position.set(x, y, 1)
    inside.add(barrel, box(lensR * 1.75, lensR * 1.75, 1.4, x, y, -1.8, camera))
  })

  // аккумулятор
  const battery = { w: w * 0.5, h: h * 0.44, x: left + w * 0.38, y: top - h * 0.6 }
  inside.add(box(battery.w, battery.h, 3.4, battery.x, battery.y, 0, parts))
  let charge = null
  if (percent) {
    const cell = contour(battery.w - 2, battery.h - 2, 2.4, 2)
    const map = canvasTexture(384, (384 * battery.h) / battery.w, (context, W, H) => {
      context.fillStyle = '#fff'
      context.fillRect(0, 0, W, H)
      context.fillStyle = '#161616'
      context.textAlign = 'center'
      context.font = '800 158px Onest'
      context.letterSpacing = '-7px'
      context.fillText(`${percent}%`, W / 2, H * 0.52)
      context.letterSpacing = '0px'
      context.font = '600 37px Onest'
      context.fillText('от ёмкости', W / 2, H * 0.52 + 66)
      context.fillText('нового', W / 2, H * 0.52 + 110)
    })
    const limit = new Plane(new Vector3(0, -1, 0), 0) // уровень заряда
    const material = new MeshBasicMaterial({ map, color: new Color(highlight === 'battery' ? accent : '#cfe0ee'), transparent: true, depthTest: false, toneMapped: false, clippingPlanes: [below, limit] })
    // надпись читается и сзади, и со стороны экрана
    ;[1, -1].forEach((facing) => {
      const fill = new Mesh(plate(cell, 0, battery.w - 2, battery.h - 2, facing), material)
      fill.position.set(battery.x, battery.y, 2 * facing)
      fill.renderOrder = 20
      inside.add(fill)
    })
    charge = { limit, bottom: battery.y - battery.h / 2, height: battery.h }
  }
  inside.traverse((object) => object.isMesh && !object.renderOrder && (object.renderOrder = 12))

  // линия сканера, к краям тает
  const softEnds = (context, W, H) => {
    context.globalCompositeOperation = 'destination-in'
    const ends = context.createLinearGradient(0, 0, W, 0)
    ;[[0, 0], [0.16, 1], [0.84, 1], [1, 0]].forEach(([stop, alpha]) => ends.addColorStop(stop, `rgba(0,0,0,${alpha})`))
    context.fillStyle = ends
    context.fillRect(0, 0, W, H)
  }
  const light = (height, map) => {
    const strip = new Mesh(new PlaneGeometry(w * 1.7, height), new MeshBasicMaterial({ map, color: accent, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))
    strip.renderOrder = 30
    return strip
  }
  const beam = light(1, canvasTexture(256, 4, (context, W, H) => {
    context.fillStyle = '#fff'
    context.fillRect(0, 0, W, H)
    softEnds(context, W, H)
  }))
  const halo = light(26, canvasTexture(256, 64, (context, W, H) => {
    const fade = context.createLinearGradient(0, 0, 0, H)
    ;[[0, 0], [0.5, 0.5], [0.5, 0.12], [1, 0]].forEach(([stop, alpha]) => fade.addColorStop(stop, `rgba(255,255,255,${alpha})`))
    context.fillStyle = fade
    context.fillRect(0, 0, W, H)
    softEnds(context, W, H)
  }))
  halo.renderOrder = 29

  phone.add(twins, inside)
  const origin = new Vector3()
  return {
    beam: new Group().add(beam, halo),
    // line 0 это обычный телефон, 1 просвечен весь. fill 0..1 насколько поднялся уровень в аккумуляторе
    set(line, fill = 1) {
      phone.getWorldPosition(origin)
      const unit = phone.scale.y * phone.parent.scale.y
      const y = origin.y + (line * 1.08 - 0.54) * h * unit
      above.constant = -y
      below.constant = y
      twins.visible = inside.visible = line > 0.001
      solids.forEach((object) => (object.visible = line < 0.999))
      if (charge) charge.limit.constant = origin.y + (charge.bottom + charge.height * (percent / 100) * fill) * unit
      this.beam.visible = line > 0.001 && line < 0.999
      this.beam.position.set(origin.x, y, 60 * unit)
      this.beam.scale.setScalar(unit)
    },
  }
}
