const groupDigits = (amount) => String(amount).replace(/\B(?=(\d{3})+$)/g, '\u00A0')

export const formatPrice = ({ amount, currency }) =>
  `${groupDigits(amount)}\u00A0${currency === 'USD' ? '$' : 'сум'}`

// Примерный курс. Нужен только для порядка карточек при сортировке, на экран не выводится.
const APPROX_UZS_PER_USD = 12000
export const sortValue = ({ amount, currency }) =>
  currency === 'USD' ? amount : amount / APPROX_UZS_PER_USD
