// Единственное место, откуда сайт берёт товары. Компоненты не импортируют src/data напрямую.
// Когда появится API, замените тело loadCatalog на fetch(...): остальной код менять не нужно.
import { phones, catalogDate } from '../data/phones'
import { newIphones, newIphonesDate } from '../data/newIphones'

let catalog = { phones: [], catalogDate: '', newIphones: [], newIphonesDate: '' }

export async function loadCatalog() {
  catalog = { phones, catalogDate, newIphones, newIphonesDate }
}

export const getPhones = () => catalog.phones
export const getCatalogDate = () => catalog.catalogDate
export const getNewIphones = () => catalog.newIphones
export const getNewIphonesDate = () => catalog.newIphonesDate
export const getPhoneById = (id) => catalog.phones.find((phone) => phone.id === id)

// Превращает список ссылок { id, ... } в список с телефонами и пропускает проданные.
export const withPhones = (refs) =>
  refs.map((ref) => ({ ...ref, phone: getPhoneById(ref.id) })).filter((ref) => ref.phone)

// Порядок марок в фильтре. Марки без телефонов в наличии не показываются.
const brandOrder = ['iPhone', 'Samsung', 'Xiaomi', 'Другие']
export const getBrands = () =>
  brandOrder.filter((name) => catalog.phones.some((phone) => phone.brand === name))
