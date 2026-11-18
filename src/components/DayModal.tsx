import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { RotateCcw, X } from 'lucide-react'
import type { Surprise } from '../types/calendar'
import { CouponView, LoveNoteView, MediaView, PhotoMemoryView, PlaceholderView } from './surprises/SimpleSurprises'
import { MiniGameView } from './surprises/MiniGameView'
import { interactiveRegistry } from './surprises/interactiveRegistry'

export interface ModalContent {
  day: number
  title: string
  surprise: Surprise
  /** Identifiant utilisé pour mémoriser les bons utilisés. */
  key: string
}

interface DayModalProps {
  content: ModalContent | null
  onClose: () => void
  /** Rejouer l'animation d'ouverture de la case (absent pour les exemples). */
  onReplay?: () => void
  redeemed: Record<string, string>
  onRedeem: (id: string) => void
  /** Défis interactifs terminés (clé : `content.key`). */
  completed: Record<string, string>
  onComplete: (id: string) => void
}

function SurpriseBody({
  content,
  redeemed,
  onRedeem,
  completed,
  onComplete,
}: { content: ModalContent } & Pick<DayModalProps, 'redeemed' | 'onRedeem' | 'completed' | 'onComplete'>) {
  const s = content.surprise
  switch (s.type) {
    case 'love-note':
      return <LoveNoteView surprise={s} />
    case 'photo-memory':
      return <PhotoMemoryView surprise={s} />
    case 'coupon':
      return <CouponView surprise={s} redeemedAt={redeemed[content.key]} onRedeem={() => onRedeem(content.key)} />
    case 'media':
      return <MediaView surprise={s} />
    case 'mini-game':
      return <MiniGameView surprise={s} />
    case 'interactive': {
      const Component = interactiveRegistry[s.component]
      return <Component completedAt={completed[content.key]} onComplete={() => onComplete(content.key)} />
    }
    case 'placeholder':
      return <PlaceholderView day={content.day} />
  }
}

/** Carte surprise : s'affiche par-dessus le calendrier. */
export function DayModal({ content, onClose, onReplay, redeemed, onRedeem, completed, onComplete }: DayModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!content) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 50)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      window.clearTimeout(focusTimer)
    }
  }, [content, onClose])

  return (
    <AnimatePresence>
      {content && (
        <motion.div
          key="overlay"
          className="safe-overlay fixed inset-x-0 top-0 z-40 flex items-end justify-center bg-encre/35 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="day-modal-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 60, scale: 0.85, rotateX: 18, opacity: 0 }}
            animate={{ y: 0, scale: 1, rotateX: 0, opacity: 1 }}
            exit={{ y: 40, scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 210, damping: 20 }}
            className="paper relative max-h-full w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px] border border-white shadow-[0_30px_80px_-30px_rgba(90,34,54,0.7)] ring-1 ring-or/40"
            style={{ transformPerspective: 1000 }}
          >
            {/* Liseré doré */}
            <div className="pointer-events-none absolute inset-2 rounded-[22px] border border-or/35" aria-hidden />

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/80 text-encre shadow transition hover:rotate-90 hover:text-framboise"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            <header className="px-6 pb-2 pt-8 text-center sm:px-10">
              <motion.p
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 12 }}
                className="font-script text-6xl leading-none text-[#b8862b] drop-shadow-[0_2px_0_rgba(212,175,55,0.25)]"
              >
                {content.day > 0 ? content.day : '♥'}
              </motion.p>
              <h2 id="day-modal-title" className="mt-1 font-serif text-2xl font-bold text-houx">
                {content.title}
              </h2>
            </header>

            <div className="px-6 pb-6 pt-4 sm:px-10">
              <SurpriseBody content={content} redeemed={redeemed} onRedeem={onRedeem} completed={completed} onComplete={onComplete} />
            </div>

            {onReplay && (
              <footer className="flex justify-center px-6 pb-7">
                <button
                  type="button"
                  onClick={onReplay}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-or/60 bg-white/70 px-5 py-2 text-sm font-semibold text-encre-doux transition hover:bg-white"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden /> Rejouer l'ouverture
                </button>
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
