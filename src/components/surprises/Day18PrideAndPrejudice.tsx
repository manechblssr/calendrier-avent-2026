import { useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'motion/react'
import { Heart, Star } from 'lucide-react'
import { burstHearts } from '../../utils/effects'
import type { InteractiveSurpriseProps } from './interactiveRegistry'

/**
 * Photo de la vraie jaquette du DVD (optionnelle).
 * Dépose l'image dans `public/media/pride-and-prejudice-dvd.jpg` :
 * elle remplace automatiquement la pochette dessinée.
 */
const DVD_COVER_SRC = 'media/pride-and-prejudice-dvd.jpg'

/**
 * Case 18 : soirée film Pride & Prejudice, dans le canapé.
 * Un DVD qui sort de sa pochette et tourne, deux billets en éventail
 * et un tampon « VALIDÉ ♥ » à apposer.
 */
export function Day18PrideAndPrejudice({ completedAt, onComplete }: InteractiveSurpriseProps) {
  const [validatedAt, setValidatedAt] = useState<string | undefined>(completedAt)
  // Les tampons ne s'animent que lors de la validation, pas à la réouverture
  const [justValidated, setJustValidated] = useState(false)

  const validate = () => {
    const now = new Date().toISOString()
    setValidatedAt(now)
    setJustValidated(true)
    onComplete()
    window.setTimeout(() => burstHearts({ x: 0.5, y: 0.55 }), 350)
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <p className="text-encre-doux">Le soir de ton choix, on éteint tout, on se blottit dans le canapé sous le plaid… et on regarde notre classique.</p>

      <DvdStage />

      <div className="relative mx-auto mt-2 flex w-full max-w-[320px] flex-col items-center">
        <Ticket index={0} recipient="Pour toi" validated={Boolean(validatedAt)} animateStamp={justValidated} />
        <Ticket index={1} recipient="Pour moi" validated={Boolean(validatedAt)} animateStamp={justValidated} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6 }}
        className="relative mx-auto mt-6 rounded-2xl border-2 border-or/70 bg-gradient-to-br from-champagne via-[#fffaf0] to-champagne px-5 pb-4 pt-5 text-left shadow-[inset_0_0_0_4px_rgba(255,255,255,0.7)]"
      >
        <span className="absolute -top-3 left-4 rounded-full bg-gradient-to-r from-or to-[#c99a3a] px-3 py-0.5 text-xs font-bold text-white shadow">
          Conditions
        </span>
        <p className="font-serif text-[1.02rem] italic leading-relaxed text-encre">
          Les 2 billets sont valables <strong className="not-italic text-houx">1 seule fois</strong>… mais le film est inclus{' '}
          <strong className="not-italic text-houx">autant de fois que tu voudras</strong> !
        </p>
      </motion.div>

      <div className="mt-6">
        {!validatedAt && <p className="mb-3 text-sm text-encre-doux">Valables quand tu veux : appuie le soir où tu as envie de le regarder.</p>}
        {validatedAt ? (
          <motion.p
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="font-serif text-lg italic text-framboise"
          >
            Billets utilisés le{' '}
            {new Date(validatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}. Le canapé t'attend !
          </motion.p>
        ) : (
          <motion.button
            type="button"
            onClick={validate}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8 }}
            className="relative min-h-14 overflow-hidden whitespace-nowrap rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-5 py-3 text-[15px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(231,84,128,0.8)] ring-2 ring-or/70"
          >
            <span className="relative z-10">Utiliser mes 2 billets</span>
            <span className="kiss-shine" aria-hidden />
          </motion.button>
        )}
      </div>
    </div>
  )
}

/* ─── DVD ─────────────────────────────────────────────────── */

interface Spark {
  id: number
  angle: number
  distance: number
  kind: 'heart' | 'star'
}

const BASE_SPEED = 72 // degrés par seconde
const BOOST_SPEED = 900

