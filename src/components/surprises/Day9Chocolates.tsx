import { useState } from 'react'
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { prefersReducedMotion } from '../../utils/motionPreference'
import type { InteractiveSurpriseProps } from './interactiveRegistry'
import { sfx } from '../../utils/sound'

const BOX_SRC = 'chocolats/ours-guimauve.webp'

/**
 * Case 9 : la boîte d'ours en guimauve.
 * Si elle touche la boîte, celle-ci tremble : « Ah non non non… ».
 */
export function Day9Chocolates(_: InteractiveSurpriseProps) {
  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const [tries, setTries] = useState(0)

  const shake = () => {
    sfx('rattle')
    setTries((n) => n + 1)
    if (prefersReducedMotion() || !scope.current) return
    void animate(
      scope.current,
      { rotate: [0, -7, 7, -6, 6, -4, 4, -2, 0], x: [0, -10, 10, -8, 8, -5, 5, -2, 0], scale: [1, 1.04, 1.04, 1] },
      { duration: 0.6, ease: 'easeInOut' },
    )
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="relative pt-14">
        {/* Bulle « ah non non non » */}
        <AnimatePresence>
          {tries > 0 && (
            <motion.div
              key={tries}
              initial={{ opacity: 0, scale: 0.4, y: 14, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: [-6, 4, -2, 0] }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 14 }}
              className="choco-bubble absolute left-1/2 top-0 z-10 w-[86%] -translate-x-1/2 rounded-2xl px-4 py-2.5 font-serif text-[1.05rem] font-bold italic text-houx"
              role="status"
            >
              Ah non non non, tu peux pas les manger maintenant !
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          ref={scope}
          type="button"
          onClick={shake}
          aria-label="Boîte d'ours en guimauve"
          className="relative mx-auto block w-[88%] max-w-[330px]"
          initial={{ y: 30, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        >
          <img src={BOX_SRC} alt="Boîte d'ours en guimauve au chocolat au lait" className="choco-box w-full" draggable={false} />
        </motion.button>
      </div>
    </div>
  )
}
