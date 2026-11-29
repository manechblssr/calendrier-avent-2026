import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react'
import { Heart, RotateCcw } from 'lucide-react'
import { burstHearts, burstKisses } from '../../utils/effects'
import { notify } from '../../utils/notify'
import type { InteractiveSurpriseProps } from './interactiveRegistry'
import { sfx } from '../../utils/sound'

/**
 * Sticker de Manech (détouré, comme Platon et Aristote).
 * Dépose l'image dans `public/stickers/manech.webp` : tant qu'elle manque,
 * un avatar de remplacement s'affiche.
 */
const MANECH_SRC = 'stickers/manech.webp'

/* ─── Questions ───────────────────────────────────────────── */

interface ClassicQuestion {
  kind: 'classic'
  question: string
  choices: string[]
  answer: number
  /** Phrase affichée une fois la bonne réponse trouvée. */
  reveal: string
}

interface DialogueQuestion {
  kind: 'dialogue'
  question: string
  choices: string[]
  /** Répliques de Manech, une bulle à la fois. */
  lines: string[]
}

interface OpenQuestion {
  kind: 'open'
  question: string
}

type Question = ClassicQuestion | DialogueQuestion | OpenQuestion

const QUESTIONS: Question[] = [
  {
    kind: 'classic',
    question: 'Quelle est la chose que Manech espère tant ?',
    choices: [
      'Être reconnu pour son art',
      'Se réveiller tous les matins aux côtés de sa Margot toute heureuse',
      'Jean et Iris',
    ],
    answer: 1,
    reveal: "Eh oui, je préfère que mon art ne soit que pour toi, et je préfère vivre pleinement avec toi. Jean et Iris attendront.",
  },
  {
    kind: 'classic',
    question: 'Pourquoi Manech peut-il être triste ?',
    choices: ['Parce que sa dame lui manque', 'Parce que sa chérie ne répond pas', 'À cause de ses médicaments'],
    answer: 0,
    reveal: "Je ne suis pas triste quand tu ne réponds pas, parce que je sais que tu es occupée… mais je pense quand même fort à toi.",
  },
  {
    kind: 'dialogue',
    question: "Combien de fois Manech a-t-il pensé à quitter son amoureuse d'amour ?",
    choices: ["Tellement de fois qu'il ne s'en souvient plus", '1 fois', '0 fois'],
    lines: [
      "Quoi ?! C'est quoi cette question ? Je n'ai jamais pensé à te quitter, pas une seule seconde !",
      "C'est Clément qui a écrit cette question, c'est sûr. Non mais oh…",
      "Je t'aime à la folie, Margot. Allez, question suivante. J'irai toucher deux mots à Clément.",
    ],
  },
  {
    kind: 'classic',
    question: 'Combien de fois Manech pense-t-il à son amoureuse (toi) en moyenne dans une journée ?',
    choices: ['87 fois', '1 ou 2 fois, je ne sais plus trop', "Il préfère ne penser à rien d'autre qu'à sa femme"],
    answer: 0,
    reveal: "J'ai compté sur une journée lambda et je pense que j'en ai raté des moments où je pense à toi.",
  },
  {
    kind: 'open',
    question: 'Combien de fois Margot pense-t-elle à son amoureux (moi) en moyenne dans une journée ?',
  },
]

/* ─── Composant principal ─────────────────────────────────── */

