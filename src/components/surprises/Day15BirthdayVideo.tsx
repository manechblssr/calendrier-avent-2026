import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { burstHearts } from '../../utils/effects'
import { duckMusic, sfx } from '../../utils/sound'
import { notify } from '../../utils/notify'
import type { InteractiveSurpriseProps } from './interactiveRegistry'

const VIDEO_SRC = 'media/boite-a-souvenirs.mp4'
const VIDEO_TITLE = "L'énorme boîte à souvenirs de Margot"

type Step = 'warning' | 'sure' | 'video' | 'later'

/**
 * Case 15 : son cadeau d'anniversaire (une vidéo), protégé par deux confirmations.
 * Un « non » à n'importe quelle étape : « La prochaine fois je viens avec… ».
 * La vidéo démarre toute seule au dernier « Oui ».
 */
export function Day15BirthdayVideo({ completedAt, onComplete }: InteractiveSurpriseProps) {
  const [step, setStep] = useState<Step>(completedAt ? 'video' : 'warning')
  const videoRef = useRef<HTMLVideoElement>(null)

  /**
   * Lance la vidéo. Appelé pendant le toucher sur « Oui » : Safari iOS n'autorise
   * la lecture avec le son que dans un geste. Si c'est refusé, on lance sans le son.
   */
  const startVideo = () => {
    const v = videoRef.current
    if (!v) return
    duckMusic(true)
    v.play().catch(() => {
      v.muted = true
      v.play().catch(() => {})
    })
  }

  // Case déjà vue : la vidéo repart dès l'ouverture ; la musique revient à la fermeture
  useEffect(() => {
    if (completedAt) startVideo()
    return () => duckMusic(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const no = () => {
    sfx('bonk')
    setStep('later')
  }

  const yes = () => {
    sfx('tap')
    if (step === 'warning') return setStep('sure')
    // La vidéo est affichée immédiatement (flushSync) pour démarrer dans le même toucher
    flushSync(() => setStep('video'))
    startVideo()
    onComplete()
    notify('case15-anniversaire')
    window.setTimeout(() => burstHearts({ x: 0.5, y: 0.4 }), 150)
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <AnimatePresence mode="wait">
        {(step === 'warning' || step === 'sure') && (
          <motion.div
            key={step}
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="bday-warning rounded-3xl px-5 py-6"
          >
            <motion.div
              animate={{ rotate: [0, -10, 10, -6, 6, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.2 }}
              className="mx-auto mb-3 text-5xl"
              aria-hidden
            >
              {step === 'warning' ? '🎂' : '🥺'}
            </motion.div>
            {step === 'warning' ? (
              <>
                <p className="text-xs font-bold text-houx">⚠️ Attention</p>
                <p className="mt-2 font-serif text-xl font-bold leading-snug text-encre">
                  Ceci est ton cadeau d'anniversaire. Veux-tu vraiment le voir maintenant ?
                </p>
              </>
            ) : (
              <p className="font-serif text-2xl font-bold italic leading-snug text-houx">Es-tu sûre, mon cœur ?</p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                onClick={no}
                whileTap={{ scale: 0.95 }}
                className="min-h-12 rounded-full border-2 border-or/60 bg-white/90 px-4 py-2.5 font-bold text-encre-doux"
              >
                Non
              </motion.button>
              <motion.button
                type="button"
                onClick={yes}
                whileTap={{ scale: 0.95 }}
                className="min-h-12 rounded-full bg-gradient-to-r from-bonbon via-framboise to-houx px-4 py-2.5 font-bold text-white shadow-md ring-2 ring-or/60"
              >
                Oui
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 'later' && (
          <motion.div
            key="later"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 16 }}
            className="py-6"
          >
            <motion.div
              animate={{ scale: [1, 1.18, 1] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="mb-3 text-5xl"
              aria-hidden
            >
              💗
            </motion.div>
            <p className="font-serif text-2xl font-bold italic leading-snug text-houx">
              La prochaine fois, je viens avec. Prépare-toi, mon amour !
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hors de la transition : montée tout de suite, pour démarrer dans le toucher */}
      {step === 'video' && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        >
          <h3 className="font-script text-4xl leading-tight text-framboise">{VIDEO_TITLE}</h3>
          <div className="bday-frame mx-auto mt-4 overflow-hidden rounded-2xl">
            <video
              ref={videoRef}
              src={VIDEO_SRC}
              controls
              playsInline
              preload="auto"
              onPlay={() => duckMusic(true)}
              onPause={() => duckMusic(false)}
              onEnded={() => duckMusic(false)}
              className="block max-h-[60dvh] w-full bg-black"
            />
          </div>
        </motion.div>
      )}
    </div>
  )
}
