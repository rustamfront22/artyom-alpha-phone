// Какие телефоны показываем вне каталога. Если телефон продан и удалён из phones.js,
// он сам пропадёт и отсюда, но лучше поставить на его место другой id.

// Первый экран, слева направо. from: с какой ширины экрана виден телефон.
export const lineup = [
  { id: 153, from: 'desktop' },
  { id: 155, from: 'tablet' },
  { id: 139, from: 'mobile' },
  { id: 144, from: 'mobile' },
  { id: 151, from: 'mobile' },
  { id: 156, from: 'mobile' },
  { id: 154, from: 'mobile' },
  { id: 138, from: 'tablet' },
  { id: 145, from: 'desktop' },
]
export const lineupStart = 151

// Главная сцена. color: имя цвета --color-* из styles/tokens.css.
export const stage = [
  { id: 151, color: 'sun' },
  { id: 156, color: 'aqua' },
  { id: 154, color: 'lilac' },
  { id: 144, color: 'mint' },
]

// Секция «О минусах говорим до покупки».
export const honestExamples = [140, 146, 147]
