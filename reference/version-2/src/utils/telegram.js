import { shop } from '../data/shop'
import { formatPrice } from './price'

const chat = `https://t.me/${shop.telegramUser}`
const withText = (text) => `${chat}?text=${encodeURIComponent(text.replace(/\u00A0/g, ' '))}`

export const chatUrl = chat
export const newIphoneChatUrl = withText('Здравствуйте! Интересует новый iPhone.')
export const phoneChatUrl = (phone) =>
  withText(
    `Здравствуйте! Интересует ${phone.model} ${phone.storageGb} ГБ за ${formatPrice(phone.price)} (ID ${phone.id}). Ещё в наличии?`,
  )
export const phoneBotUrl = (phone) => `https://t.me/${shop.telegramBot}?startapp=product_${phone.id}`
