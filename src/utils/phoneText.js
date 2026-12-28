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

// Что телефон пишет на своём экране в 3D. Процент аккумулятора, а если он неизвестен, то память.
export const screenFacts = (phone, color) => {
  const memory = phone.notes?.find((note) => note.includes('оперативной'))
  return phone.batteryPercent
    ? { number: String(phone.batteryPercent), unit: '%', label: 'ёмкость аккумулятора', name: phone.model, details: storageText(phone), level: phone.batteryPercent / 100, tone: color }
    : { number: String(phone.storageGb), unit: '', label: 'гигабайт памяти', name: phone.model, details: memory ?? '', level: 1, tone: color }
}

// Подпись под рентгеном: внутренности нарисованы условно, а процент и замена камеры из объявления
export const xrayNote = (phone) => {
  if (phone.flaw?.includes('камера')) return 'Это схема, а не снимок. Жёлтым отмечена камера: её меняли.'
  if (phone.batteryPercent) return `Это схема, а не снимок. Ёмкость аккумулятора ${phone.batteryPercent}% настоящая, из объявления.`
  return 'Это схема, а не снимок: расположение деталей условное.'
}
