// Свет. Модели освещает не лампа, а «студия»: сфера с большими мягкими панелями, которые отражаются в металле и стекле.
import { BackSide, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry } from 'three'

// [ширина, высота, x, y, z, яркость]
const setups = {
  // светлая фотостудия для цветных сцен
  day: {
    room: 0.36,
    panels: [
      [9, 7, -7, 9, 7, 5.6],
      [3, 14, 12, 1, 4, 3.4],
      [2.2, 14, -12, -2, 3, 2.6],
      [12, 3, 2, -11, 5, 0.9],
      [7, 5, -3.2, 5.2, 14, 1.5],
      [10, 7, 6, 9, -9, 4.2],
      [3, 14, -11, 0, -6, 2.6],
      [8, 6, 3, 2, -14, 1.2],
      [5, 9, 6, -5, 13, 0.1],
    ],
  },
  // тёмная студия с узкими полосами света для секции о минусах
  night: {
    room: 0.012,
    panels: [
      [1.2, 16, -9, 2, 6, 9],
      [0.7, 16, 10, 0, 3, 7],
      [10, 1.4, 0, 11, 4, 4],
      [1.6, 10, 5, 3, 12, 2.4],
      [1, 16, 8, 0, -9, 6],
      [9, 1, -2, -10, 4, 0.8],
    ],
  },
}

export function createStudios(renderer) {
  const generator = new PMREMGenerator(renderer)
  const build = ({ room, panels }) => {
    const scene = new Scene()
    scene.add(new Mesh(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({ color: new Color(room, room, room * 1.04), side: BackSide })))
    panels.forEach(([w, h, x, y, z, light]) => {
      const panel = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(light, light, light), side: DoubleSide }))
      panel.position.set(x, y, z)
      panel.lookAt(0, 0, 0)
      scene.add(panel)
    })
    const { texture } = generator.fromScene(scene, 0.018)
    scene.traverse((object) => {
      object.geometry?.dispose()
      object.material?.dispose()
    })
    return texture
  }
  const studios = { day: build(setups.day), night: build(setups.night) }
  generator.dispose()
  return studios
}
