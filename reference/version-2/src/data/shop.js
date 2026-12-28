// Контакты, адрес и ссылки магазина. Отсюда же берётся разметка LocalBusiness для поисковиков.
export const shop = {
  name: 'Alpha Phone',
  city: 'Чирчик',
  spot: 'точка B-29',
  mapCode: 'FHGR+6WH',
  geo: { lat: 41.4755625, lng: 69.5923125 },
  hours: { daily: { from: '8:00', to: '19:00' }, saturday: { from: '8:00', to: '20:00' } },
  phones: [
    { name: 'Артём', number: '+998 91 777 50 97' },
    { name: 'Кирилл', number: '+998 90 063 00 53' },
  ],
  warranty: 'Гарантия 6 месяцев',
  telegramUser: 'Tema_Tel_B29',
  telegramBot: 'AlphaPhone1_bot',
  telegramChannelUrl: 'https://t.me/Chirchiq_Phone',
  instagramUrl: 'https://www.instagram.com/artyom_alpha_phone',
  signPhotoId: 138, // живое фото «a» этого телефона снято на фоне вывески
}

export const telHref = (number) => `tel:${number.replace(/\s/g, '')}`
export const routeUrl = `https://www.google.com/maps/search/?api=1&query=${shop.geo.lat},${shop.geo.lng}`
