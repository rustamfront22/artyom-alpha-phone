// Цвет телефона по имени из data/phones.js. Без имени берём жёлтый с вывески.
const name = (tone) => `--color-${tone ?? 'sun'}`
export const toneVar = (tone) => `var(${name(tone)})`
export const toneColor = (tone) => getComputedStyle(document.documentElement).getPropertyValue(name(tone)).trim()
