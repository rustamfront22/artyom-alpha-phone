import { formatPrice } from './price'
import { shop } from '../data/shop'

export const storageText = (phone) => `${phone.storageGb}\u00A0ГБ`

export const shortSpecs = (phone) =>
  phone.batteryPercent ? `${storageText(phone)}, АКБ\u00A0${phone.batteryPercent}%` : storageText(phone)

export const boxText = (phone) =>
  phone.hasBox ? 'Коробка и документы в комплекте' : 'Без коробки и документов'

export const nameWithPrice = (phone) => `${phone.model}, ${formatPrice(phone.price)}`

export const stageText = (phone) => {
  const battery = phone.batteryPercent ? `, аккумулятор ${phone.batteryPercent}%` : ''
  const box = phone.hasBox ? 'С коробкой и документами' : 'Без коробки и документов'
  return `${storageText(phone)}${battery}. ${box}, ${shop.warranty.toLowerCase().replace('6 ', '6\u00A0')}.`
}
