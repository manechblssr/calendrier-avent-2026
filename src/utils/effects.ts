import confetti from 'canvas-confetti'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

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

let audioCtx: AudioContext | null = null

/** Petit carillon cristallin généré à la volée (aucun fichier audio requis). */
export function playChime(): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audioCtx ??= new Ctx()
    const ctx = audioCtx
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
