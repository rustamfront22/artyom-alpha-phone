// Ритм главной сцены. Единица времени условная, SVH_PER_BEAT переводит её в высоту прокрутки.
// Для каждого телефона: спинка → поворот экраном → пауза с процентом аккумулятора → смена на следующий.
export const beats = { back: 0.35, turn: 0.55, front: 0.55, change: 0.9 }
export const SHOW = beats.back + beats.turn + beats.front
export const STEP = SHOW + beats.change
const SVH_PER_BEAT = 44

export const stageHeight = (count) => `${100 + Math.round((count * SHOW + (count - 1) * beats.change) * SVH_PER_BEAT)}svh`

// Какой телефон сейчас в кадре и что с ним происходит
export const stageMoment = (time, count) => {
  const index = Math.min(count - 1, Math.max(0, Math.floor(time / STEP)))
  const local = time - index * STEP
  const change = index < count - 1 ? Math.min(1, Math.max(0, (local - SHOW) / beats.change)) : 0
  return { index, local, change }
}