export function Day22ManechQuiz({ onComplete }: InteractiveSurpriseProps) {
  const [step, setStep] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [thoughts, setThoughts] = useState<number | null>(null)
  const [game, setGame] = useState(0) // remonte les questions à chaque partie

  const done = step >= QUESTIONS.length
  const total = mistakes + (thoughts ?? 0)

  /** Passe à la question suivante une seule fois, même en cas de double toucher. */
  const nextFrom = (from: number) => setStep((s) => (s === from ? from + 1 : s))

  const finish = (n: number) => {
    notify('case22-bisous', { total: mistakes + n, mistakes, thoughts: n })
    setThoughts(n)
    setStep(QUESTIONS.length)
    onComplete()
    window.setTimeout(() => burstKisses(), 300)
  }

  const replay = () => {
    setStep(0)
    setMistakes(0)
    setThoughts(null)
    setGame((g) => g + 1)
  }

  return (
    <div className="quiz22-stage relative mx-auto max-w-md overflow-hidden rounded-3xl px-4 pb-6 pt-4 text-center">
      <FloatingHearts />

      {/* En-tête : progression + compteur de bisous */}
      <div className="relative z-10 mb-4 flex items-center justify-between gap-2">
        <div className="flex gap-1" aria-label={`Question ${Math.min(step + 1, QUESTIONS.length)} sur ${QUESTIONS.length}`}>
          {QUESTIONS.map((_, i) => (
            <motion.span
              key={i}
              animate={{ scale: i === step ? [1, 1.25, 1] : 1 }}
              transition={{ duration: 1.2, repeat: i === step ? Infinity : 0 }}
            >
              <Heart
                className={`h-4 w-4 ${i < step ? 'fill-framboise text-framboise' : i === step ? 'fill-bonbon/60 text-framboise' : 'text-encre/25'}`}
                aria-hidden
              />
            </motion.span>
          ))}
        </div>
        <KissCounter count={total} />
      </div>

      <AnimatePresence mode="wait">
        {done ? (
          <Recap key="recap" mistakes={mistakes} thoughts={thoughts ?? 0} onReplay={replay} />
        ) : (
          <motion.div
            key={`${game}-${step}`}
            initial={{ opacity: 0, x: 60, rotate: 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -60, rotate: -2 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            className="relative z-10"
          >
            <QuestionView
              q={QUESTIONS[step]}
              number={step + 1}
              onMistake={() => setMistakes((m) => m + 1)}
              onNext={() => nextFrom(step)}
              onOpenAnswer={finish}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── Une question ────────────────────────────────────────── */

interface QuestionViewProps {
  q: Question
  number: number
  onMistake: () => void
  onNext: () => void
  onOpenAnswer: (n: number) => void
}

function QuestionView({ q, number, onMistake, onNext, onOpenAnswer }: QuestionViewProps) {
  return (
    <>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 18 }}
        className="quiz22-card relative rounded-2xl px-4 pb-4 pt-6"
      >
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-or to-[#c99a3a] px-3 py-0.5 text-xs font-bold text-white shadow">
          Question {number}
        </span>
        <h3 className="font-serif text-[1.2rem] font-bold leading-snug text-houx">{q.question}</h3>
      </motion.div>

      {q.kind === 'classic' && <ClassicChoices q={q} onMistake={onMistake} onNext={onNext} />}
      {q.kind === 'dialogue' && <DialogueChoices q={q} onNext={onNext} />}
      {q.kind === 'open' && <OpenChoices onAnswer={onOpenAnswer} />}
    </>
  )
}

const choiceClass =
  'quiz22-choice relative w-full min-h-12 overflow-hidden rounded-2xl py-3 pl-4 pr-10 text-left text-[0.98rem] font-semibold leading-snug'

/* Question à bonne réponse : on réessaie jusqu'à trouver, chaque erreur = 1 bisou */
function ClassicChoices({ q, onMistake, onNext }: { q: ClassicQuestion; onMistake: () => void; onNext: () => void }) {
  const [wrong, setWrong] = useState<number[]>([])
  const [found, setFound] = useState(false)
  const [lastWrong, setLastWrong] = useState<number | null>(null)

  const pick = (i: number) => {
    if (found || wrong.includes(i)) return
    if (i === q.answer) {
      sfx('ding')
      setFound(true)
      burstHearts({ x: 0.5, y: 0.5 })
    } else {
      setWrong((w) => [...w, i])
      setLastWrong(i)
      sfx('kiss')
      onMistake()
    }
  }

  return (
    <div className="mt-5">
      <div className="grid gap-2.5">
        {q.choices.map((c, i) => {
          const isWrong = wrong.includes(i)
          const isRight = found && i === q.answer
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => pick(i)}
              disabled={isWrong || (found && !isRight)}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={
                isRight
                  ? { opacity: 1, y: 0, scale: [1, 1.06, 1] }
                  : isWrong && lastWrong === i
                    ? { opacity: 1, y: 0, x: [0, -10, 10, -7, 7, 0] }
                    : { opacity: found ? 0.45 : 1, y: 0, scale: 1 }
              }
              transition={{ delay: found || isWrong ? 0 : 0.2 + i * 0.08, duration: isWrong ? 0.45 : 0.4 }}
              whileTap={{ scale: 0.97 }}
              className={`${choiceClass} ${
                isRight ? 'quiz22-right' : isWrong ? 'quiz22-wrong' : ''
              }`}
            >
              <span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-white/80 text-xs font-bold text-houx">
                {String.fromCharCode(65 + i)}
              </span>
              {c}
              {isWrong && (
                <motion.span
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-lg"
                  aria-label="Raté, un bisou de plus"
                >
                  💋
                </motion.span>
              )}
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence>
        {lastWrong !== null && !found && (
          <motion.p
            key={wrong.length}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="mt-3 font-serif text-lg font-bold italic text-framboise"
          >
            Raté ! Tu me dois un bisou 💋
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {found && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-4">
            <SpeechBubble text={q.reveal} />
            <button
              type="button"
              onClick={onNext}
              className="mt-4 min-h-12 rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-6 py-2.5 font-bold text-white shadow-md ring-2 ring-or/60"
            >
              Question suivante
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* Question piège : les choix s'évaporent et Manech surgit, énervé, façon jeu vidéo */
function DialogueChoices({ q, onNext }: { q: DialogueQuestion; onNext: () => void }) {
  const [picked, setPicked] = useState<number | null>(null)

  return (
    <div className="mt-5 min-h-[260px]">
      <AnimatePresence mode="wait">
        {picked === null ? (
          <motion.div key="choices" className="grid gap-2.5" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {q.choices.map((c, i) => (
              <motion.button
                key={i}
                type="button"
                onClick={() => {
                  sfx('bonk')
                  setPicked(i)
                }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.3, rotate: i % 2 ? 25 : -25, y: 40, filter: 'blur(4px)' }}
                transition={{ delay: 0.2 + i * 0.08 }}
                whileTap={{ scale: 0.97 }}
                className={choiceClass}
              >
                <span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-white/80 text-xs font-bold text-houx">
                  {String.fromCharCode(65 + i)}
                </span>
                {c}
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div key="dialogue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            <DialogueBox lines={q.lines} onEnd={onNext} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* Dernière question : pas de bonne réponse, c'est elle qui décide */
function OpenChoices({ onAnswer }: { onAnswer: (n: number) => void }) {
  const [custom, setCustom] = useState('')
  const value = Number.parseInt(custom, 10)
  const valid = custom !== '' && Number.isFinite(value) && value >= 0

  return (
    <div className="mt-5">
      <p className="mb-3 text-sm text-encre-doux">
        Pas de bonne réponse ici : c'est toi qui décides.
      </p>
      <div className="grid gap-2.5">
        {[
          { label: '0', n: 0 },
          { label: 'Allez, une dizaine de fois max', n: 10 },
        ].map((c, i) => (
          <motion.button
            key={c.label}
            type="button"
            onClick={() => onAnswer(c.n)}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
            whileTap={{ scale: 0.97 }}
            className={choiceClass}
          >
            <span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-white/80 text-xs font-bold text-houx">
              {String.fromCharCode(65 + i)}
            </span>
            {c.label}
          </motion.button>
        ))}

        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36 }}
          onSubmit={(e) => {
            e.preventDefault()
            if (valid) onAnswer(Math.min(value, 99999))
          }}
          className={`${choiceClass} flex flex-wrap items-center gap-2`}
        >
          <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-white/80 text-xs font-bold text-houx">C</span>
          <label htmlFor="quiz22-count" className="flex-1">
            Je choisis :
          </label>
          <input
            id="quiz22-count"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={5}
            placeholder="Nombre"
            value={custom}
            onChange={(e) => setCustom(e.target.value.replace(/[^\d]/g, '').slice(0, 5))}
            className="min-h-11 w-24 rounded-xl border border-or/50 bg-white px-3 text-center text-base font-bold text-houx"
          />
          <button
            type="submit"
            disabled={!valid}
            className="min-h-11 w-full rounded-xl bg-gradient-to-r from-bonbon to-framboise px-4 font-bold text-white shadow disabled:opacity-40"
          >
            Valider {valid ? `${value} fois` : ''}
          </button>
        </motion.form>
      </div>
    </div>
  )
}

/* ─── Récapitulatif ───────────────────────────────────────── */

function Recap({ mistakes, thoughts, onReplay }: { mistakes: number; thoughts: number; onReplay: () => void }) {
  const total = mistakes + thoughts
  const shown = Math.min(total, 40)
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 16 }}
      className="relative z-10"
    >
      <ManechAvatar mood="love" size={84} />
      <motion.p
        initial={{ scale: 0.3, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 320, damping: 11 }}
        className="quiz22-bubble mx-auto mt-3 max-w-xs rounded-2xl px-4 py-3 font-serif text-lg font-bold italic leading-snug text-houx"
      >
        <span className="block font-script text-4xl not-italic text-framboise">Et bim !</span>
        À chaque fois que tu as pensé à moi, tu me dois un bisou 💋
      </motion.p>
      <h3 className="mt-4 font-script text-5xl leading-tight text-framboise">Bilan des bisous</h3>

      <div className="quiz22-card mt-3 rounded-2xl px-4 py-5">
        <p className="text-sm font-semibold text-encre-doux">Tu me dois au total</p>
        <CountUp to={total} className="font-serif text-6xl font-bold text-houx" />
        <p className="font-serif text-lg italic text-houx">{total > 1 ? 'bisous' : 'bisou'}</p>

        <div className="mt-3 flex flex-wrap justify-center gap-0.5 text-xl" aria-hidden>
          {Array.from({ length: shown }, (_, i) => (
            <motion.span key={i} initial={{ scale: 0, y: -16 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.04, type: 'spring' }}>
              💋
            </motion.span>
          ))}
          {total > shown && <span className="self-center text-sm font-bold text-framboise">+{total - shown}</span>}
        </div>

        <ul className="mt-4 space-y-1.5 text-left text-sm text-encre">
          <li className="flex justify-between rounded-lg bg-white/70 px-3 py-2">
            <span>Mauvaises réponses</span>
            <strong className="text-houx">{mistakes}</strong>
          </li>
          <li className="flex justify-between rounded-lg bg-white/70 px-3 py-2">
            <span>Tes pensées pour moi par jour</span>
            <strong className="text-houx">{thoughts}</strong>
          </li>
        </ul>

        <p className="mt-4 font-serif italic text-encre">
          {thoughts === 0
            ? "Zéro pensée ? Je ne te crois pas une seconde… Mais les bisous des erreurs, eux, sont bien dus."
            : 'À me rendre au plus vite. Je tiens les comptes, attention.'}
        </p>
      </div>

      <button
        type="button"
        onClick={onReplay}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-or/60 bg-white/80 px-5 py-2 text-sm font-semibold text-encre-doux"
      >
        <RotateCcw className="h-4 w-4" aria-hidden /> Rejouer
      </button>
    </motion.div>
  )
}

/* ─── Éléments réutilisés ─────────────────────────────────── */

function KissCounter({ count }: { count: number }) {
  return (
    <motion.div
      key={count}
      initial={{ scale: count > 0 ? 1.5 : 1, rotate: count > 0 ? -8 : 0 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 12 }}
      className="flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-houx shadow ring-1 ring-or/40"
      aria-live="polite"
    >
      <span aria-hidden>💋</span> {count} {count > 1 ? 'bisous dus' : 'bisou dû'}
    </motion.div>
  )
}

function CountUp({ to, className }: { to: number; className?: string }) {
  const value = useMotionValue(0)
  const rounded = useTransform(value, (v) => Math.round(v).toString())
  useEffect(() => {
    const controls = animate(value, to, { duration: Math.min(2.2, 0.6 + to * 0.02), ease: 'easeOut', delay: 0.3 })
    return () => controls.stop()
  }, [to, value])
  return <motion.p className={className}>{rounded}</motion.p>
}

type AvatarMood = 'talk' | 'angry' | 'love'

/** Sticker de Manech, ou avatar de remplacement tant que l'image n'est pas fournie. */
function ManechAvatar({ mood, size = 84 }: { mood: AvatarMood; size?: number }) {
  const [imageOk, setImageOk] = useState(true)
  return (
    <motion.div
      className="relative mx-auto"
      style={{ width: size, height: imageOk ? size * 1.5 : size }}
      animate={
        mood === 'angry'
          ? { x: [0, -3, 3, -3, 3, 0], rotate: [0, -3, 3, -2, 2, 0] }
          : mood === 'love'
            ? { y: [0, -6, 0], rotate: [0, -4, 4, 0] }
            : { y: [0, -3, 0] }
      }
      transition={{ duration: mood === 'angry' ? 0.45 : 1.6, repeat: Infinity, repeatDelay: mood === 'angry' ? 0.6 : 0 }}
    >
      {imageOk ? (
        <img src={MANECH_SRC} alt="Manech" className="quiz22-manech h-full w-full object-contain" onError={() => setImageOk(false)} draggable={false} />
      ) : (
        <div className="grid h-full w-full place-items-center rounded-full bg-gradient-to-br from-poudre to-bonbon shadow-md ring-4 ring-white" style={{ fontSize: size * 0.5 }}>
          🙋‍♂️
        </div>
      )}
      {mood === 'angry' && (
        <motion.span
          className="absolute -right-2 -top-1 text-2xl"
          animate={{ scale: [1, 1.35, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          aria-hidden
        >
          💢
        </motion.span>
      )}
      {mood === 'love' && (
        <motion.span
          className="absolute -right-2 -top-1 text-2xl"
          animate={{ y: [0, -10, 0], opacity: [1, 0.6, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          aria-hidden
        >
          💗
        </motion.span>
      )}
    </motion.div>
  )
}

/** Bulle de Manech après une bonne réponse. */
function SpeechBubble({ text }: { text: string }) {
  return (
    <div className="flex items-end gap-2 text-left">
      <div className="shrink-0">
        <ManechAvatar mood="love" size={64} />
      </div>
      <motion.div
        initial={{ scale: 0.6, opacity: 0, originX: 0, originY: 1 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        className="quiz22-bubble relative flex-1 rounded-2xl rounded-bl-sm px-3.5 py-3 font-serif text-[0.98rem] italic leading-snug text-encre"
      >
        <Typewriter text={text} />
      </motion.div>
    </div>
  )
}

/** Boîte de dialogue façon jeu vidéo : une réplique à la fois, texte qui s'écrit. */
function DialogueBox({ lines, onEnd }: { lines: string[]; onEnd: () => void }) {
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(false)
  const ended = useRef(false)
  const last = index === lines.length - 1

  const advance = () => {
    if (ended.current) return // un double toucher ne doit pas sauter de question
    if (!typed) return setTyped(true) // premier toucher : affiche toute la réplique
    if (last) {
      ended.current = true
      return onEnd()
    }
    setIndex((i) => i + 1)
    setTyped(false)
  }

  return (
    <div>
      <motion.div
        initial={{ y: -60, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 11 }}
      >
        <ManechAvatar mood={last ? 'love' : 'angry'} size={100} />
      </motion.div>

      <motion.button
        type="button"
        onClick={advance}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25, type: 'spring', stiffness: 220, damping: 18 }}
        className="quiz22-dialogue relative mt-3 block w-full rounded-2xl px-4 pb-6 pt-6 text-left"
        aria-label="Continuer le dialogue"
      >
        <span className="absolute -top-3 left-4 rounded-md bg-gradient-to-r from-or to-[#c99a3a] px-2.5 py-0.5 text-xs font-bold text-white shadow">
          Manech {last ? '' : '(énervé)'}
        </span>
        <span className="block min-h-[4.5rem] font-sans text-[1.02rem] font-semibold leading-snug text-white">
          <Typewriter key={index} text={lines[index]} done={typed} onDone={() => setTyped(true)} speed={28} />
        </span>
        <span className="quiz22-next absolute bottom-2 right-3 text-xs font-bold text-champagne">
          {typed ? (last ? 'Toucher pour finir ▼' : 'Toucher pour continuer ▼') : ''}
        </span>
      </motion.button>
    </div>
  )
}

/** Texte qui s'écrit lettre par lettre. */
function Typewriter({ text, done, onDone, speed = 22 }: { text: string; done?: boolean; onDone?: () => void; speed?: number }) {
  const [n, setN] = useState(0)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (done) {
      setN(text.length)
      return
    }
    setN(0)
    const id = window.setInterval(() => {
      setN((v) => {
        if (v + 1 >= text.length) {
          window.clearInterval(id)
          doneRef.current?.()
          return text.length
        }
        return v + 1
      })
    }, speed)
    return () => window.clearInterval(id)
  }, [text, done, speed])

  return (
    <>
      {text.slice(0, n)}
      <span className="opacity-0">{text.slice(n)}</span>
    </>
  )
}

/** Petits cœurs qui montent en fond. */
function FloatingHearts() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="quiz22-heart"
          style={{ left: `${6 + i * 11}%`, animationDelay: `${(i * 0.9) % 6}s`, animationDuration: `${6 + (i % 3) * 1.5}s`, fontSize: `${12 + (i % 3) * 5}px` }}
        >
          {i % 3 === 0 ? '💋' : '♥'}
        </span>
      ))}
    </div>
  )
}
