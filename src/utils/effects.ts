import confetti from 'canvas-confetti'

import { prefersReducedMotion } from './motionPreference'
import { sfx, suspense } from './sound'

const heart = confetti.shapeFromPath({
  path: 'M12 21s-6.7-4.35-9.33-8.06C.6 10 1.4 5.6 5.2 4.6c2.2-.58 4.2.4 5.3 2.2.1.17.9.17 1 0 1.1-1.8 3.1-2.78 5.3-2.2 3.8 1 4.6 5.4 2.53 8.34C18.7 16.65 12 21 12 21z',
})

const COLORS = ['#FF85A2', '#E75480', '#FFD1DC', '#D4AF37', '#F7E7CE', '#B3123E', '#FFFFFF']

/** Explosion de cœurs et d'étoiles depuis un point de l'écran (coordonnées 0..1). */
export function burstHearts(origin: { x: number; y: number } = { x: 0.5, y: 0.5 }): void {
  sfx('sparkle')
  if (prefersReducedMotion()) {
    confetti({ particleCount: 30, spread: 60, origin, colors: COLORS, shapes: [heart], scalar: 1.4, ticks: 120, gravity: 1.2 })
    return
  }
  const base = { origin, colors: COLORS, zIndex: 60, disableForReducedMotion: false }
  confetti({ ...base, particleCount: 70, spread: 100, startVelocity: 42, shapes: [heart], scalar: 1.6, ticks: 260 })
  confetti({ ...base, particleCount: 50, spread: 140, startVelocity: 34, shapes: ['star'], scalar: 1.1, ticks: 220 })
  setTimeout(() => {
    confetti({ ...base, particleCount: 40, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, shapes: [heart], scalar: 1.3 })
    confetti({ ...base, particleCount: 40, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, shapes: [heart], scalar: 1.3 })
  }, 260)
}

const emojiShapes = (() => {
  try {
    return ['💋', '💖', '😘'].map((text) => confetti.shapeFromText({ text, scalar: 2.4 }))
  } catch {
    return [heart]
  }
})()

/** Pluie de bisous : emojis 💋 💖 😘 et cœurs, depuis le bas et les côtés de l'écran. */
export function burstKisses(): void {
  sfx('kiss')
  window.setTimeout(() => sfx('sparkle'), 120)
  const reduced = prefersReducedMotion()
  const base = { zIndex: 60, disableForReducedMotion: false, colors: COLORS }
  const small = window.innerWidth < 640
  const n = (count: number) => Math.round(count * (reduced ? 0.3 : small ? 0.6 : 1))
  confetti({ ...base, particleCount: n(45), spread: 110, startVelocity: 45, origin: { x: 0.5, y: 0.7 }, shapes: emojiShapes, scalar: 2.4, flat: true, ticks: 280 })
  confetti({ ...base, particleCount: n(60), spread: 140, startVelocity: 38, origin: { x: 0.5, y: 0.6 }, shapes: [heart], scalar: 1.5, ticks: 240 })
  if (reduced) return
  setTimeout(() => {
    confetti({ ...base, particleCount: n(30), angle: 60, spread: 60, origin: { x: 0, y: 0.8 }, shapes: emojiShapes, scalar: 2.2, flat: true })
    confetti({ ...base, particleCount: n(30), angle: 120, spread: 60, origin: { x: 1, y: 0.8 }, shapes: emojiShapes, scalar: 2.2, flat: true })
  }, 300)
}

/** Carillon d'ouverture de case. */
export function playChime(): void {
  sfx('chime')
}

/** Montée de suspense (grandes cases). */
export function playSuspense(seconds: number): void {
  suspense(seconds)
}
