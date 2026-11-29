import { useState } from 'react'
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { prefersReducedMotion } from '../../utils/motionPreference'
import { sfx } from '../../utils/sound'

interface EnvelopeLetterProps {
  paragraphs: string[]
  greeting?: string
  signature?: string
}

/**
 * Lettre mise en scène : enveloppe scellée → le sceau se brise → le rabat
 * s'ouvre → la lettre sort et se déplie → le texte apparaît paragraphe par paragraphe.
 */
export function EnvelopeLetter({ paragraphs, greeting, signature }: EnvelopeLetterProps) {
  const [phase, setPhase] = useState<'closed' | 'opening' | 'open'>('closed')
  const [scope, animate] = useAnimate<HTMLDivElement>()

  const open = async () => {
    if (phase !== 'closed') return
    setPhase('opening')
    if (!prefersReducedMotion()) {
      // Le sceau saute et se brise
      sfx('stamp')
      await animate('.env-seal', { scale: [1, 1.25, 0], rotate: [0, -10, 35], opacity: [1, 1, 0] }, { duration: 0.55, ease: 'easeInOut' })
      // Le rabat s'ouvre vers le haut
      sfx('whoosh')
      await animate('.env-flap', { rotateX: [0, 180] }, { duration: 0.7, ease: [0.5, 0, 0.3, 1] })
      const flap = scope.current?.querySelector<HTMLElement>('.env-flap')
      if (flap) flap.style.zIndex = '1' // passe derrière la lettre
      // La lettre glisse hors de l'enveloppe
      sfx('tear')
      await animate('.env-letter', { y: [0, -150] }, { duration: 0.85, ease: [0.3, 0.8, 0.3, 1] })
      // L'enveloppe s'éloigne
      await animate('.env-body', { y: [0, 90], opacity: [1, 0], scale: [1, 0.9] }, { duration: 0.5, ease: 'easeIn' })
    }
    setPhase('open')
  }

  return (
    <div className="mx-auto max-w-md">
      <AnimatePresence mode="wait">
        {phase !== 'open' ? (
          <motion.div key="envelope" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="pb-4 pt-24 text-center">
            <div ref={scope} className="env-scene relative mx-auto h-[190px] w-[290px] max-w-full">
              <motion.div
                className="env-body absolute inset-0"
                animate={phase === 'closed' ? { y: [0, -6, 0], rotate: [0, -1, 1, 0] } : undefined}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Dos de l'enveloppe */}
                <div className="env-back absolute inset-0 rounded-xl" />
                {/* La lettre, cachée dans l'enveloppe */}
                <div className="env-letter absolute left-[14px] right-[14px] top-[14px] h-[160px] rounded-md">
                  <div className="env-letter-lines absolute inset-3" />
                </div>
                {/* Face avant (deux côtés + bas) */}
                <div className="env-front absolute inset-0 rounded-xl" />
                {/* Rabat */}
                <div className="env-flap absolute left-0 right-0 top-0 h-[110px]" />
                {/* Sceau de cire */}
                <button
                  type="button"
                  onClick={open}
                  disabled={phase !== 'closed'}
                  aria-label="Briser le sceau et ouvrir la lettre"
                  className="env-seal absolute left-1/2 top-[86px] z-30 -ml-[30px] grid h-[60px] w-[60px] place-items-center rounded-full"
                >
                  <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
                    <path
                      d="M12 21s-6.7-4.35-9.33-8.06C.6 10 1.4 5.6 5.2 4.6c2.2-.58 4.2.4 5.3 2.2.1.17.9.17 1 0 1.1-1.8 3.1-2.78 5.3-2.2 3.8 1 4.6 5.4 2.53 8.34C18.7 16.65 12 21 12 21z"
                      fill="rgba(255,235,240,.85)"
                    />
                  </svg>
                </button>
              </motion.div>
            </div>

            <AnimatePresence>
              {phase === 'closed' && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="mt-8 font-serif text-base italic text-encre-doux"
                >
                  Touche le sceau pour ouvrir la lettre
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.article
            key="letter"
            className="letter-paper relative mx-auto rounded-md px-5 pb-7 pt-8"
            initial={prefersReducedMotion() ? { opacity: 0 } : { scaleY: 0.34, opacity: 0.6, y: -40 }}
            animate={{ scaleY: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
            style={{ transformOrigin: '50% 0%' }}
          >
            {/* Plis qui s'effacent après le dépliage */}
            <motion.div
              className="letter-folds pointer-events-none absolute inset-0"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0.25 }}
              transition={{ delay: 0.6, duration: 1.2 }}
              aria-hidden
            />
            {greeting && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mb-3 font-script text-3xl text-framboise"
              >
                {greeting}
              </motion.p>
            )}
            {paragraphs.map((p, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.8 + i * 0.55, duration: 0.6 }}
                className="relative mb-4 font-serif text-[1.05rem] leading-[1.8] text-encre"
              >
                {p}
              </motion.p>
            ))}
            {signature && (
              <motion.p
                className="letter-signature relative mt-6 text-right font-script text-4xl text-houx"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ delay: 0.9 + paragraphs.length * 0.55, duration: 1.2, ease: 'easeInOut' }}
              >
                {signature}
              </motion.p>
            )}
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  )
}
