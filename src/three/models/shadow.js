// Мягкая тень на «стене» за телефоном. Ширина меняется вместе с поворотом.
import { CustomBlending, Mesh, MeshBasicMaterial, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, SrcAlphaFactor } from 'three'
import { canvasTexture } from './kit'

let texture
export function createShadow() {
  texture ??= canvasTexture(128, 256, (context, w, h) => {
    context.filter = 'blur(13px)'
    context.fillStyle = '#000'
    context.beginPath()
    context.roundRect(w * 0.25, h * 0.14, w * 0.5, h * 0.72, 14)
    context.fill()
  })
  // transparent: false и ранний renderOrder: тень рисуется до всех телефонов и не ложится на соседей
  const material = new MeshBasicMaterial({
    map: texture,
    transparent: false,
    blending: CustomBlending,
    blendSrc: SrcAlphaFactor,
    blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneMinusSrcAlphaFactor,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    opacity: 0.3,
  })
  const shadow = new Mesh(new PlaneGeometry(1, 1), material)
  shadow.renderOrder = -5
  // width, height, depth телефона в единицах сцены
  shadow.fit = ({ width, height, depth, turn }) => {
    const seen = Math.abs(Math.cos(turn)) * width + Math.abs(Math.sin(turn)) * depth
    shadow.scale.set(seen * 2, height * 1.39, 1)
  }
  return shadow
}
