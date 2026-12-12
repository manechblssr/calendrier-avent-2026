import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { burstHearts } from '../../utils/effects'
import { notify } from '../../utils/notify'
import { prefersReducedMotion } from '../../utils/motionPreference'
import type { InteractiveSurpriseProps } from './interactiveRegistry'
import { sfx } from '../../utils/sound'

/** Un tableau emballé : ce qui change d'une case à l'autre. */
interface PaintingGiftConfig {
  src: string
  title: string
  /** Taille du paquet (au format du tableau), en px */
  width: number
  height: number
  intro: string
  waitingText: string
  /** Demande « Es-tu sûre ? » avant d'ouvrir */
  confirm?: boolean
  events: { open: string; wait: string }
}

type Phase = 'wrapped' | 'waiting' | 'confirm' | 'unwrapping' | 'revealed'

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/** Case 5 : le tableau « Manech 3 ans ». */
export function Day5PaintingGift(props: InteractiveSurpriseProps) {
  return (
    <PaintingGift
      {...props}
      config={{
        src: 'photos/tableau-manech-3-ans.jpg',
        title: 'Manech 3 ans',
        width: 190,
        height: 285,
        intro: "Un cadeau t'attend. Tu l'ouvres maintenant, ou on attend de se voir ?",
        waitingText: "D'accord, on l'ouvrira ensemble. Il t'attend sagement… enfin, presque.",
        events: { open: 'case5-tableau-ouvert', wait: 'case5-attendre' },
      }}
    />
  )
}

/** Case 24 : le tableau « L'ange aux marguerites », avec une confirmation. */
export function Day24AngelPainting(props: InteractiveSurpriseProps) {
  return (
    <PaintingGift
      {...props}
      config={{
        src: 'photos/tableau-ange-aux-marguerites.jpg',
        title: "L'ange aux marguerites",
        width: 210,
        height: 280,
        intro: "Un dernier cadeau t'attend. Tu veux le voir maintenant, ou attendre qu'on se voie ?",
        waitingText: "D'accord, on le découvrira ensemble. Il t'attend sagement… enfin, presque.",
        confirm: true,
        events: { open: 'case24-tableau-ouvert', wait: 'case24-attendre' },
      }}
    />
  )
}

/**
 * Un cadeau emballé au format du tableau, qui tremble.
 * « Attendre qu'on se voie » → il reste emballé ; « Ouvrir maintenant » →
 * (« Es-tu sûre ? » si demandé) déballage, puis le tableau surgit dans son cadre doré.
 */