function DvdStage() {
  const reduced = useReducedMotion()
  const [coverOk, setCoverOk] = useState(true)
  const rotate = useMotionValue(0)
  const speed = useRef(BASE_SPEED)
  const [sparks, setSparks] = useState<Spark[]>([])
  const sparkId = useRef(0)
  const spinning = useRef(false)

  // Rotation continue pilotée par une motion value : seul `transform` bouge
  useAnimationFrame((_, delta) => {
    if (!spinning.current) return
    const target = reduced ? 12 : BASE_SPEED
    // Retour progressif à la vitesse de croisière après un tapotement
    speed.current += (target - speed.current) * Math.min(1, delta / 600)
    rotate.set((rotate.get() + (speed.current * delta) / 1000) % 360)
  })

  const tap = () => {
    speed.current = reduced ? 120 : BOOST_SPEED
    const fresh: Spark[] = Array.from({ length: 7 }, (_, i) => ({
      id: ++sparkId.current,
      angle: (i / 7) * Math.PI * 2 + Math.random() * 0.5,
      distance: 95 + Math.random() * 40,
      kind: i % 2 ? 'star' : 'heart',
    }))
    setSparks((s) => [...s, ...fresh])
    window.setTimeout(() => setSparks((s) => s.filter((p) => !fresh.includes(p))), 1100)
  }

  return (
    <div className="relative mx-auto mt-4 h-[210px] w-full max-w-[320px]" aria-label="DVD du film Pride & Prejudice">
      {/* Le disque : glisse hors de la pochette puis tourne */}
      <motion.div
        className="absolute left-1/2 top-1/2 h-[180px] w-[180px]"
        style={{ marginLeft: -90, marginTop: -90 }}
        initial={{ x: -70, opacity: 0.9 }}
        animate={{ x: 42 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 70, damping: 13 }}
        onAnimationComplete={() => {
          spinning.current = true
        }}
      >
        <motion.button
          type="button"
          onPointerDown={tap}
          aria-label="Faire tourner le DVD plus vite"
          className="dvd relative h-full w-full rounded-full"
          style={{ rotate }}
        >
          <svg viewBox="0 0 180 180" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <path id="dvd-arc-top" d="M 90 90 m -64 0 a 64 64 0 1 1 128 0" />
              <path id="dvd-arc-bottom" d="M 90 90 m -70 0 a 70 70 0 0 0 140 0" />
            </defs>
            <text className="dvd-title" fontSize="15">
              <textPath href="#dvd-arc-top" startOffset="50%" textAnchor="middle">
                Pride &amp; Prejudice
              </textPath>
            </text>
            <text className="dvd-subtitle" fontSize="10">
              <textPath href="#dvd-arc-bottom" startOffset="50%" textAnchor="middle">
                Jane Austen — 2005
              </textPath>
            </text>
          </svg>
        </motion.button>

        {/* Cœurs et étoiles libérés au tapotement */}
        <AnimatePresence>
          {sparks.map((s) => (
            <motion.span
              key={s.id}
              className="pointer-events-none absolute left-1/2 top-1/2 -ml-2.5 -mt-2.5"
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{ x: Math.cos(s.angle) * s.distance, y: Math.sin(s.angle) * s.distance, scale: 1, opacity: 0, rotate: 90 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1, ease: 'easeOut' }}
            >
              {s.kind === 'heart' ? (
                <Heart className="h-5 w-5 fill-framboise text-framboise" />
              ) : (
                <Star className="h-5 w-5 fill-or text-or" />
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* La pochette, devant le disque */}
      <motion.div
        className="dvd-sleeve absolute left-1/2 top-1/2 flex h-[176px] w-[132px] flex-col items-center justify-center overflow-hidden rounded-xl px-3 text-center"
        style={{ marginLeft: -132, marginTop: -88 }}
        initial={{ opacity: 0, x: -20, rotate: -6 }}
        animate={{ opacity: 1, x: -18, rotate: -4 }}
        transition={{ type: 'spring', stiffness: 160, damping: 16 }}
      >
        {coverOk ? (
          <img
            src={DVD_COVER_SRC}
            alt="Jaquette du DVD Pride & Prejudice"
            className="absolute inset-0 h-full w-full object-cover"
            onError={() => setCoverOk(false)}
          />
        ) : (
          <>
            <span className="text-[9px] font-bold text-encre-doux">Keira Knightley</span>
            <span className="text-[9px] font-bold text-encre-doux">Matthew Macfadyen</span>
            <span className="mt-2 font-serif text-[1.45rem] font-bold leading-[1.05] text-houx">
              Pride
              <br />
              <span className="font-script text-[1.6rem] font-normal text-or">&amp;</span>
              <br />
              Prejudice
            </span>
            <span className="mt-2 text-[9px] font-semibold text-encre-doux">D'après Jane Austen</span>
            <span className="mt-1.5 rounded-sm border border-encre/30 px-1 text-[9px] font-bold text-encre">DVD</span>
          </>
        )}
      </motion.div>

      <p className="pointer-events-none absolute -bottom-1 right-1 text-[11px] font-semibold text-encre-doux">Tapote le DVD</p>
    </div>
  )
}

/* ─── Billets ─────────────────────────────────────────────── */

interface TicketProps {
  index: 0 | 1
  recipient: string
  validated: boolean
  animateStamp: boolean
}

function Ticket({ index, recipient, validated, animateStamp }: TicketProps) {
  const tilt = index === 0 ? -4 : 3.5
  return (
    // Entrée en éventail (ressort), puis léger flottement continu
    <motion.div
      className={`relative w-full ${index === 1 ? '-mt-1' : ''}`}
      style={{ zIndex: index + 1 }}
      initial={{ opacity: 0, y: 80, rotate: index === 0 ? -20 : 20, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, rotate: tilt, scale: 1 }}
      transition={{ delay: 0.9 + index * 0.35, type: 'spring', stiffness: 220, damping: 14 }}
    >
      <motion.div
        animate={{ y: [0, index === 0 ? -4 : 4, 0] }}
        transition={{ duration: 3.2 + index * 0.6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="ticket flex text-left"
      >
        <div className="flex-1 py-3 pl-5 pr-3">
          <p className="text-[10px] font-bold text-or">Billet {index + 1}/2 ({recipient})</p>
          <p className="mt-0.5 font-serif text-[0.95rem] font-bold leading-tight text-houx">Soirée film en amoureux</p>
          <p className="font-script text-2xl leading-tight text-framboise">Pride &amp; Prejudice</p>
          <p className="mt-1 text-[11px] font-semibold text-encre-doux">Place : le canapé, sous le plaid</p>
        </div>
        <div className="ticket-stub flex w-[62px] flex-col items-center justify-center gap-1 pr-2">
          <span className="font-serif text-xl font-bold text-houx">{index + 1}/2</span>
          <Heart className="h-4 w-4 fill-bonbon text-bonbon" aria-hidden />
        </div>

        {validated && (
          <motion.span
            className="ticket-stamp absolute right-14 top-1/2 -mt-5"
            initial={animateStamp ? { scale: 2.6, opacity: 0, rotate: -35 } : false}
            animate={{ scale: 1, opacity: 0.92, rotate: -14 }}
            transition={{ delay: index * 0.25, type: 'spring', stiffness: 420, damping: 16 }}
          >
            VALIDÉ ♥
          </motion.span>
        )}
      </motion.div>
    </motion.div>
  )
}
