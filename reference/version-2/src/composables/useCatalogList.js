// Фильтр по марке и сортировка. Скрытые карточки остаются в списке с классом hidden: так Flip видит, откуда и куда они едут.
import { computed, ref } from 'vue'
import { getBrands, getPhones } from '../services/catalog'
import { sortValue } from '../utils/price'

const comparators = {
  cheap: (a, b) => sortValue(a.price) - sortValue(b.price),
  expensive: (a, b) => sortValue(b.price) - sortValue(a.price),
}

export function useCatalogList() {
  const phones = getPhones()
  const brand = ref('Все')
  const sort = ref('new')

  const isShown = (phone) => brand.value === 'Все' || phone.brand === brand.value
  const sorted = computed(() => (comparators[sort.value] ? [...phones].sort(comparators[sort.value]) : phones))
  const shownCount = computed(() => phones.filter(isShown).length)

  return { brand, sort, sorted, isShown, shownCount, brands: getBrands() }
}
