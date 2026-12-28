// Экран телефона. Он сам рассказывает о себе: крупно ёмкость аккумулятора, и обои залиты ровно до этого процента.
// Если процент неизвестен, показываем память и заливаем экран целиком.
import { Color, ShaderMaterial } from 'three'
import { canvasTexture, contour, traceOutline } from './kit'

const CROWN = 'M2 16 0 4l7 5 6-9 6 9 7-5-2 12zM2.4 17.6h21.2V20H2.4z' // тот же знак, что в шапке сайта
const FONT = 'Onest, system-ui, sans-serif'

// Маска: красный канал это текст, зелёный это вырез под камеру
const drawMask = ({ w, h, front }, { number, unit, label, name, details }) =>
  canvasTexture(
    512,
    (512 * h) / w,
    (context, W, H) => {
      const mm = W / w
      context.fillStyle = '#000'
      context.fillRect(0, 0, W, H)
      context.globalCompositeOperation = 'lighter'
      context.fillStyle = '#f00'
      context.textAlign = 'center'
      context.textBaseline = 'alphabetic'
      const fit = (text, size, weight, limit) => {
        context.font = `${weight} ${size}px ${FONT}`
        const width = context.measureText(text).width
        if (width > limit) context.font = `${weight} ${(size * limit) / width}px ${FONT}`
      }
      const middle = H * 0.5

      context.save()
      context.translate(W / 2 - 26, H * 0.155)
      context.scale(2, 2)
      context.fill(new Path2D(CROWN))
      context.restore()

      context.letterSpacing = `${-W * 0.022}px`
      const size = unit ? W * 0.5 : W * 0.46
      fit(number, size, 800, W * 0.86)
      if (unit) {
        const numberWidth = context.measureText(number).width
        context.save()
        context.font = `800 ${size * 0.5}px ${FONT}`
        const unitWidth = context.measureText(unit).width
        context.textAlign = 'left'
        const left = (W - numberWidth - unitWidth) / 2
        context.fillText(unit, left + numberWidth, middle + size * 0.33)
        context.font = `800 ${size}px ${FONT}`
        context.fillText(number, left, middle + size * 0.33)
        context.restore()
      } else {
        context.fillText(number, W / 2, middle + size * 0.33)
      }
      context.letterSpacing = '0px'
      fit(label, W * 0.072, 500, W * 0.84)
      context.fillText(label, W / 2, middle + size * 0.33 + W * 0.125)

      fit(name, W * 0.088, 700, W * 0.84)
      context.fillText(name, W / 2, H * 0.875)
      fit(details, W * 0.066, 500, W * 0.84)
      context.fillText(details, W / 2, H * 0.875 + W * 0.095)

      // вырез под камеру
      context.fillStyle = '#0f0'
      const cut = front.cutout
      const pill = (width, height, y) => {
        const outline = contour(width * mm, height * mm, (height * mm) / 2, 2)
        traceOutline(context, outline, (x) => x + W / 2, (dy) => y * mm + (height * mm) / 2 - dy)
        context.fill()
      }
      if (cut.type === 'island') pill(cut.w, cut.h, cut.y - 1.2)
      if (cut.type === 'hole') pill(cut.r * 2, cut.r * 2, cut.y - cut.r - 1)
      if (cut.type === 'notch') {
        const half = (cut.w * mm) / 2
        const depth = cut.h * mm
        const r = 2.6 * mm
        context.beginPath()
        context.moveTo(W / 2 - half - r, -2)
        context.quadraticCurveTo(W / 2 - half, -2, W / 2 - half, r * 0.7)
        context.lineTo(W / 2 - half, depth - r)
        context.quadraticCurveTo(W / 2 - half, depth, W / 2 - half + r, depth)
        context.lineTo(W / 2 + half - r, depth)
        context.quadraticCurveTo(W / 2 + half, depth, W / 2 + half, depth - r)
        context.lineTo(W / 2 + half, r * 0.7)
        context.quadraticCurveTo(W / 2 + half, -2, W / 2 + half + r, -2)
        context.fill()
      }
    },
    { color: false },
  )

const vertexShader = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }`

const fragmentShader = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  uniform sampler2D mask;
  uniform vec3 base;
  uniform vec3 fill;
  uniform vec3 light;
  uniform vec3 dark;
  uniform float level;
  uniform float power;
  uniform float time;
  varying vec2 vUv;
  void main() {
    #include <clipping_planes_fragment>
    vec4 shape = texture2D(mask, vUv);
    float wave = sin(vUv.x * 7.0 + time * 2.1) * 0.0075 + sin(vUv.x * 12.0 - time * 1.5) * 0.004;
    float surface = level + wave * smoothstep(0.0, 0.08, level) * smoothstep(1.02, 0.94, level);
    float soft = fwidth(vUv.y) * 0.8;
    float inside = 1.0 - smoothstep(surface - soft, surface + soft, vUv.y);
    vec3 color = mix(base, fill, inside);
    color = mix(color, mix(light, dark, inside), shape.r);
    color = mix(color * power, vec3(0.0), shape.g);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }`

// facts описывает, что показать: { number, unit, label, name, details, level, tone }
export function createScreen(phone, facts) {
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    toneMapped: false,
    uniforms: {
      mask: { value: drawMask({ w: phone.userData.screenW, h: phone.userData.screenH, front: phone.userData.front }, facts) },
      base: { value: new Color('#101012') },
      fill: { value: new Color(facts.tone) },
      light: { value: new Color('#ffffff') },
      dark: { value: new Color('#161616') },
      level: { value: 0 },
      power: { value: 1 },
      time: { value: 0 },
    },
  })
  phone.getObjectByName('screen').material = material
  return {
    level: facts.level,
    set({ level, power, time }) {
      if (level !== undefined) material.uniforms.level.value = level
      if (power !== undefined) material.uniforms.power.value = power
      if (time !== undefined) material.uniforms.time.value = time
    },
    dispose() {
      material.uniforms.mask.value.dispose()
      material.dispose()
    },
  }
}
