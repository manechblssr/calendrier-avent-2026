import { useEffect, useLayoutEffect, useState } from 'react'
import { useAnimate } from 'motion/react'
import type { CalendarDay } from '../types/calendar'
import { burstHearts, playSuspense } from '../utils/effects'
import { CardFace } from './DayCard'

export type StageIntensity = 'big' | 'medium'

interface OpeningStageProps {
  data: CalendarDay
  /** Position de la case dans la grille au moment du toucher. */
  from: DOMRect
  intensity: StageIntensity
  soundOn: boolean
  /** Fin de la mise en scène : la carte surprise peut s'afficher. */
  onDone: () => void
}

/** Réglages des deux niveaux de spectacle. */
const SETTINGS = {
  big: {
    width: 0.8, // part de la largeur d'écran
    maxWidth: 340,
    lift: 1.0, // durée du vol vers le centre (s)
    shake: 1.9, // durée du suspense (s)
    shakeAmp: 7, // amplitude max du tremblement (deg)
    heartbeats: 2,
    pause: 0.45, // silence avant l'ouverture (s)
    untie: 0.9,
    door: 1.6,
    sparks: 16,
  },
  medium: {
    width: 0.78,
    maxWidth: 300,
    lift: 0.7,
    shake: 0.9,
    shakeAmp: 4,
    heartbeats: 0,
    pause: 0.15,
    untie: 0.55,
    door: 1.0,
    sparks: 8,
  },
} as const

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/** Tremblement de plus en plus fort : `n` allers-retours dont l'amplitude croît. */
function crescendo(n: number, amp: number) {
  const rotate = [0]
  const x = [0]
  for (let i = 1; i <= n; i++) {
    const a = (amp * i) / n
    rotate.push(i % 2 ? -a : a)
    x.push(i % 2 ? -a * 0.6 : a * 0.6)
  }
  rotate.push(0)
  x.push(0)
  return { rotate, x }
}

/**
 * Ouverture mise en scène en plein écran pour les grandes et moyennes cases :
 * la case s'envole au centre, tremble de plus en plus fort, marque une pause,
 * le nœud se défait lentement, la porte s'ouvre dans un éclat de lumière.
 */
