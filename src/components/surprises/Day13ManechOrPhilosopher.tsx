import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, RotateCcw, X } from 'lucide-react'
import { burstHearts, burstKisses } from '../../utils/effects'
import { notify } from '../../utils/notify'
import type { InteractiveSurpriseProps } from './interactiveRegistry'
import { sfx } from '../../utils/sound'

type Author = 'manech' | 'philosophe'

interface Quote {
  text: string
  author: Author
  /** Attribution affichée après la réponse. */
  source: string
}

/** Les 5 citations : 3 de Manech, 2 de philosophes (authentiques, peu connues). */
const QUOTES: Quote[] = [
  { text: "Tout le monde a accès au tout, reste à s'y intéresser.", author: 'manech', source: 'Manech' },
  { text: "La vie reste machinale jusqu'à trouver quoi en faire.", author: 'manech', source: 'Manech' },
  { text: 'Être heureux dans sa tristesse revient à se tuer une deuxième fois.', author: 'manech', source: 'Manech' },
  { text: "Pendant qu'on la remet à plus tard, la vie passe.", author: 'philosophe', source: 'Sénèque, Lettres à Lucilius' },
  { text: "L'harmonie invisible est plus forte que l'harmonie visible.", author: 'philosophe', source: 'Héraclite, fragment 54' },
]