function PaintingGift({ completedAt, onComplete, config }: InteractiveSurpriseProps & { config: PaintingGiftConfig }) {
  const { src: PAINTING_SRC, title: PAINTING_TITLE } = config
  const [phase, setPhase] = useState<Phase>(completedAt ? 'revealed' : 'wrapped')
  const [animateReveal, setAnimateReveal] = useState(false)
  const [scope, animate] = useAnimate<HTMLDivElement>()

  // Précharge le tableau pendant que le cadeau tremble : il est prêt au moment du déballage
  useEffect(() => {
    const img = new Image()
    img.src = PAINTING_SRC
  }, [PAINTING_SRC])

  const askOpen = () => {
    if (config.confirm) {
      sfx('tap')
      setPhase('confirm')
    } else void unwrap()
  }

  const wait_ = () => {
    notify(config.events.wait)
    setPhase('waiting')
  }

  const unwrap = async () => {
    if (phase === 'unwrapping') return
    notify(config.events.open)
    setPhase('unwrapping')
    if (!prefersReducedMotion()) {
      await wait(30)
      // Le nœud s'envole, les rubans glissent, puis le papier se déchire en deux
      sfx('whoosh')
      await animate('.gift-bow', { y: -170, rotate: 240, scale: 0.6, opacity: 0 }, { duration: 0.7, ease: [0.4, 0, 0.6, 1] })
      await Promise.all([
        animate('.gift-ribbon-v', { scaleY: 0, opacity: 0 }, { duration: 0.35, ease: 'easeIn' }),
        animate('.gift-ribbon-h', { scaleX: 0, opacity: 0 }, { duration: 0.35, ease: 'easeIn' }),
      ])
      void animate('.gift-edge', { opacity: 0 }, { duration: 0.4 })
      sfx('tear')
      void animate('.gift-flash', { opacity: [0, 1, 0], scale: [0.4, 2.4] }, { duration: 0.7 })
      await Promise.all([
        animate('.gift-left', { x: -200, y: 60, rotate: -45, opacity: 0 }, { duration: 0.65, ease: 'easeIn' }),
        animate('.gift-right', { x: 200, y: 60, rotate: 45, opacity: 0 }, { duration: 0.65, ease: 'easeIn' }),
      ])
    }
    sfx('fanfare')
    setAnimateReveal(true)
    setPhase('revealed')
    onComplete()
    burstHearts({ x: 0.5, y: 0.45 })
    window.setTimeout(() => burstHearts({ x: 0.5, y: 0.35 }), 900)
  }

  return (
    <div className="relative mx-auto max-w-md text-center">
      <AnimatePresence mode="wait">
        {phase !== 'revealed' ? (
          <motion.div key="gift" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <p className={phase === 'confirm' ? 'font-serif text-2xl font-bold italic text-houx' : 'text-encre-doux'}>
              {phase === 'waiting' ? config.waitingText : phase === 'confirm' ? 'Es-tu sûre ?' : config.intro}
            </p>

            {/* Le cadeau : un paquet plat, au format du tableau (portrait 2:3) */}
            <div ref={scope} className="relative mx-auto mt-6" style={{ width: config.width, height: config.height }}>
              <div className={`gift-wrap absolute inset-0 ${phase === 'unwrapping' ? '' : 'gift-shake'}`}>
                <div className="gift-flash pointer-events-none absolute left-1/2 top-1/2 -ml-[130px] -mt-[130px] h-[260px] w-[260px] rounded-full" style={{ opacity: 0 }} />
                {/* Épaisseur du châssis, visible sur le côté */}
                <div className="gift-edge absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-md" />
                <div className="gift-left gift-paper gift-canvas absolute inset-y-0 left-0 w-1/2 rounded-l-md" />
                <div className="gift-right gift-paper gift-canvas absolute inset-y-0 right-0 w-1/2 rounded-r-md" />
                <span className="gift-ribbon-v gift-ribbon absolute inset-y-0 left-1/2 -ml-[13px] w-[26px]" />
                <span className="gift-ribbon-h gift-ribbon absolute left-0 top-[38%] h-[24px] w-full" />
                <svg viewBox="0 0 120 70" className="gift-bow absolute left-1/2 top-[38%] -ml-[56px] -mt-[48px] w-[112px]" aria-hidden>
                  <path d="M60 46C46 16 12 6 8 24c-4 17 22 24 52 22zM60 46C74 16 108 6 112 24c4 17-22 24-52 22z" fill="#e0b54a" stroke="#9a7420" strokeWidth="2" />
                  <path d="M56 46l-14 22 10-3 6 6zM64 46l14 22-10-3-6 6z" fill="#d4a63a" stroke="#9a7420" strokeWidth="1.5" />
                  <ellipse cx="60" cy="46" rx="10" ry="8" fill="#f0cc6a" stroke="#9a7420" strokeWidth="2" />
                  <path d="M20 18c10 0 22 8 30 20M100 18c-10 0-22 8-30 20" stroke="rgba(255,255,255,.7)" strokeWidth="3" fill="none" />
                </svg>
              </div>
            </div>

            {/* Les deux choix */}
            {phase !== 'unwrapping' && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 grid gap-3"
              >
                <motion.button
                  type="button"
                  onClick={phase === 'confirm' ? () => void unwrap() : askOpen}
                  whileTap={{ scale: 0.95 }}
                  className="relative min-h-14 overflow-hidden rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-6 py-3 font-bold text-white shadow-[0_10px_24px_-8px_rgba(231,84,128,0.8)] ring-2 ring-or/70"
                >
                  <span className="relative z-10">{phase === 'confirm' ? 'Oui, je l’ouvre' : phase === 'waiting' ? 'Finalement, je l’ouvre' : 'Ouvrir maintenant'}</span>
                  <span className="kiss-shine" aria-hidden />
                </motion.button>
                {(phase === 'wrapped' || phase === 'confirm') && (
                  <button
                    type="button"
                    onClick={wait_}
                    className="min-h-12 rounded-full border-2 border-or/60 bg-white/80 px-6 py-2.5 font-bold text-encre-doux"
                  >
                    {phase === 'confirm' ? "Non, j'attends qu'on se voie" : "Attendre qu'on se voie"}
                  </button>
                )}
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="painting" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Painting animated={animateReveal} src={PAINTING_SRC} title={PAINTING_TITLE} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Le tableau dans son cadre doré : il surgit, s'agite, rebondit puis se pose au centre. */
function Painting({ animated, src: PAINTING_SRC, title: PAINTING_TITLE }: { animated: boolean; src: string; title: string }) {
  const reduced = prefersReducedMotion()
  const dynamic = animated && !reduced
  return (
    <motion.figure
      className="mx-auto w-[78%] max-w-[280px]"
      initial={dynamic ? { scale: 0.2, rotate: -30, y: 80, opacity: 0 } : animated ? { opacity: 0 } : false}
      animate={
        dynamic
          ? {
              scale: [0.2, 1.18, 0.9, 1.06, 0.97, 1.02, 1],
              rotate: [-30, 16, -12, 8, -5, 2, 0],
              y: [80, -46, 14, -22, 6, -6, 0],
              x: [0, 0, -10, 10, -6, 3, 0],
              opacity: [0, 1, 1, 1, 1, 1, 1],
            }
          : { opacity: 1 }
      }
      transition={dynamic ? { duration: 2.3, times: [0, 0.22, 0.4, 0.56, 0.72, 0.86, 1], ease: 'easeOut' } : { duration: 0.4 }}
    >
      <div className="painting-frame">
        <div className="painting-mat">
          <img src={PAINTING_SRC} alt={`Tableau « ${PAINTING_TITLE} »`} className="block h-auto w-full" />
        </div>
      </div>
      <figcaption className="painting-plaque mx-auto mt-4 inline-block rounded-md px-4 py-1.5 font-serif text-base font-bold italic">
        {PAINTING_TITLE}
      </figcaption>
    </motion.figure>
  )
}
