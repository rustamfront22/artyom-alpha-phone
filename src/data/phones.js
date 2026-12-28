// Каталог б/у телефонов. Один объект = один аппарат.
// Чтобы убрать проданный телефон, удалите его объект. Чтобы добавить новый, вставьте объект в начало списка
// и положите фото: public/img/{id}.webp и public/img/p/{id}a.jpg, {id}b.jpg, {id}c.jpg.
//
// id              номер объявления, по нему же находятся фото
// brand           марка для фильтра: iPhone, Samsung, Xiaomi или Другие
// price           сумма и валюта: USD ($) или UZS (сум). Валюта не пересчитывается
// batteryPercent  ёмкость аккумулятора; если неизвестна, поле не пишем
// bodyWidthMm     ширина корпуса, чтобы телефоны на первом экране стояли в одном масштабе
// tone            цвет фона под телефоном, имя цвета --color-* из styles/tokens.css
// hasBox          есть ли коробка и документы
// notes           дополнительные строки в карточке
// flaw            недостаток; если его нет, поле не пишем

export const catalogDate = '24 декабря 2026'

export const phones = [
  { id: 156, brand: 'Другие', model: 'Motorola Edge 60 Fusion', storageGb: 256, price: { amount: 2800000, currency: 'UZS' }, bodyWidthMm: 73, tone: 'aqua', hasBox: true, notes: ['12 ГБ оперативной памяти'] },
  { id: 155, brand: 'iPhone', model: 'iPhone 11', storageGb: 128, price: { amount: 210, currency: 'USD' }, batteryPercent: 89, bodyWidthMm: 75.7, tone: 'orchid', hasBox: false },
  { id: 154, brand: 'iPhone', model: 'iPhone 12', storageGb: 128, price: { amount: 210, currency: 'USD' }, batteryPercent: 74, bodyWidthMm: 71.5, tone: 'lilac', hasBox: false, notes: ['Не вскрывался'] },
  { id: 153, brand: 'iPhone', model: 'iPhone 11 Pro Max', storageGb: 64, price: { amount: 3500000, currency: 'UZS' }, batteryPercent: 91, bodyWidthMm: 77.8, tone: 'peach', hasBox: true, notes: ['Идеальное состояние'] },
  { id: 151, brand: 'iPhone', model: 'iPhone 16 Pro', storageGb: 256, price: { amount: 800, currency: 'USD' }, batteryPercent: 89, bodyWidthMm: 71.5, tone: 'sun', hasBox: true },
  { id: 150, brand: 'iPhone', model: 'iPhone 15 Pro', storageGb: 128, price: { amount: 620, currency: 'USD' }, batteryPercent: 79, bodyWidthMm: 70.6, tone: 'coral', hasBox: true, notes: ['Не вскрывался'] },
  { id: 149, brand: 'iPhone', model: 'iPhone 15 Pro', storageGb: 128, price: { amount: 630, currency: 'USD' }, batteryPercent: 78, bodyWidthMm: 70.6, tone: 'lime', hasBox: false, notes: ['Хорошее состояние', 'Не вскрывался'] },
  { id: 148, brand: 'iPhone', model: 'iPhone 15 Pro', storageGb: 256, price: { amount: 670, currency: 'USD' }, batteryPercent: 81, bodyWidthMm: 70.6, tone: 'sky', hasBox: false, notes: ['Идеальное состояние'] },
  { id: 147, brand: 'iPhone', model: 'iPhone 13 Pro Max', storageGb: 256, price: { amount: 450, currency: 'USD' }, batteryPercent: 74, bodyWidthMm: 78.1, tone: 'aqua', hasBox: false, flaw: 'Менялась камера' },
  { id: 146, brand: 'iPhone', model: 'iPhone 15 Pro Max', storageGb: 512, price: { amount: 750, currency: 'USD' }, batteryPercent: 81, bodyWidthMm: 76.7, tone: 'honey', hasBox: true, notes: ['Не вскрывался'], flaw: 'Царапинка на экране' },
  { id: 145, brand: 'Xiaomi', model: 'Redmi Note 15 Pro Plus 5G', storageGb: 256, price: { amount: 2800000, currency: 'UZS' }, bodyWidthMm: 78, tone: 'coral', hasBox: true, notes: ['8 ГБ оперативной памяти'] },
  { id: 144, brand: 'Другие', model: 'Infinix Note 40 Pro', storageGb: 256, price: { amount: 2500000, currency: 'UZS' }, bodyWidthMm: 74.6, tone: 'mint', hasBox: true, notes: ['12 ГБ оперативной памяти', 'Аккумулятор 5000 мАч'] },
  { id: 142, brand: 'Samsung', model: 'Galaxy A56', storageGb: 256, price: { amount: 2900000, currency: 'UZS' }, bodyWidthMm: 77.5, tone: 'pearl', hasBox: true, notes: ['Идеальное состояние', 'Не вскрывался'] },
  { id: 140, brand: 'Samsung', model: 'Galaxy S25 Ultra', storageGb: 512, price: { amount: 750, currency: 'USD' }, bodyWidthMm: 77.6, tone: 'lime', hasBox: true, notes: ['Не вскрывался'], flaw: 'Маленький скол на стекле камеры' },
  { id: 139, brand: 'iPhone', model: 'iPhone 13 Pro', storageGb: 256, price: { amount: 470, currency: 'USD' }, batteryPercent: 79, bodyWidthMm: 71.5, tone: 'sky', hasBox: true, notes: ['Не вскрывался'] },
  { id: 138, brand: 'iPhone', model: 'iPhone 13 Pro Max', storageGb: 128, price: { amount: 530, currency: 'USD' }, batteryPercent: 97, bodyWidthMm: 78.1, tone: 'honey', hasBox: true, notes: ['Не вскрывался'] },
]
