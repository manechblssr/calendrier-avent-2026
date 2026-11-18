import { motion } from 'motion/react'
import { Garland } from './Garland'

interface HeaderProps {
  onSecretUnlock: () => void
}

export function Header({ onSecretUnlock }: HeaderProps) {
  return (
    <header className="safe-header relative pb-6 text-center">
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
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
        className="foil-text mx-auto px-2 font-script text-[clamp(3.4rem,13vw,7.5rem)] leading-[1.05]"
      >
        Calendrier de l'Avent
      </motion.h1>
    </header>
  )
}
