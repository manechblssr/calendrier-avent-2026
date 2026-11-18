import { motion } from 'motion/react'
import { Garland } from './Garland'

interface HeaderProps {
  onSecretUnlock: () => void
}

export function Header({ onSecretUnlock }: HeaderProps) {
  return (
    <header className="relative pt-16 pb-6 text-center sm:pt-20">
      <Garland onSecretUnlock={onSecretUnlock} />

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="font-serif text-lg italic text-encre-doux sm:text-xl"
      >
        Pour toi, mon amour
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ delay: 0.35, duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
        className="foil-text mx-auto px-2 font-script text-[clamp(3.4rem,13vw,7.5rem)] leading-[1.05]"
      >
        Calendrier de l'Avent
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="mx-auto mt-2 max-w-md px-4 text-base font-medium text-encre-doux sm:text-lg"
      >
        Une surprise t'attend chaque matin à{' '}6{' '}h{' '}30, du 1er au 24{' '}décembre.
      </motion.p>
    </header>
  )
}
