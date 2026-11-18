import { AnimatePresence, motion } from 'motion/react'
import { Sparkles } from 'lucide-react'

export interface ToastMessage {
  id: number
  text: string
}

/** Bulle d'information mignonne affichée en haut de l'écran. */
export function ToastStack({ toasts }: { toasts: ToastMessage[] }) {
  return (
    <div className="pointer-events-none safe-top fixed inset-x-0 z-50 flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -24, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className="flex max-w-sm items-center gap-2.5 rounded-full border border-or/40 bg-white/90 py-2.5 pl-3 pr-5 text-sm font-semibold text-encre shadow-[0_12px_30px_-12px_rgba(158,27,60,0.5)] backdrop-blur"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-or" aria-hidden />
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
