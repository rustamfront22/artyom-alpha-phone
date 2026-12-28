export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const lerp = (a, b, t) => a + (b - a) * t
export const smoothstep = (from, to, value) => {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}
// Доля пути к цели за время dt, одинаковая при любой частоте кадров
export const damp = (speed, dt) => 1 - Math.exp(-speed * dt)

// Пружина: value тянется к target и немного проскакивает
export function createSpring(value = 0, { stiffness = 120, damping = 14 } = {}) {
  return {
    value,
    velocity: 0,
    target: value,
    step(dt) {
      // мелкие шаги, чтобы пружина не разлетелась на медленном устройстве
      for (let left = dt; left > 0; left -= 0.012) {
        const h = Math.min(left, 0.012)
        this.velocity += ((this.target - this.value) * stiffness - this.velocity * damping) * h
        this.value += this.velocity * h
      }
      return this.value
    },
    get resting() {
      return Math.abs(this.target - this.value) < 0.0008 && Math.abs(this.velocity) < 0.004
    },
  }
}
