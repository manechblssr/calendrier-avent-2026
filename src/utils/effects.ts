import confetti from 'canvas-confetti'

import { prefersReducedMotion } from './motionPreference'

const heart = confetti.shapeFromPath({
  path: 'M12 21s-6.7-4.35-9.33-8.06C.6 10 1.4 5.6 5.2 4.6c2.2-.58 4.2.4 5.3 2.2.1.17.9.17 1 0 1.1-1.8 3.1-2.78 5.3-2.2 3.8 1 4.6 5.4 2.53 8.34C18.7 16.65 12 21 12 21z',
})

const COLORS = ['#FF85A2', '#E75480', '#FFD1DC', '#D4AF37', '#F7E7CE', '#B3123E', '#FFFFFF']

/** Explosion de cœurs et d'étoiles depuis un point de l'écran (coordonnées 0..1). */
export function burstHearts(origin: { x: number; y: number } = { x: 0.5, y: 0.5 }): void {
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

let audioCtx: AudioContext | null = null

const getAudio = (): AudioContext => {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  audioCtx ??= new Ctx()
  return audioCtx
}

/** Montée de suspense : un son grave qui monte et vibre de plus en plus vite. */
export function playSuspense(seconds: number): void {
  try {
    const ctx = getAudio()
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(180, t)
    osc.frequency.exponentialRampToValueAtTime(520, t + seconds)
    lfo.frequency.setValueAtTime(4, t)
    lfo.frequency.linearRampToValueAtTime(14, t + seconds)
    lfoGain.gain.value = 0.03
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.06, t + seconds * 0.8)
    gain.gain.linearRampToValueAtTime(0, t + seconds + 0.15)
    lfo.connect(lfoGain).connect(gain.gain)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    lfo.start(t)
    osc.stop(t + seconds + 0.2)
    lfo.stop(t + seconds + 0.2)
  } catch {
    /* audio indisponible */
  }
}

/** Petit carillon cristallin généré à la volée (aucun fichier audio requis). */
export function playChime(): void {
  try {
    const ctx = getAudio()
    const notes = [1318.5, 1568, 2093, 2637] // mi, sol, do, mi
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.09
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.12, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 1.2)
    })
  } catch {
    /* audio indisponible */
  }
}
