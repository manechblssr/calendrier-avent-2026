import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { burstHearts } from '../../utils/effects'
import { notify } from '../../utils/notify'
import { sfx } from '../../utils/sound'
import type { InteractiveSurpriseProps } from './interactiveRegistry'

/** Le message de Manech (paragraphes). */
const MESSAGE = [
  'Coucou mon cœur,',
  "Normalement, dans cette case, il devait y avoir un tableau. Mais bon, il n'avait pas sa place dans ce merveilleux calendrier, et il ne te mérite pas. Ma mère et ma sœur le trouvaient super, sauf que moi, je ne le trouve vraiment pas réussi. Et je ne veux pas que tu sois déçue comme celui de la case 5, surtout que je n'ai pas envie que ça fasse comme si j'avais bâclé le travail.",
  "Donc bref, dans cette case, tu trouveras un pass valable pendant 10 018 ans, que tu peux utiliser une fois, quand tu veux, et je pourrai faire tout ce qui est humainement et extraterrestrement possible. Tu me dis, et je ferai tout ce qui est en mon pouvoir d'extraterrestre pour exaucer ta demande.",
  "Désolé, ma sucrette, je n'ai pas pu trouver mieux, et je ne voulais pas faire quelque chose de déjà fait.",
  "Je t'aime.",
]

/**
 * Case 12 : un message, puis un pass « valable 10 018 ans ».
 * « Récupérer le pass » → « Pass récupéré », mémorisé, et notification Telegram.
 */
export function Day12Pass({ completedAt, onComplete }: InteractiveSurpriseProps) {
  const [claimedAt, setClaimedAt] = useState<string | undefined>(completedAt)
  const [justClaimed, setJustClaimed] = useState(false)

  const claim = () => {
    if (claimedAt) return
    setClaimedAt(new Date().toISOString())
    setJustClaimed(true)
    onComplete()
    notify('case12-pass')
    sfx('fanfare')
    window.setTimeout(() => burstHearts({ x: 0.5, y: 0.6 }), 150)
  }

  return (
    <div className="mx-auto max-w-md">
      {/* Le message */}
      <article className="font-serif text-[1.05rem] leading-[1.8] text-encre">
        {MESSAGE.map((p, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.25 }}
            className={i === 0 ? 'mb-3 font-script text-3xl text-framboise' : 'mb-4'}
          >
            {p}
          </motion.p>
        ))}
        <p className="text-right font-script text-3xl text-houx">Ton mimi</p>
      </article>

      {/* Le pass */}
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -4, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, rotate: -1.5, scale: 1 }}
        transition={{ delay: 1.4, type: 'spring', stiffness: 160, damping: 14 }}
        className="pass-card relative mx-auto mt-6 overflow-hidden rounded-2xl px-5 pb-5 pt-4 text-center"
      >
        <span className="pass-shine" aria-hidden />
        <p className="text-[11px] font-bold tracking-wide text-or">PASS EXTRATERRESTRE 👽</p>
        <p className="mt-1 font-serif text-4xl font-bold leading-none text-houx">10 018 ans</p>
        <p className="mt-1 text-sm font-semibold text-encre-doux">de validité</p>
        <ul className="mx-auto mt-3 max-w-[16rem] space-y-1 text-left text-sm text-encre">
          <li>✦ Utilisable une fois, quand tu veux</li>
          <li>✦ Pour tout ce qui est humainement et extraterrestrement possible</li>
        </ul>
        <p className="mt-3 font-script text-2xl text-framboise">Ton mimi</p>

        <AnimatePresence>
          {claimedAt && (
            <motion.span
              initial={justClaimed ? { scale: 2.6, opacity: 0, rotate: -30 } : false}
              animate={{ scale: 1, opacity: 0.92, rotate: -12 }}
              transition={{ type: 'spring', stiffness: 420, damping: 15 }}
              className="pass-stamp absolute right-3 top-3"
            >
              RÉCUPÉRÉ ♥
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Le bouton */}
      <div className="mt-6 text-center">
        {claimedAt ? (
          <motion.p
            initial={justClaimed ? { opacity: 0, scale: 0.8 } : false}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 font-serif text-xl font-bold italic text-sapin"
            role="status"
          >
            <Check className="h-5 w-5" aria-hidden /> Pass récupéré
          </motion.p>
        ) : (
          <motion.button
            type="button"
            onClick={claim}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.7 }}
            className="relative min-h-14 overflow-hidden rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-8 py-3 font-bold text-white shadow-[0_10px_24px_-8px_rgba(231,84,128,0.8)] ring-2 ring-or/70"
          >
            <span className="relative z-10">Récupérer le pass</span>
            <span className="kiss-shine" aria-hidden />
          </motion.button>
        )}
      </div>
    </div>
  )
}
