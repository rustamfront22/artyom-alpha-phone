// Общее состояние открытой карточки. Открыть её может любая секция: openPhone(phone, event).
import { shallowReadonly, shallowRef } from 'vue'

const current = shallowRef(null) // { phone, trigger, sourceImage }

export function usePhoneDialog() {
  const openPhone = (phone, event) => {
    const trigger = event.currentTarget
    // Картинка, из которой телефон «вылетает»: внутри самой кнопки или в ближайшем блоке товара
    const scope = trigger.querySelector('[data-phone-image]') ? trigger : trigger.closest('[data-phone]')
    const sourceImage = scope?.querySelector('[data-phone-image]') ?? null
    current.value = { phone, trigger, sourceImage }
  }
  const clearPhone = () => {
    current.value = null
  }
  return { current: shallowReadonly(current), openPhone, clearPhone }
}
