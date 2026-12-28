// Общее состояние первого экрана и главной сцены: кто впереди, какой цвет залит, где находится прокрутка.
import { lineup, lineupStart, stage } from '../data/showcase'
import { withPhones } from '../services/catalog'
import { createCarousel } from './useCarousel'
import { createFlood } from './useFlood'

let show

export function useShow() {
  if (!show) {
    const items = withPhones(lineup)
    const slides = withPhones(stage)
    const start = Math.max(0, items.findIndex(({ id }) => id === lineupStart))
    show = {
      items,
      slides,
      carousel: createCarousel(items.length, start),
      flood: createFlood(),
      stage: { time: () => 0 }, // заменит usePhoneStage, когда соберёт временную шкалу
    }
  }
  return show
}
