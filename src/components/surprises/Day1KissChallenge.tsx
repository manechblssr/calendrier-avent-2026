import { useCallback, useEffect, useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react'
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { Lock, RotateCcw } from 'lucide-react'
import { burstKisses } from '../../utils/effects'
import { notify } from '../../utils/notify'
import { sfx } from '../../utils/sound'

interface Day1KissChallengeProps {
  /** Date à laquelle le défi a été réussi (le bisou accepté), si c'est déjà fait. */
  completedAt?: string
  onComplete: () => void
}

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const ARENA_PAD = 8
/** Croissance de « Avec plaisir » à chaque tentative sur « Ah ça non ». */
const YES_GROWTH_PER_DODGE = 0.08
/** Plafond absolu ; en pratique, la largeur de l'arène limite souvent avant. */
const YES_SCALE_CAP = 1.8

/** Échelle de « Avec plaisir » après `dodges` tentatives, bornée par `max`. */
const yesScaleFor = (dodges: number, max: number) => Math.min(1 + dodges * YES_GROWTH_PER_DODGE, max)
const TAUNTS = ['Raté !', 'Presque…', 'Hop, par ici !']
const FINAL_TAUNT = "Trop lente ! Il ne reste plus qu'un choix…"

const inflate = (r: Rect, m: number): Rect => ({ x: r.x - m, y: r.y - m, w: r.w + m * 2, h: r.h + m * 2 })
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

/** Rectangle d'un élément, relatif à l'arène. */
function relRect(el: Element | null, arena: DOMRect): Rect | null {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { x: r.left - arena.left, y: r.top - arena.top, w: r.width, h: r.height }
}

/**
 * Case 1 : « Le gros bisou baveux ».
 * Trois réponses possibles… mais une seule est vraiment possible.
 */
export function Day1KissChallenge({ completedAt, onComplete }: Day1KissChallengeProps) {
  const [won, setWon] = useState(Boolean(completedAt))

  const handleYes = () => {
    notify('case1-bisou')
    burstKisses()
    setWon(true)
    onComplete()
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {won ? (
        <Victory key="victory" completedAt={completedAt} onReplay={() => setWon(false)} />
      ) : (
        <motion.div key="challenge" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
          <Challenge onYes={handleYes} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Challenge({ onYes }: { onYes: () => void }) {
  const arenaRef = useRef<HTMLDivElement>(null)
  const jailRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const runnerRef = useRef<HTMLButtonElement>(null)
  const [yesScope, animateYes] = useAnimate<HTMLButtonElement>()
  const [barsScope, animateBars] = useAnimate<HTMLDivElement>()

  const [jailed, setJailed] = useState(false)
  const [dodges, setDodges] = useState(0)
  const [nudges, setNudges] = useState(0)
  const [runPos, setRunPos] = useState<{ x: number; y: number } | null>(null)
  const [placed, setPlaced] = useState(false)
  const lastFlee = useRef(0)

  /** Position de départ du fuyard : en bas à droite, sur la même ligne que « Beurkkk ». */
  const placeRunner = useCallback(() => {
    const arena = arenaRef.current
    const runner = runnerRef.current
    if (!arena || !runner) return
    const a = arena.getBoundingClientRect()
    const r = runner.getBoundingClientRect()
    const jail = jailRef.current?.getBoundingClientRect()
    setRunPos({ x: a.width - r.width - ARENA_PAD - 4, y: jail ? jail.top - a.top : a.height - r.height - 16 })
  }, [])

  useLayoutEffect(() => {
    placeRunner()
    setPlaced(true)
  }, [placeRunner])

  // Rotation de l'écran / redimensionnement : on remet le fuyard à sa place
  useEffect(() => {
    window.addEventListener('resize', placeRunner)
    return () => window.removeEventListener('resize', placeRunner)
  }, [placeRunner])

  // « Avec plaisir » pulse et grossit un peu à chaque tentative sur les autres boutons
  useEffect(() => {
    if (nudges === 0 || !yesScope.current) return
    // Grossit d'un cran à chaque esquive de « Ah ça non », et pulse à chaque tentative
    const max = yesMaxScale()
    const size = yesScaleFor(dodges, max)
    void animateYes(yesScope.current, { scale: [size, Math.min(size + 0.12, max), size] }, { duration: 0.5, ease: 'easeOut' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nudges, animateYes, yesScope])

  /** Taille maximale de « Avec plaisir » : il ne doit jamais déborder de l'arène. */
  const yesMaxScale = () => {
    const arena = arenaRef.current
    const yes = yesScope.current
    if (!arena || !yes) return YES_SCALE_CAP
    return Math.max(1, Math.min(YES_SCALE_CAP, (arena.clientWidth - 16) / yes.offsetWidth))
  }

  const flee = () => {
    const now = performance.now()
    // touchstart + pointerdown + mouseenter émulé arrivent ensemble sur iPhone : un seul saut
    if (now - lastFlee.current < 180) return
    lastFlee.current = now
    sfx('whoosh')

    const arenaEl = arenaRef.current
    const runnerEl = runnerRef.current
    if (!arenaEl || !runnerEl) return
    const a = arenaEl.getBoundingClientRect()
    const runner = runnerEl.getBoundingClientRect()
    const w = runner.width
    const h = runner.height

    // Zones interdites : « Avec plaisir » à sa taille maximale (×1.24), la prison et sa bulle
    const forbidden: Rect[] = []
    const yesEl = yesScope.current
    if (yesEl) {
      const yr = yesEl.getBoundingClientRect()
      const cx = yr.left + yr.width / 2 - a.left
      const cy = yr.top + yr.height / 2 - a.top
      // Taille qu'il aura après cette esquive (+ le pic de la pulsation)
      const scale = Math.min(yesScaleFor(dodges + 1, yesMaxScale()) + 0.12, yesMaxScale())
      const yw = yesEl.offsetWidth * scale
      const yh = yesEl.offsetHeight * scale
      forbidden.push(inflate({ x: cx - yw / 2, y: cy - yh / 2, w: yw, h: yh }, 10))
    }
    const jailRect = relRect(jailRef.current, a)
    if (jailRect) forbidden.push(inflate(jailRect, 10))
    const bubbleRect = relRect(bubbleRef.current, a)
    if (bubbleRect) forbidden.push(inflate(bubbleRect, 6))

    const maxX = Math.max(ARENA_PAD, a.width - w - ARENA_PAD)
    const maxY = Math.max(ARENA_PAD, a.height - h - ARENA_PAD)
    const current = runPos ?? { x: maxX, y: maxY }
    const fits = (x: number, y: number) => !forbidden.some((f) => overlaps({ x, y, w, h }, f))

    // Toutes les places libres de l'arène (pas de 6 px), puis tirage au sort
    // parmi celles assez éloignées de la position actuelle
    const free: { x: number; y: number }[] = []
    for (let y = ARENA_PAD; y <= maxY; y += 6) {
      for (let x = ARENA_PAD; x <= maxX; x += 6) if (fits(x, y)) free.push({ x, y })
    }
    if (free.length === 0) return
    const far = free.filter((p) => Math.hypot(p.x - current.x, p.y - current.y) > 70)
    const pool = far.length > 0 ? far : free
    const next = pool[Math.floor(Math.random() * pool.length)]

    setRunPos(next)
    setDodges((d) => d + 1)
    setNudges((n) => n + 1)
  }

  const blockAndFlee = (e: SyntheticEvent) => {
    e.preventDefault()
    flee()
  }

  const jail = (e: SyntheticEvent) => {
    e.preventDefault()
    setNudges((n) => n + 1)
    if (!jailed) {
      sfx('clang')
      setJailed(true)
    } else if (barsScope.current) {
      // Elle insiste : les barreaux tremblent
      sfx('rattle')
      void animateBars(barsScope.current, { x: [0, -4, 4, -3, 3, 0] }, { duration: 0.4 })
    }
  }

  const taunt = dodges === 0 ? '' : dodges >= 4 ? FINAL_TAUNT : TAUNTS[(dodges - 1) % TAUNTS.length]

  return (
    <div className="mx-auto max-w-md text-center">
      <p className="text-encre-doux">Aujourd'hui, pas de paquet à déballer ni de ruban à dénouer…</p>
      <p className="mt-1 text-encre-doux">Juste une petite question très sérieuse :</p>

      <motion.blockquote
        initial={{ opacity: 0, y: 10, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.25, type: 'spring', stiffness: 180, damping: 16 }}
        className="relative mx-auto mt-5 rounded-3xl bg-gradient-to-br from-white via-blush to-poudre px-5 py-5 shadow-[0_14px_30px_-18px_rgba(158,27,60,0.6)] ring-1 ring-or/40"
      >
        <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-3xl" aria-hidden>
          💋
        </span>
        <p className="font-serif text-[1.35rem] font-bold italic leading-snug text-houx">
          « Je veux te faire un gros bisou bien baveux sur la joue »
        </p>
      </motion.blockquote>

      {/* Arène : le fuyard ne quitte jamais ce cadre */}
      <div
        ref={arenaRef}
        className="relative mt-5 h-[340px] w-full overflow-hidden rounded-3xl border-[1.5px] border-dashed border-or/50 bg-white/40"
      >
        {/* 1. Avec plaisir */}
        <div className="absolute inset-x-0 top-9 flex justify-center">
          <motion.button
            ref={yesScope}
            type="button"
            onClick={onYes}
            whileTap={{ scale: 0.95 }}
            className="relative min-h-14 overflow-hidden rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-8 py-3 font-serif text-lg font-bold text-white shadow-[0_10px_24px_-8px_rgba(231,84,128,0.8)] ring-2 ring-or/70"
          >
            <span className="relative z-10">Avec plaisir 💖</span>
            <span className="kiss-shine" aria-hidden />
          </motion.button>
        </div>

        {/* 2. Beurkkk : emprisonné dès le premier contact */}
        <div className="absolute bottom-4 left-2" onPointerDown={jailed ? jail : undefined}>
          <AnimatePresence>
            {jailed && (
              <motion.div
                ref={bubbleRef}
                initial={{ opacity: 0, y: 8, scale: 0.7 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.45, type: 'spring', stiffness: 300, damping: 18 }}
                className="absolute bottom-full left-0 mb-3 w-40 rounded-2xl bg-white px-3 py-2 text-left text-xs font-bold leading-snug text-houx shadow-lg ring-1 ring-or/40"
                role="status"
              >
                Option enfermée par le Père Noël ! 🎅
                <span className="absolute -bottom-1.5 left-6 h-3 w-3 rotate-45 bg-white ring-0" aria-hidden />
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={jailRef} className="relative">
            <button
              type="button"
              disabled={jailed}
              tabIndex={jailed ? -1 : 0}
              onPointerDown={jail}
              onClick={jail}
              className={`min-h-12 rounded-full border-2 px-5 py-2.5 font-bold transition ${
                jailed ? 'border-encre/20 bg-encre/10 text-encre/40 grayscale' : 'border-sapin/40 bg-white text-sapin'
              }`}
            >
              Beurkkk 🤢
            </button>

            {jailed && (
              <div ref={barsScope} className="pointer-events-none absolute -inset-1.5" aria-hidden>
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.2 }}
                  className="jail-rail absolute inset-x-0 top-0 h-1.5 rounded-full"
                />
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.2, delay: 0.1 }}
                  className="jail-rail absolute inset-x-0 bottom-0 h-1.5 rounded-full"
                />
                {[8, 26, 44, 62, 80].map((left, i) => (
                  <motion.span
                    key={left}
                    initial={{ y: '-160%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 14, delay: i * 0.05 }}
                    className="jail-bar absolute bottom-0 top-0 w-1.5 rounded-full"
                    style={{ left: `${left}%` }}
                  />
                ))}
                <motion.span
                  initial={{ y: -36, scale: 0, rotate: 0 }}
                  animate={{ y: 0, scale: 1, rotate: [0, -18, 12, 0] }}
                  transition={{ delay: 0.32, type: 'spring', stiffness: 400, damping: 12 }}
                  className="absolute -bottom-3 left-1/2 -ml-3.5 grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-champagne to-or text-encre shadow-md ring-2 ring-white"
                >
                  <Lock className="h-3.5 w-3.5" strokeWidth={2.6} />
                </motion.span>
              </div>
            )}
          </div>
        </div>

        {/* 3. Ah ça non : impossible à attraper */}
        <motion.button
          ref={runnerRef}
          type="button"
          className="absolute left-0 top-0 min-h-12 whitespace-nowrap rounded-full border-2 border-houx/30 bg-white px-4 py-2.5 font-bold text-houx shadow-md"
          style={{ opacity: placed ? 1 : 0 }}
          initial={false}
          animate={runPos ?? { x: 0, y: 0 }}
          transition={placed && dodges > 0 ? { type: 'spring', stiffness: 700, damping: 26, mass: 0.6 } : { duration: 0 }}
          onPointerDown={blockAndFlee}
          onTouchStart={flee}
          onMouseEnter={flee}
          onClick={blockAndFlee}
        >
          Ah ça non 🙅‍♀️
        </motion.button>
      </div>

      <p className="mt-3 min-h-6 font-serif text-base italic text-framboise" aria-live="polite">
        <AnimatePresence mode="wait">
          {taunt && (
            <motion.span
              key={dodges >= 4 ? 'final' : dodges}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="inline-block"
            >
              {taunt}
            </motion.span>
          )}
        </AnimatePresence>
      </p>
    </div>
  )
}

function Victory({ completedAt, onReplay }: { completedAt?: string; onReplay: () => void }) {
  const date = new Date(completedAt ?? Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 16 }}
      className="mx-auto max-w-md text-center"
    >
      <motion.div
        animate={{ scale: [1, 1.18, 1], rotate: [0, -8, 8, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.8 }}
        className="text-7xl"
        aria-hidden
      >
        😘
      </motion.div>
      <h3 className="mt-3 font-script text-5xl leading-tight text-framboise">Bisou validé !</h3>
      <p className="mt-2 text-encre">Je savais que tu ne pourrais pas résister.</p>

      <div className="relative mt-5 overflow-hidden rounded-2xl border-2 border-dashed border-or/70 bg-gradient-to-br from-champagne via-white to-poudre px-5 py-6 shadow-inner">
        <span className="absolute -left-4 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-[#fffaf7]" aria-hidden />
        <span className="absolute -right-4 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-[#fffaf7]" aria-hidden />
        <p className="font-script text-2xl text-framboise">Bon pour</p>
        <p className="mt-1 font-serif text-2xl font-bold leading-snug text-houx">un gros bisou baveux sur la joue</p>
        <p className="mt-3 text-sm text-encre">À réclamer immédiatement. Ni échangeable, ni remboursable, ni refusable.</p>
        <p className="mt-3 text-xs font-semibold text-encre-doux">Accepté le {date}</p>
      </div>

      <button
        type="button"
        onClick={onReplay}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-or/60 bg-white/70 px-5 py-2 text-sm font-semibold text-encre-doux transition hover:bg-white"
      >
        <RotateCcw className="h-4 w-4" aria-hidden /> Rejouer le défi
      </button>
    </motion.div>
  )
}
