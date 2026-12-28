// Расстановка телефонов в карусели. Одни и те же числа используют и картинки, и 3D.
// Единица длины: высота переднего телефона. at: 0 стоит впереди, 1 следующий, -1 предыдущий.
// x вправо, y вниз, z от зрителя (минус это дальше), turn поворот вокруг вертикали в радианах.
const LENS = 4 // расстояние от камеры до переднего телефона

const narrow = [
  { at: -3, x: -2.1, y: 0, z: -2.4, turn: 0.9, alpha: 0 },
  { at: -2, x: -1.3, y: 0, z: -1.6, turn: 0.8, alpha: 0 },
  { at: -1, x: -0.56, y: 0.03, z: -0.75, turn: 0.55, alpha: 1 },
  { at: 0, x: 0, y: 0, z: 0, turn: -0.3, alpha: 1 },
  { at: 1, x: 0.56, y: 0.03, z: -0.75, turn: -0.6, alpha: 1 },
  { at: 2, x: 1.3, y: 0, z: -1.6, turn: -0.8, alpha: 0 },
  { at: 3, x: 2.1, y: 0, z: -2.4, turn: -0.9, alpha: 0 },
]
// На широком экране слева текст, поэтому телефоны стоят очередью вправо и вглубь
const wide = [
  { at: -2, x: -0.7, y: 1.9, z: 0.2, turn: 1.4, alpha: 0 },
  { at: -1, x: -0.42, y: 1.35, z: 0.1, turn: 0.9, alpha: 1 },
  { at: 0, x: 0, y: 0, z: 0, turn: -0.34, alpha: 1 },
  { at: 1, x: 0.47, y: -0.01, z: -1.1, turn: -0.62, alpha: 1 },
  { at: 2, x: 0.95, y: -0.03, z: -2.4, turn: -0.72, alpha: 1 },
  { at: 3, x: 1.55, y: -0.06, z: -4.1, turn: -0.8, alpha: 1 },
  { at: 4, x: 2.3, y: -0.1, z: -6.4, turn: -0.85, alpha: 1 },
  { at: 5, x: 3.4, y: -0.15, z: -9, turn: -0.9, alpha: 0 },
]

export const layouts = {
  narrow: { keys: narrow, lead: (count) => count / 2 },
  wide: { keys: wide, lead: () => 2 },
}

const smooth = (t) => t * t * (3 - 2 * t)

export function placeAt({ keys }, offset) {
  if (offset <= keys[0].at) return keys[0]
  const next = keys.findIndex(({ at }) => at > offset)
  if (next < 0) return keys.at(-1)
  const a = keys[next - 1]
  const b = keys[next]
  const t = (offset - a.at) / (b.at - a.at)
  const mix = (name, k = t) => a[name] + (b[name] - a[name]) * k
  return { x: mix('x'), y: mix('y'), z: mix('z'), turn: mix('turn', smooth(t)), alpha: mix('alpha') }
}

// Место телефона номер index в круге из count штук при положении карусели position
export const offsetOf = (index, position, count, lead) => {
  const raw = (index - position + lead) % count
  return (raw < 0 ? raw + count : raw) - lead
}

export const scaleAt = (z) => LENS / (LENS - z)
export { LENS }
