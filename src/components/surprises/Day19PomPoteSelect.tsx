import { useEffect, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'motion/react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { burstHearts } from '../../utils/effects'
import { notify } from '../../utils/notify'
import { readJSON, writeJSON } from '../../utils/storage'
import { CALENDAR_YEAR } from '../../utils/timeLock'
import type { InteractiveSurpriseProps } from './interactiveRegistry'
import { sfx } from '../../utils/sound'

interface PomPote {
  id: string
  src: string
  range: string
  flavors: string[]
  mystery?: boolean
}

const POMPOTES: PomPote[] = [
  { id: 'venus', src: 'pompotes/venus.webp', range: "Les P'tits Explorateurs", flavors: ['Pomme Banane Vanille', 'Sur Vénus'] },
  { id: 'abricot', src: 'pompotes/abricot.webp', range: 'Battle 2 Fruits', flavors: ['Pomme Abricot Pêche', 'Pomme Abricot Mirabelles'] },
  { id: 'framboise', src: 'pompotes/framboise.webp', range: 'Battle 2 Fruits', flavors: ['Pomme Framboise Mûre', 'Pomme Framboise Passion'] },
  { id: 'mystere', src: 'pompotes/mystere.webp', range: "Pom'Potes mystère", flavors: [], mystery: true },
]

/** Choix mémorisé dans le navigateur (pour que Manech sache quoi acheter). */
const CHOICE_KEY = `avent-${CALENDAR_YEAR}:day19-pompote`

const wrap = (i: number) => (i + POMPOTES.length) % POMPOTES.length

/**
 * Case 19 : choisir sa Pom'Potes comme on choisit un personnage de jeu vidéo.
 * Flèches gauche/droite (ou glisser du doigt), puis « Choisir celle-ci ».
 */
export function Day19PomPoteSelect({ onComplete }: InteractiveSurpriseProps) {
  const [saved, setSaved] = useState<string | null>(() => readJSON<string | null>(CHOICE_KEY, null))
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [justChosen, setJustChosen] = useState(false)

  const current = POMPOTES[index]
  const chosen = POMPOTES.find((p) => p.id === saved)

  const go = (delta: number) => {
    sfx('whoosh')
    setDirection(delta)
    setIndex((i) => wrap(i + delta))
  }

  // Flèches du clavier (ordinateur)
  useEffect(() => {
    if (chosen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [chosen])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50) go(1)
    else if (info.offset.x > 50) go(-1)
  }

  const choose = () => {
    writeJSON(CHOICE_KEY, current.id)
    setSaved(current.id)
    sfx('fanfare')
    setJustChosen(true)
    notify('case19-pompote', { range: current.range, flavors: current.flavors.join(' / '), mystery: current.mystery === true })
    onComplete()
    burstHearts({ x: 0.5, y: 0.45 })
  }

  const change = () => {
    setSaved(null)
    setJustChosen(false)
    const i = POMPOTES.findIndex((p) => p.id === saved)
    if (i >= 0) setIndex(i)
  }

  if (chosen) return <Chosen item={chosen} animated={justChosen} onChange={change} />

  const prev = POMPOTES[wrap(index - 1)]
  const next = POMPOTES[wrap(index + 1)]

  return (
    <div className="pompote-stage relative mx-auto max-w-md overflow-hidden rounded-3xl px-3 pb-5 pt-4 text-center">
      <p className="text-xs font-semibold text-encre-doux">
        {index + 1} / {POMPOTES.length}
      </p>

      {/* Sélecteur */}
      <div className="relative mt-2 h-[270px]">
        {/* Voisines, en retrait */}
        <img src={prev.src} alt="" aria-hidden className="pompote-img pointer-events-none absolute left-[-46px] top-[62px] w-[120px] opacity-40 blur-[1px]" />
        <img src={next.src} alt="" aria-hidden className="pompote-img pointer-events-none absolute right-[-46px] top-[62px] w-[120px] opacity-40 blur-[1px]" />

        {/* Socle lumineux */}
        <div className="pompote-podium pointer-events-none absolute bottom-1 left-1/2 h-10 w-52 -translate-x-1/2 rounded-[50%]" />
        <div className="pompote-spotlight pointer-events-none absolute left-1/2 top-0 h-full w-60 -translate-x-1/2" />

        <AnimatePresence mode="popLayout" custom={direction} initial={false}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d * 160, opacity: 0, scale: 0.7, rotateY: d * 50 }),
              center: { x: 0, opacity: 1, scale: 1, rotateY: 0 },
              exit: (d: number) => ({ x: d * -160, opacity: 0, scale: 0.7, rotateY: d * -50 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            onDragEnd={onDragEnd}
            className="absolute left-1/2 top-2 -ml-[105px] w-[210px] cursor-grab touch-pan-y"
            style={{ transformPerspective: 800 }}
          >
            <motion.img
              src={current.src}
              alt={current.mystery ? "Pom'Potes mystère" : `Pom'Potes ${current.range}`}
              draggable={false}
              className={`pompote-img w-full ${current.mystery ? 'pompote-mystery' : ''}`}
              animate={current.mystery ? { rotate: [0, -3, 3, -2, 2, 0], y: [0, -6, 0] } : { y: [0, -6, 0] }}
              transition={{ duration: current.mystery ? 1.6 : 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Flèches */}
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Pom'Potes précédente"
          className="pompote-arrow absolute left-0 top-[105px] grid h-12 w-12 place-items-center rounded-full"
        >
          <ChevronLeft className="h-7 w-7" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Pom'Potes suivante"
          className="pompote-arrow absolute right-0 top-[105px] grid h-12 w-12 place-items-center rounded-full"
        >
          <ChevronRight className="h-7 w-7" aria-hidden />
        </button>
      </div>

      {/* Plaque du « personnage » */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="mt-2 min-h-[92px]"
        >
          <p className="font-serif text-xl font-bold text-houx">{current.range}</p>
          {current.mystery ? (
            <motion.p
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="pompote-warning mx-auto mt-2 inline-block rounded-lg px-3 py-1.5 text-sm font-extrabold"
            >
              ⚠️ Attention, c'est spécial
            </motion.p>
          ) : (
            <ul className="mt-1 space-y-0.5 text-sm font-semibold text-encre-doux">
              {current.flavors.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Points */}
      <div className="mt-1 flex justify-center gap-1.5" aria-hidden>
        {POMPOTES.map((p, i) => (
          <span key={p.id} className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-framboise' : 'w-2 bg-encre/20'}`} />
        ))}
      </div>

      <motion.button
        type="button"
        onClick={choose}
        whileTap={{ scale: 0.95 }}
        className="relative mt-4 min-h-14 overflow-hidden rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-8 py-3 font-bold text-white shadow-[0_10px_24px_-8px_rgba(231,84,128,0.8)] ring-2 ring-or/70"
      >
        <span className="relative z-10">Choisir celle-ci</span>
        <span className="kiss-shine" aria-hidden />
      </motion.button>
    </div>
  )
}

/** Écran « choix validé ». */
function Chosen({ item, animated, onChange }: { item: PomPote; animated: boolean; onChange: () => void }) {
  return (
    <div className="pompote-stage relative mx-auto max-w-md overflow-hidden rounded-3xl px-4 pb-5 pt-5 text-center">
      <motion.p
        initial={animated ? { scale: 0.3, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 12 }}
        className="font-script text-5xl leading-tight text-framboise"
      >
        Choix validé !
      </motion.p>

      <motion.img
        src={item.src}
        alt=""
        className={`pompote-img mx-auto mt-3 w-[200px] ${item.mystery ? 'pompote-mystery' : ''}`}
        initial={animated ? { scale: 0.3, rotate: -20, y: 40 } : false}
        animate={{ scale: [null, 1.15, 0.95, 1], rotate: [null, 10, -4, 0], y: [null, -20, 4, 0] }}
        transition={{ duration: animated ? 1 : 0, ease: 'easeOut' }}
      />

      <p className="mt-3 text-sm font-semibold text-encre-doux">Tu as choisi</p>
      <p className="font-serif text-xl font-bold text-houx">{item.range}</p>
      {item.mystery ? (
        <p className="pompote-warning mx-auto mt-2 inline-block rounded-lg px-3 py-1.5 text-sm font-extrabold">⚠️ Attention, c'est spécial</p>
      ) : (
        <p className="mt-1 text-sm font-semibold text-encre-doux">{item.flavors.join(' · ')}</p>
      )}

      <button
        type="button"
        onClick={onChange}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-or/60 bg-white/80 px-5 py-2 text-sm font-semibold text-encre-doux"
      >
        <RotateCcw className="h-4 w-4" aria-hidden /> Changer mon choix
      </button>
    </div>
  )
}
