import { useEffect, useRef } from 'react'
import { motion, useAnimate } from 'motion/react'
import { Heart, Lock } from 'lucide-react'
import type { CalendarDay, DayStatus } from '../types/calendar'
import { prefersReducedMotion } from '../utils/motionPreference'
import { sfx } from '../utils/sound'

export interface Origin {
  x: number
  y: number
}

interface DayCardProps {
  data: CalendarDay
  status: DayStatus
  /** Position dans la grille, pour l'entrée en cascade. */
  index: number
  onLocked: (day: number) => void
  /** Fin de l'animation d'ouverture. */
  onOpened: (day: number, origin: Origin) => void
  /** Clic sur une case déjà ouverte. */
  onView: (day: number) => void
  /** Grandes et moyennes cases : ouverture mise en scène en plein écran. */
  onDramaticOpen: (day: number, rect: DOMRect) => void
  /** La case est « soulevée » vers la scène d'ouverture : on la masque dans la grille. */
  lifted: boolean
}

const STATUS_LABEL: Record<DayStatus, string> = {
  locked: 'verrouillée',
  available: 'prête à ouvrir',
  opened: 'déjà ouverte',
}

const sizeClass = { sm: '', wide: 'cell-wide', tall: 'cell-tall', big: 'cell-big' } as const

export function Bow() {
  return (
    <svg viewBox="0 0 64 40" className="bow" aria-hidden>
      <path
        d="M32 22C24 6 6 2 4 12c-2 9 12 12 28 10zM32 22C40 6 58 2 60 12c2 9-12 12-28 10z"
        fill="currentColor"
        stroke="rgba(90,34,54,.25)"
        strokeWidth="1.2"
      />
      <path d="M30 22l-8 16 6-2 4 4zM34 22l8 16-6-2-4 4z" fill="currentColor" opacity=".9" />
      <ellipse cx="32" cy="22" rx="6" ry="5" fill="currentColor" stroke="rgba(90,34,54,.3)" strokeWidth="1.2" />
      <path d="M12 9c6 0 12 4 16 9M52 9c-6 0-12 4-16 9" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" fill="none" />
    </svg>
  )
}

const reducedMotion = prefersReducedMotion

export function DayCard({ data, status, index, onLocked, onOpened, onView, onDramaticOpen, lifted }: DayCardProps) {
  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const busy = useRef(false)

  const origin = (): Origin => {
    const r = scope.current.getBoundingClientRect()
    return { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight }
  }

  /** Retire les styles posés par les animations pour rendre la main au CSS (état « ouvert »). */
  const clearInline = () => {
    scope.current?.querySelectorAll<HTMLElement>('.card-door, .ribbon, .bow, .card-body').forEach((el) => {
      el.style.transform = ''
      el.style.opacity = ''
    })
  }

  const playOpening = async () => {
    if (busy.current) return
    busy.current = true
    try {
      if (reducedMotion()) {
        await animate('.ribbon, .bow', { opacity: 0 }, { duration: 0.2 })
      } else {
        await animate('.bow', { scale: [1, 1.35, 0], rotate: [0, -18, 50], opacity: [1, 1, 0] }, { duration: 0.6, ease: 'easeInOut' })
        await Promise.all([
          animate('.ribbon-v', { scaleY: 0, opacity: 0 }, { duration: 0.4, ease: 'easeIn' }),
          animate('.ribbon-h', { scaleX: 0, opacity: 0 }, { duration: 0.4, ease: 'easeIn' }),
        ])
        await animate('.card-door', { rotateY: -112 }, { type: 'spring', stiffness: 90, damping: 11 })
      }
      onOpened(data.day, origin())
      // Laisse React appliquer l'état « opened » avant de rendre la main au CSS
      window.setTimeout(clearInline, 80)
    } finally {
      busy.current = false
    }
  }

  // Remise à zéro (mode aperçu) : on efface tout style résiduel
  useEffect(() => {
    if (!busy.current) clearInline()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const handleClick = async () => {
    if (busy.current) return
    if (status === 'locked') {
      sfx('bonk')
      onLocked(data.day)
      busy.current = true
      await animate('.card-body', { rotate: [0, -7, 6, -5, 4, -2, 0], x: [0, -3, 3, -2, 2, 0] }, { duration: 0.55 })
      busy.current = false
      return
    }
    if (status === 'available') {
      sfx('tap')
      // Grandes et moyennes cases : ouverture spectaculaire, même si l'appareil demande moins d'animations
      if (data.size !== 'sm') return onDramaticOpen(data.day, scope.current.getBoundingClientRect())
      return playOpening()
    }
    sfx('tap')
    onView(data.day)
  }

  return (
    <motion.div
      className={sizeClass[data.size]}
      initial={{ opacity: 0, scale: 0.4, y: 40, rotate: index % 2 ? 6 : -6 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16, mass: 0.8, delay: 1.2 + index * 0.05 }}
    >
      <button
        ref={scope}
        type="button"
        onClick={handleClick}
        className="card"
        data-tone={data.tone}
        data-status={status}
        data-variant={data.variant}
        aria-label={`Case du ${data.day} décembre, ${STATUS_LABEL[status]}`}
        style={{ opacity: lifted ? 0 : 1 }}
      >
        <CardFace data={data} status={status} />
      </button>
    </motion.div>
  )
}

interface CardFaceProps {
  data: CalendarDay
  status: DayStatus | 'stage'
  /** Numéro plus grand (scène d'ouverture). */
  large?: boolean
}

/** Corps visuel d'une case (porte, ruban, nœud, numéro). Réutilisé par la scène d'ouverture. */
export function CardFace({ data, status, large = false }: CardFaceProps) {
  const big = data.size === 'big'
  const numberSize = large ? (big ? 'text-8xl' : 'text-7xl') : big ? 'text-6xl sm:text-7xl' : 'text-4xl sm:text-5xl'
  return (
    <div className="card-body">
      <div className="card-inside">
        <Heart className="h-1/3 w-1/3 max-h-12 max-w-12 fill-framboise/80 text-framboise" strokeWidth={1.4} aria-hidden />
      </div>

      <div className="card-door">
        {data.variant === 'gift-box' && (
          <>
            <span className="giftbox-lid" aria-hidden />
            <span className="giftbox-glint" style={{ left: '18%', top: '62%' }} aria-hidden />
            <span className="giftbox-glint" style={{ left: '78%', top: '30%', animationDelay: '1.1s' }} aria-hidden />
            <span className="giftbox-glint" style={{ left: '70%', top: '78%', animationDelay: '2.3s' }} aria-hidden />
          </>
        )}
        <span className="ribbon ribbon-v" />
        <span className="ribbon ribbon-h" />
        <Bow />
        <span className={`day-number absolute left-2.5 top-1.5 font-serif font-bold italic leading-none sm:left-3 sm:top-2 ${numberSize}`}>
          {data.day}
        </span>
        {status === 'locked' && (
          <span className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-champagne to-or text-encre shadow-md ring-1 ring-white/70">
            <Lock className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden />
          </span>
        )}
        {status === 'opened' && (
          <span className="absolute bottom-2 left-2.5 rounded-full bg-gradient-to-r from-champagne via-orrose to-or px-2.5 py-0.5 text-[11px] font-bold text-encre shadow ring-1 ring-white sm:left-3">
            Ouvert
          </span>
        )}
        <span className="shimmer" />
      </div>
    </div>
  )
}
