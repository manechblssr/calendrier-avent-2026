import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../utils/motionPreference'

type Kind = 'snow' | 'heart' | 'glitter'

interface Particle {
  kind: Kind
  x: number
  y: number
  size: number
  depth: number // 0.2 (loin) .. 1 (proche) : vitesse et parallaxe
  vy: number
  sway: number
  phase: number
  spin: number
  color: string
}

const HEART_COLORS = ['#ff85a2', '#e75480', '#ffb3c6', '#f48fb1']
const GLITTER_COLORS = ['#d4af37', '#f7e7ce', '#e0bfb8', '#fff3c4']

function spawn(w: number, h: number, randomY: boolean): Particle {
  const r = Math.random()
  const kind: Kind = r < 0.5 ? 'snow' : r < 0.72 ? 'heart' : 'glitter'
  const depth = 0.25 + Math.random() * 0.75
  return {
    kind,
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -20,
    size: (kind === 'glitter' ? 1.2 + Math.random() * 1.8 : kind === 'heart' ? 5 + Math.random() * 6 : 2 + Math.random() * 4) * (0.6 + depth * 0.6),
    depth,
    vy: (kind === 'glitter' ? 0.15 : 0.25 + Math.random() * 0.45) * (0.5 + depth),
    sway: 0.3 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.02,
    color:
      kind === 'heart'
        ? HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]
        : kind === 'glitter'
          ? GLITTER_COLORS[Math.floor(Math.random() * GLITTER_COLORS.length)]
          : '#ffffff',
  }
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(0, s * 0.3)
  ctx.bezierCurveTo(-s * 1.1, -s * 0.4, -s * 0.5, -s * 1.1, 0, -s * 0.45)
  ctx.bezierCurveTo(s * 0.5, -s * 1.1, s * 1.1, -s * 0.4, 0, s * 0.3)
  ctx.fill()
}

function drawSnow(ctx: CanvasRenderingContext2D, s: number) {
  ctx.lineWidth = Math.max(0.8, s * 0.28)
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(a) * s * 1.6, Math.sin(a) * s * 1.6)
  }
  ctx.stroke()
}

/**
 * Fond animé : flocons, cœurs et paillettes dorées, avec un léger
 * effet de parallaxe qui suit la souris ou le doigt.
 */
export function ParticlesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = prefersReducedMotion()
    let w = 0
    let h = 0
    let small = false
    let particles: Particle[] = []
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      small = w < 640
      // Marge sous l'écran : couvre la zone libérée quand la barre Safari se rétracte
      h = window.innerHeight + (small ? 140 : 0)
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Petits écrans (iPhone) : 28 particules max, sans ombres floues, pour rester à 60 fps
      const base = small ? 28 : Math.min(140, Math.max(45, (w * h) / 11000))
      const target = Math.round(base * (reduced ? 0.4 : 1))
      particles = Array.from({ length: target }, () => spawn(w, h, true))
    }

    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / w - 0.5) * 2
      pointer.ty = (e.clientY / h - 0.5) * 2
    }

    let raf = 0
    let t = 0
    const frame = () => {
      t += 1
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04
      ctx.clearRect(0, 0, w, h)

      for (const p of particles) {
        if (!reduced) {
          p.y += p.vy
          p.x += Math.sin(t * 0.01 * p.sway + p.phase) * 0.3 * p.depth
          p.phase += p.spin
          if (p.y > h + 20) Object.assign(p, spawn(w, h, false))
        }
        const px = p.x - pointer.x * 28 * p.depth
        const py = p.y - pointer.y * 18 * p.depth

        ctx.save()
        ctx.translate(px, py)
        if (p.kind === 'glitter') {
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.05 + p.phase * 4))
          ctx.globalAlpha = tw
          ctx.fillStyle = p.color
          if (!small) {
            ctx.shadowColor = p.color
            ctx.shadowBlur = 6
          }
          ctx.beginPath()
          // petite étoile à 4 branches
          const s = p.size * 1.6
          ctx.moveTo(0, -s)
          ctx.quadraticCurveTo(0, 0, s, 0)
          ctx.quadraticCurveTo(0, 0, 0, s)
          ctx.quadraticCurveTo(0, 0, -s, 0)
          ctx.quadraticCurveTo(0, 0, 0, -s)
          ctx.fill()
        } else if (p.kind === 'heart') {
          ctx.globalAlpha = 0.35 + p.depth * 0.45
          ctx.rotate(Math.sin(p.phase) * 0.4)
          ctx.fillStyle = p.color
          drawHeart(ctx, p.size)
        } else {
          ctx.globalAlpha = 0.55 + p.depth * 0.45
          ctx.rotate(p.phase)
          ctx.strokeStyle = p.color
          if (!small) {
            ctx.shadowColor = 'rgba(231, 84, 128, 0.35)'
            ctx.shadowBlur = 4
          }
          drawSnow(ctx, p.size)
        }
        ctx.restore()
      }
      if (!reduced && !document.hidden) raf = requestAnimationFrame(frame)
    }

    // Pause quand l'onglet est en arrière-plan (batterie)
    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduced) raf = requestAnimationFrame(frame)
    }

    // Sur iOS, la barre d'adresse déclenche des resize en rafale : on ne régénère que si la largeur change
    let lastWidth = 0
    const onResize = () => {
      if (window.innerWidth === lastWidth && Math.abs(window.innerHeight + (small ? 140 : 0) - h) < 160) return
      lastWidth = window.innerWidth
      resize()
    }

    lastWidth = window.innerWidth
    resize()
    frame()
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed left-0 top-0 -z-10" />
}
