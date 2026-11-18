import { AnimatePresence, motion } from 'motion/react'
import { getLatestUnlockedDay, getNextUnlock, getRemaining } from '../utils/timeLock'

interface CountdownProps {
  now: Date
  /** Case du jour disponible mais pas encore ouverte. */
  pendingToday: number | null
  onOpenPending: () => void
}

function Digit({ value, label }: { value: number; label: string }) {
  const text = String(value).padStart(2, '0')
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-or/40 bg-white/70 shadow-[inset_0_-6px_12px_rgba(231,84,128,0.12),0_6px_16px_-8px_rgba(158,27,60,0.4)] sm:h-16 sm:w-16">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: '-90%', opacity: 0, rotateX: 60 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            exit={{ y: '90%', opacity: 0, rotateX: -60 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="font-serif text-2xl font-bold tabular-nums text-houx sm:text-3xl"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1.5 text-xs font-semibold text-encre-doux">{label}</span>
    </div>
  )
}

/** Widget de compte à rebours jusqu'au prochain déverrouillage (06h30). */
export function Countdown({ now, pendingToday, onOpenPending }: CountdownProps) {
  const next = getNextUnlock(now)
  const latest = getLatestUnlockedDay(now)

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.1, type: 'spring', stiffness: 120, damping: 16 }}
      aria-live="polite"
      className="mx-auto mb-8 w-fit max-w-full rounded-[28px] border border-white/80 bg-white/45 px-5 py-4 text-center shadow-[0_18px_40px_-24px_rgba(158,27,60,0.55)] backdrop-blur-md sm:px-8"
    >
      {next ? (
        <>
          <p className="text-sm font-semibold text-encre-doux">
            {latest == null ? 'Le calendrier commence dans' : `La case ${next.day} s'ouvre dans`}
          </p>
          <Remaining target={next.date} now={now} />
        </>
      ) : (
        <p className="max-w-xs font-serif text-lg italic text-houx">
          Les 24 cases sont ouvertes. Joyeux Noël, mon amour.
        </p>
      )}

      {pendingToday != null && (
        <button
          type="button"
          onClick={onOpenPending}
          className="mt-3 min-h-11 rounded-full bg-gradient-to-r from-bonbon to-framboise px-5 py-2 text-sm font-bold text-white shadow-md transition hover:brightness-110"
        >
          La case {pendingToday} t'attend
        </button>
      )}
    </motion.section>
  )
}

function Remaining({ target, now }: { target: Date; now: Date }) {
  const r = getRemaining(target, now)
  return (
    <div className="mt-3 flex items-start justify-center gap-2 sm:gap-3" role="timer">
      <Digit value={r.days} label={r.days > 1 ? 'jours' : 'jour'} />
      <Digit value={r.hours} label="heures" />
      <Digit value={r.minutes} label="minutes" />
      <Digit value={r.seconds} label="secondes" />
    </div>
  )
}
