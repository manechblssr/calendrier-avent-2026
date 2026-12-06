import { useEffect, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import type { InteractiveSurpriseProps } from './interactiveRegistry'
import { sfx } from '../../utils/sound'

/** Les 30 choses qui font penser à elle (texte de Manech). */
const THINGS: { text: string }[] = [
  { text: 'Le soleil' },
  { text: 'La marguerite' },
  { text: 'Shelly dans Brawl Stars' },
  { text: 'Le mode clair du téléphone' },
  { text: 'Le stylo Bic' },
  { text: 'Le sourire' },
  { text: 'Le RER' },
  { text: 'Le Vésinet-Centre' },
  { text: 'Le Marais / place des Vosges' },
  { text: 'Les gâteaux Milka' },
  { text: 'Le BAFA (of course)' },
  { text: 'Un manteau' },
  { text: 'Une enceinte JBL' },
  { text: 'ChatGPT' },
  { text: 'La Chine' },
  { text: 'Quand ma sœur égorge sans pitié des carottes' },
  { text: 'Les gilets fins à boutons' },
  { text: 'Le jambon' },
  { text: "Quand j'accomplis quelque chose" },
  { text: 'Peindre' },
  { text: 'Un banc' },
  { text: 'Saint-Germain-en-Laye' },
  { text: 'La marguerita' },
  { text: 'Le 18' },
  { text: 'Le 15' },
  { text: "Les pulls que je t'ai prêtés" },
  { text: 'Un plaid' },
  { text: 'Théo James' },
  { text: 'Lolirock / Carmen / Barbie' },
  { text: 'La Normandie (Hauteville, Coutainville…)' },
]

/**
 * Case 9 : « 30 choses qui me font penser à toi ».
 * Un carnet dont les lignes s'écrivent une à une ; toucher une ligne y pose un cœur.
 */
export function Day7ThirtyThings({ onComplete }: InteractiveSurpriseProps) {
  const [hearts, setHearts] = useState<Set<number>>(new Set())

  useEffect(() => {
    onComplete()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = (i: number) => {
    sfx('tap')
    setHearts((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  return (
    <div className="mx-auto max-w-md">
      {/* Grand « 30 » qui compte */}
      <div className="text-center">
        <CountTo30 />
        <p className="-mt-1 font-script text-3xl leading-tight text-framboise">choses qui me font penser à toi</p>
        <p className="mt-2 text-xs font-semibold text-encre-doux">
          {hearts.size > 0 ? `${hearts.size} ${hearts.size > 1 ? 'cœurs posés' : 'cœur posé'}` : 'Touche une ligne pour y poser un cœur'}
        </p>
      </div>

      {/* Le carnet */}
      <ol className="notebook mt-4 rounded-2xl py-3 pl-12 pr-3 text-left">
        {THINGS.map((t, i) => {
          const on = hearts.has(i)
          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -24, rotate: -2 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 + i * 0.06 }}
              className="relative"
            >
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-pressed={on}
                className="flex min-h-11 w-full items-center gap-2.5 py-1.5 text-left"
              >
                <span className="absolute -left-10 w-7 text-right font-serif text-sm font-bold italic text-or">{i + 1}</span>
                <span className="flex-1 font-serif text-[1.02rem] leading-snug text-encre">{t.text}</span>
                <motion.span
                  initial={false}
                  animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0, rotate: on ? 0 : -40 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                  className="text-lg text-framboise"
                  aria-hidden
                >
                  ♥
                </motion.span>
              </button>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}

function CountTo30() {
  const value = useMotionValue(0)
  const shown = useTransform(value, (v) => Math.round(v).toString())
  useEffect(() => {
    const controls = animate(value, 30, { duration: 1.4, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 })
    return () => controls.stop()
  }, [value])
  return (
    <motion.p
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 12 }}
      className="font-serif text-7xl font-bold leading-none text-houx"
    >
      {shown}
    </motion.p>
  )
}