export function OpeningStage({ data, from, intensity, soundOn, onDone }: OpeningStageProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const cfg = SETTINGS[intensity]

  // Taille et position finales de la case, centrée à l'écran
  const [geo] = useState(() => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    let w = Math.min(vw * cfg.width, cfg.maxWidth)
    let h = (w * from.height) / from.width
    const maxH = vh * 0.6
    if (h > maxH) {
      h = maxH
      w = (h * from.width) / from.height
    }
    return { w, h, left: (vw - w) / 2, top: (vh - h) / 2 - vh * 0.03 }
  })

  // Position de départ : exactement sur la case de la grille
  useLayoutEffect(() => {
    const card = scope.current?.querySelector<HTMLElement>('.stage-card')
    if (!card) return
    card.style.transform = `translate(${from.left - geo.left}px, ${from.top - geo.top}px) scale(${from.width / geo.w}, ${from.height / geo.h})`
  }, [from, geo, scope])

  useEffect(() => {
    // En développement (StrictMode), l'effet est joué deux fois : la première séquence est annulée
    let cancelled = false
    const step = async (p: unknown): Promise<void> => {
      await p
      if (cancelled) throw new Error('cancelled')
    }

    const run = async () => {
      const big = intensity === 'big'

      // 1. La lumière baisse, la case s'envole vers le centre
      void animate('.stage-backdrop', { opacity: [0, 1] }, { duration: big ? 0.7 : 0.45 })
      await step(animate(
        '.stage-card',
        { x: [from.left - geo.left, 0], y: [from.top - geo.top, 0], scaleX: [from.width / geo.w, 1], scaleY: [from.height / geo.h, 1], rotate: [0, big ? -3 : -2, 0] },
        { duration: cfg.lift, ease: [0.22, 1, 0.36, 1] },
      ))

      // 2. Suspense : halo qui monte, rayons, étincelles qui convergent, tremblement crescendo
      if (soundOn) playSuspense(cfg.shake + cfg.pause)
      void animate('.stage-halo', { opacity: [0, 1], scale: [0.6, 1.15] }, { duration: cfg.shake, ease: 'easeIn' })
      void animate('.stage-rays', { opacity: [0, big ? 0.9 : 0.55] }, { duration: cfg.shake })
      scope.current.querySelectorAll<HTMLElement>('.stage-spark').forEach((el, i) => {
        const sx = Number(el.dataset.x)
        const sy = Number(el.dataset.y)
        void animate(
          el,
          { x: [sx, 0], y: [sy, 0], opacity: [0, 1, 0], scale: [0.4, 1.2, 0.2] },
          { duration: cfg.shake * 0.85, delay: (i % 4) * 0.08, ease: [0.55, 0, 1, 0.45] },
        )
      })
      const shakes = big ? 22 : 10
      const { rotate, x } = crescendo(shakes, cfg.shakeAmp)
      await step(animate('.stage-card .card-body', { rotate, x }, { duration: cfg.shake, ease: 'easeIn' }))

      // Battements de cœur (grandes cases)
      for (let i = 0; i < cfg.heartbeats; i++) {
        await step(animate('.stage-card .card-body', { scale: [1, 1.07, 1, 1.04, 1] }, { duration: 0.6 }))
      }

      // 3. Silence…
      await step(wait(cfg.pause * 1000))

      // 4. Le nœud se défait lentement, les rubans glissent
      await step(animate('.stage-card .bow', { scale: [1, 1.35, 0], rotate: [0, -25, 70], opacity: [1, 1, 0] }, { duration: cfg.untie, ease: 'easeInOut' }))
      await step(Promise.all([
        animate('.stage-card .ribbon-v', { scaleY: 0, opacity: 0 }, { duration: cfg.untie * 0.7, ease: 'easeIn' }),
        animate('.stage-card .ribbon-h', { scaleX: 0, opacity: 0 }, { duration: cfg.untie * 0.7, ease: 'easeIn' }),
      ]))

      // 5. Ouverture lente de la porte dans un éclat de lumière
      void animate('.stage-rays', { scale: [1, big ? 1.8 : 1.4], opacity: [big ? 0.9 : 0.55, 1] }, { duration: cfg.door })
      void animate('.stage-glow', { opacity: [0, 1] }, { duration: cfg.door * 0.6, ease: 'easeIn' })
      await step(animate('.stage-card .card-door', { rotateY: [0, -118] }, { duration: cfg.door, ease: [0.65, 0, 0.25, 1] }))

      // 6. Éclat final et confettis
      void animate('.stage-flash', { opacity: [0, big ? 1 : 0.8, 0], scale: [0.4, big ? 3 : 2.2] }, { duration: big ? 0.9 : 0.6, ease: 'easeOut' })
      if (!data.noConfetti) {
        burstHearts({ x: 0.5, y: 0.48 })
        if (big) window.setTimeout(() => burstHearts({ x: 0.5, y: 0.4 }), 380)
      }
      await step(wait(big ? 650 : 400))

      onDone()
      await step(animate(scope.current, { opacity: 0 }, { duration: 0.4 }))
    }
    run().catch(() => {
      /* séquence annulée */
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sparks = Array.from({ length: cfg.sparks }, (_, i) => {
    const angle = (i / cfg.sparks) * Math.PI * 2
    const dist = Math.max(geo.w, geo.h) * 0.95
    return { angle, x: Math.cos(angle) * dist, y: Math.sin(angle) * dist }
  })

  return (
    <div ref={scope} className="fixed inset-0 z-50" aria-hidden>
      <div className="stage-backdrop absolute inset-0" style={{ opacity: 0 }} />

      <div
        className="pointer-events-none absolute"
        style={{ left: geo.left + geo.w / 2, top: geo.top + geo.h / 2, width: 0, height: 0 }}
      >
        <div className="stage-rays" style={{ opacity: 0 }}>
          <div className="stage-rays-spin" />
        </div>
        <div
          className="stage-halo"
          style={{ opacity: 0, width: geo.w * 1.7, height: geo.w * 1.7, marginLeft: -geo.w * 0.85, marginTop: -geo.w * 0.85 }}
        />
        {sparks.map((s, i) => (
          <span key={i} className="stage-spark" data-x={s.x} data-y={s.y} style={{ opacity: 0 }} />
        ))}
      </div>

      <div className="stage-card absolute" style={{ left: geo.left, top: geo.top, width: geo.w, height: geo.h, transformOrigin: '0 0' }}>
        <div className="card" data-tone={data.tone} data-status="stage" data-variant={data.variant}>
          <CardFace data={data} status="stage" large />
          <div className="stage-glow pointer-events-none absolute inset-0 rounded-[18px]" style={{ opacity: 0 }} />
        </div>
      </div>

      <div
        className="stage-flash pointer-events-none absolute rounded-full"
        style={{ left: geo.left + geo.w / 2 - 120, top: geo.top + geo.h / 2 - 120, width: 240, height: 240, opacity: 0 }}
      />
    </div>
  )
}