const shuffle = <T,>(items: T[]): T[] => {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

interface Answer {
  quote: Quote
  correct: boolean
}

/**
 * Case 13 : « Manech ou philosophe ? »
 * 5 citations une par une ; chaque erreur = un bisou dû. Récapitulatif à la fin.
 */
export function Day13ManechOrPhilosopher({ onComplete }: InteractiveSurpriseProps) {
  const [round, setRound] = useState(0) // change à chaque partie pour remélanger
  const order = useMemo(() => shuffle(QUOTES), [round])
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [picked, setPicked] = useState<Author | null>(null)

  const done = step >= order.length
  const quote = order[step]
  const kisses = answers.filter((a) => !a.correct).length

  const answer = (choice: Author) => {
    if (picked || !quote) return
    const correct = choice === quote.author
    setPicked(choice)
    setAnswers((prev) => [...prev, { quote, correct }])
    if (correct) burstHearts({ x: 0.5, y: 0.45 })
    sfx(correct ? 'ding' : 'kiss')
  }

  const next = () => {
    setPicked(null)
    const nextStep = step + 1
    setStep(nextStep)
    if (nextStep >= order.length) {
      const missed = answers.filter((a) => !a.correct).length
      notify('case13-bisous', { kisses: missed, correct: answers.length - missed })
      onComplete()
      window.setTimeout(() => burstKisses(), 250)
    }
  }

  const replay = () => {
    setRound((r) => r + 1)
    setStep(0)
    setAnswers([])
    setPicked(null)
  }

  const lastCorrect = answers.length > 0 ? answers[answers.length - 1].correct : null

  return (
    <div className="philo-stage relative mx-auto max-w-md overflow-hidden rounded-3xl px-4 pb-24 pt-[8.6rem] text-center">
      <Stickers mood={picked ? (lastCorrect ? 'happy' : 'kiss') : 'idle'} />

      {/* Compteur de bisous */}
      <motion.div
        key={kisses}
        initial={{ scale: kisses > 0 ? 1.5 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 12 }}
        className="absolute left-3 top-4 z-20 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-houx shadow ring-1 ring-or/40"
        aria-live="polite"
      >
        <span aria-hidden>💋</span> {kisses} {kisses > 1 ? 'bisous dus' : 'bisou dû'}
      </motion.div>

      <AnimatePresence mode="wait">
        {done ? (
          <Recap key="recap" answers={answers} kisses={kisses} onReplay={replay} />
        ) : (
          <motion.div key={`q-${round}-${step}`} className="relative z-10">
            {/* Progression */}
            <div className="mb-3 flex justify-center gap-1.5" aria-label={`Citation ${step + 1} sur ${order.length}`}>
              {order.map((_, i) => (
                <span
                  key={i}
                  className={`h-2 rounded-full transition-all ${
                    i < step ? 'w-2 bg-or' : i === step ? 'w-6 bg-framboise' : 'w-2 bg-encre/15'
                  }`}
                />
              ))}
            </div>

            {/* Carte citation qui pivote à l'entrée */}
            <motion.figure
              initial={{ rotateY: -90, opacity: 0, scale: 0.9 }}
              animate={{ rotateY: 0, opacity: 1, scale: 1 }}
              exit={{ rotateY: 90, opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 170, damping: 18 }}
              style={{ transformPerspective: 900 }}
              className="philo-card relative mx-auto rounded-2xl px-5 pb-5 pt-7"
            >
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-serif text-6xl leading-none text-or" aria-hidden>
                “
              </span>
              <blockquote className="font-serif text-[1.25rem] font-bold italic leading-snug text-encre">{quote.text}</blockquote>

              <AnimatePresence>
                {picked && (
                  <motion.figcaption
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="mt-3 text-sm font-semibold text-encre-doux"
                  >
                    — {quote.source}
                  </motion.figcaption>
                )}
              </AnimatePresence>

              {/* Tampon de réponse */}
              <AnimatePresence>
                {picked && (
                  <motion.div
                    initial={{ scale: 2.6, opacity: 0, rotate: -30 }}
                    animate={{ scale: 1, opacity: 1, rotate: lastCorrect ? -8 : 10 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 14 }}
                    className={`absolute -right-2 -top-4 rounded-xl px-3 py-1 text-sm font-bold shadow-lg ${
                      lastCorrect ? 'bg-sapin text-white' : 'bg-framboise text-white'
                    }`}
                  >
                    {lastCorrect ? 'Bien vu !' : 'Raté ! 💋'}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.figure>

            {/* Réponse */}
            <AnimatePresence mode="wait">
              {!picked ? (
                <motion.div
                  key="choices"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ delay: 0.25 }}
                  className="mt-6"
                >
                  <p className="mb-3 font-serif text-lg italic text-encre-doux">Qui a dit ça ?</p>
                  <div className="grid grid-cols-2 gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => answer('manech')}
                      className="min-h-14 rounded-2xl bg-gradient-to-br from-bonbon to-framboise px-3 py-3 font-bold text-white shadow-[0_8px_18px_-8px_rgba(231,84,128,0.9)]"
                    >
                      <span className="block text-2xl" aria-hidden>
                        🙋‍♂️
                      </span>
                      Manech
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => answer('philosophe')}
                      className="min-h-14 rounded-2xl bg-gradient-to-br from-champagne to-[#d9b45a] px-3 py-3 font-bold text-encre shadow-[0_8px_18px_-8px_rgba(150,110,30,0.9)]"
                    >
                      <span className="block text-2xl" aria-hidden>
                        🏛️
                      </span>
                      Un philosophe
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="feedback" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
                  {lastCorrect ? (
                    <p className="font-serif text-lg italic text-sapin">Tu me connais trop bien.</p>
                  ) : (
                    <div className="relative">
                      <motion.span
                        initial={{ scale: 0, rotate: -40 }}
                        animate={{ scale: [0, 1.6, 1], rotate: [-40, 10, -6] }}
                        transition={{ duration: 0.6 }}
                        className="mb-1 block text-4xl"
                        aria-hidden
                      >
                        💋
                      </motion.span>
                      <p className="font-serif text-xl font-bold italic text-framboise">Tu me dois un bisou !</p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={next}
                    className="mt-4 min-h-12 rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-6 py-2.5 font-bold text-white shadow-md ring-2 ring-or/60"
                  >
                    {step + 1 < order.length ? 'Citation suivante' : 'Voir mes bisous à rendre'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── Récapitulatif ───────────────────────────────────────── */

function Recap({ answers, kisses, onReplay }: { answers: Answer[]; kisses: number; onReplay: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 16 }}
      className="relative z-10"
    >
      <h3 className="font-script text-5xl leading-tight text-framboise">Récapitulatif</h3>

      <div className="philo-card mx-auto mt-3 rounded-2xl px-4 py-5">
        <p className="text-sm font-semibold text-encre-doux">Bisous que tu me dois</p>
        <motion.p
          initial={{ scale: 0.3 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 10 }}
          className="font-serif text-6xl font-bold text-houx"
        >
          {kisses}
        </motion.p>
        <div className="mt-1 flex min-h-8 flex-wrap justify-center gap-1 text-2xl" aria-hidden>
          {Array.from({ length: kisses }, (_, i) => (
            <motion.span key={i} initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.15, type: 'spring' }}>
              💋
            </motion.span>
          ))}
        </div>
        <p className="mt-2 font-serif italic text-encre">
          {kisses === 0
            ? 'Sans faute ! Tu me connais par cœur… je prends quand même un bisou.'
            : kisses === answers.length
              ? 'Zéro bonne réponse… Je pense que tu l’as fait exprès. À rembourser tout de suite !'
              : kisses > 1
                ? 'À me rendre dès que possible, tous sans exception.'
                : 'À me rendre dès que possible.'}
        </p>
      </div>

      <ul className="mt-4 space-y-2 text-left">
        {answers.map((a, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
            className="flex items-start gap-2.5 rounded-xl bg-white/75 px-3 py-2.5 ring-1 ring-or/25"
          >
            <span
              className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${a.correct ? 'bg-sapin/15 text-sapin' : 'bg-framboise/15 text-framboise'}`}
            >
              {a.correct ? <Check className="h-4 w-4" aria-label="Bonne réponse" /> : <X className="h-4 w-4" aria-label="Mauvaise réponse" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-[0.95rem] italic leading-snug text-encre">« {a.quote.text} »</span>
              <span className="mt-0.5 block text-xs font-semibold text-encre-doux">
                {a.quote.source}
                {!a.correct && <span className="ml-1.5 text-framboise">· 1 bisou dû 💋</span>}
              </span>
            </span>
          </motion.li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onReplay}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-or/60 bg-white/80 px-5 py-2 text-sm font-semibold text-encre-doux"
      >
        <RotateCcw className="h-4 w-4" aria-hidden /> Rejouer
      </button>
      <p className="mt-3 text-[10px] text-encre-doux">Platon et Aristote : détail de « L'École d'Athènes », Raphaël (1509-1511)</p>
    </motion.div>
  )
}

/* ─── Stickers ────────────────────────────────────────────── */

type Mood = 'idle' | 'happy' | 'kiss'

/** Buste de philosophe (dessin original) : barbu, couronne de laurier. */
function PhilosopherBust({ mood }: { mood: Mood }) {
  return (
    <svg viewBox="0 0 80 90" className="h-full w-full" aria-hidden>
      {/* socle */}
      <rect x="18" y="74" width="44" height="12" rx="2" fill="#e8dccb" stroke="#b9a68a" strokeWidth="1.5" />
      {/* épaules / toge */}
      <path d="M12 76c2-14 14-20 28-20s26 6 28 20z" fill="#f4ede2" stroke="#b9a68a" strokeWidth="1.5" />
      <path d="M30 60c4 8 6 12 10 16M52 60c-3 6-6 11-10 16" stroke="#cbb89c" strokeWidth="1.2" fill="none" />
      {/* tête */}
      <ellipse cx="40" cy="34" rx="15" ry="17" fill="#f4ede2" stroke="#b9a68a" strokeWidth="1.5" />
      {/* barbe */}
      <path d="M26 38c0 14 7 22 14 22s14-8 14-22c-4 5-9 6-14 6s-10-1-14-6z" fill="#e6dac7" stroke="#b9a68a" strokeWidth="1.5" />
      {/* yeux */}
      {mood === 'happy' ? (
        <path d="M33 33q2-3 4 0M43 33q2-3 4 0" stroke="#8a7a62" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="35" cy="33" r="1.4" fill="#8a7a62" />
          <circle cx="45" cy="33" r="1.4" fill="#8a7a62" />
        </>
      )}
      {/* bouche */}
      {mood === 'kiss' ? (
        <ellipse cx="40" cy="43" rx="2.4" ry="2" fill="#e75480" />
      ) : (
        <path d={mood === 'happy' ? 'M36 42q4 4 8 0' : 'M36 43h8'} stroke="#8a7a62" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      )}
      {/* couronne de laurier */}
      <path
        d="M24 26c4-9 10-13 16-13s12 4 16 13"
        stroke="#5f8a5a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="3 2.5"
      />
      {mood === 'kiss' && (
        <text x="56" y="30" fontSize="12">
          💗
        </text>
      )}
    </svg>
  )
}

const EMOJI_STICKERS: { emoji: string; label?: string; className: string; delay: number }[] = [
  { emoji: '🦉', className: 'right-1 bottom-3 rotate-[10deg]', delay: 1.1 },
  { emoji: '📜', className: 'left-[40%] bottom-5 rotate-[-14deg]', delay: 1.6 },
  { emoji: '🏺', className: 'right-[4.6rem] bottom-3 rotate-[12deg]', delay: 0.9 },
]

/** Détails de « L'École d'Athènes » de Raphaël (domaine public, Wikimedia Commons). */
const PLATON_SRC = 'stickers/platon.webp'
const ARISTOTE_SRC = 'stickers/aristote.webp'

function Stickers({ mood }: { mood: Mood }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
      {/* Platon et Aristote, détourés avec un contour blanc ; chacun bouge à son rythme */}
      <motion.div
        initial={{ scale: 0, opacity: 0, y: -24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 220, damping: 13 }}
        className="absolute right-1 top-1 h-[140px] w-[109px]"
      >
        <motion.img
          src={PLATON_SRC}
          alt=""
          draggable={false}
          className="philo-figure philo-plato absolute inset-0 h-full w-full"
          animate={
            mood === 'happy'
              ? { y: [0, -14, 0, -6, 0] }
              : mood === 'kiss'
                ? { rotate: [0, 7, 7, 0], x: [0, 4, 4, 0] }
                : { y: 0, rotate: 0, x: 0 }
          }
          transition={{ duration: mood === 'kiss' ? 1.4 : 0.7, ease: 'easeInOut' }}
          style={{ transformOrigin: '30% 100%' }}
        />
        <motion.img
          src={ARISTOTE_SRC}
          alt=""
          draggable={false}
          className="philo-figure philo-aristote absolute inset-0 h-full w-full"
          animate={
            mood === 'happy'
              ? { y: [0, -6, 0, -14, 0] }
              : mood === 'kiss'
                ? { rotate: [0, -7, -7, 0], x: [0, -4, -4, 0] }
                : { y: 0, rotate: 0, x: 0 }
          }
          transition={{ duration: mood === 'kiss' ? 1.4 : 0.7, ease: 'easeInOut', delay: mood === 'happy' ? 0.08 : 0 }}
          style={{ transformOrigin: '70% 100%' }}
        />
      </motion.div>
      {EMOJI_STICKERS.map((s) => (
        <motion.div
          key={s.emoji}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 + s.delay * 0.3, type: 'spring', stiffness: 260, damping: 12 }}
          className={`absolute ${s.className}`}
        >
          <div className="philo-sticker" style={{ animationDelay: `${s.delay}s` }}>
            <span className="text-2xl leading-none">{s.emoji}</span>
            {s.label && <span className="mt-0.5 block text-[9px] font-bold leading-none text-encre">{s.label}</span>}
          </div>
        </motion.div>
      ))}

      {/* Buste qui réagit aux réponses */}
      <motion.div
        className="absolute bottom-2 left-2 h-[74px] w-[66px]"
        initial={{ y: 40, opacity: 0 }}
        animate={
          mood === 'happy'
            ? { y: 0, opacity: 1, rotate: [0, -8, 8, 0] }
            : mood === 'kiss'
              ? { y: 0, opacity: 1, scale: [1, 1.15, 1], rotate: [0, 6, 0] }
              : { y: 0, opacity: 1 }
        }
        transition={{ duration: 0.6 }}
      >
        <div className="philo-sticker !p-1" style={{ animationDelay: '0.4s' }}>
          <PhilosopherBust mood={mood} />
        </div>
      </motion.div>
    </div>
  )
}
