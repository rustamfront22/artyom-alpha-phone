// Корона с вывески магазина. Единица = радиус обруча, основание стоит на y = 0.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshPhysicalMaterial, SphereGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { bevel, circle, sweep } from './kit'

const POINTS = 5
const WALL = 0.13
const BASE = 0.2 // верх обруча
const VALLEY = 0.62
const PEAK = 1.34

const heightAt = (angle) => {
  const phase = ((angle * POINTS) / (Math.PI * 2)) % 1
  const saw = Math.abs(phase - 0.5) * 2 // 1 на зубце, 0 во впадине
  return VALLEY + (PEAK - VALLEY) * saw ** 1.25
}
const radiusAt = (y) => 0.94 + 0.2 * (y / PEAK) ** 1.6 // стенка слегка расходится кверху

function wall(segments) {
  // Сечение стенки: снизу вверх снаружи, через скруглённую кромку и вниз внутри
  const section = [
    [WALL / 2, 0], [WALL / 2, 0.25], [WALL / 2, 0.5], [WALL / 2, 0.75], [WALL / 2, 0.93],
    [WALL * 0.36, 0.985], [0, 1.01], [-WALL * 0.36, 0.985],
    [-WALL / 2, 0.93], [-WALL / 2, 0.6], [-WALL / 2, 0.3], [-WALL / 2, 0],
  ]
  const position = []
  const uv = []
  const index = []
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const height = heightAt(angle)
    section.forEach(([offset, share]) => {
      const y = BASE * 0.6 + (height - BASE * 0.6) * share
      const radius = radiusAt(y) + offset
      position.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      uv.push(i / segments, share)
    })
  }
  const rows = section.length
  for (let i = 0; i < segments; i++) {
    const next = (i + 1) % segments
    for (let j = 0; j < rows - 1; j++) {
      const a = i * rows + j
      const b = next * rows + j
      index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export function createCrown() {
  const pieces = [wall(POINTS * 24)]

  const band = sweep(circle(1.1, 72), [...bevel(0, 0, 0.001, 0.001, 1), [0, BASE - 0.09], ...bevel(0, BASE - 0.09, 0.09), [0.26, BASE]], { top: false })
  band.rotateX(-Math.PI / 2)
  pieces.push(band)

  for (let i = 0; i < POINTS; i++) {
    const angle = (i / POINTS) * Math.PI * 2
    const ball = new SphereGeometry(0.155, 20, 14)
    const radius = radiusAt(PEAK)
    ball.translate(Math.cos(angle) * radius, PEAK + 0.07, Math.sin(angle) * radius)
    pieces.push(ball)
  }

  const material = new MeshPhysicalMaterial({
    color: '#ffc411',
    metalness: 0.42,
    roughness: 0.27,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.25,
  })
  material.name = 'crown'
  const crown = new Group()
  crown.name = 'crown'
  crown.add(new Mesh(mergeGeometries(pieces), material))
  crown.userData = { width: 2.3, height: PEAK + 0.23 }
  return crown
}
