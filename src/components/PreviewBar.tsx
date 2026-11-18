import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronUp, Eye, X } from 'lucide-react'
import { sampleSurprises } from '../data/sampleSurprises'
import type { Surprise } from '../types/calendar'
import { CALENDAR_YEAR, UNLOCK_TIME_ZONE, fromWallClockInput, toWallClockInput, wallClockToDate } from '../utils/timeLock'

interface PreviewBarProps {
  now: Date
  isSimulated: boolean
  unlockAll: boolean
  onSimulate: (date: Date | null) => void
  onUnlockAll: (value: boolean) => void
  onResetOpened: () => void
  onShowSample: (label: string, surprise: Surprise) => void
  onExit: () => void
}

const presets: { label: string; day: number; h: number; m: number }[] = [
  { label: '1er déc. 06:29', day: 1, h: 6, m: 29 },
  { label: '1er déc. 06:31', day: 1, h: 6, m: 31 },
  { label: '14 déc. 06:31', day: 14, h: 6, m: 31 },
  { label: '24 déc. 06:31', day: 24, h: 6, m: 31 },
]

const chip =
  'min-h-11 rounded-full border border-encre/15 bg-white/80 px-3.5 py-1 text-xs font-semibold text-encre transition hover:border-framboise hover:text-framboise'

/** Bandeau discret du mode aperçu : simuler une date, tout déverrouiller, voir les exemples. */
export function PreviewBar(props: PreviewBarProps) {
  const { now, isSimulated, unlockAll, onSimulate, onUnlockAll, onResetOpened, onShowSample, onExit } = props
  const [expanded, setExpanded] = useState(() => window.innerWidth >= 640)

  const clock = now.toLocaleString('fr-FR', {
    timeZone: UNLOCK_TIME_ZONE === 'local' ? undefined : UNLOCK_TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  return (
    <motion.aside
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      className="safe-bottom fixed inset-x-2 z-30 mx-auto max-w-3xl rounded-2xl border border-white/80 bg-white/85 text-sm text-encre shadow-[0_12px_40px_-12px_rgba(90,34,54,0.5)] backdrop-blur-md"
      aria-label="Mode aperçu"
    >
      <div className="flex items-center gap-1 py-0.5 pl-3 pr-1">
        <Eye className="h-4 w-4 shrink-0 text-framboise" aria-hidden />
        <p className="min-w-0 flex-1 truncate">
          <strong>Aperçu</strong> <span className="text-encre-doux">{isSimulated ? 'heure simulée' : 'heure réelle'} :</span>{' '}
          <span className="tabular-nums">{clock}</span>
          {unlockAll && <span className="ml-1 text-framboise">(tout déverrouillé)</span>}
        </p>
        <button type="button" onClick={() => setExpanded((v) => !v)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-poudre/50" aria-label={expanded ? 'Réduire' : 'Déplier'}>
          {expanded ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronUp className="h-4 w-4" aria-hidden />}
        </button>
        <button type="button" onClick={onExit} className="grid h-11 w-11 place-items-center rounded-full hover:bg-poudre/50" aria-label="Quitter le mode aperçu">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-2.5 border-t border-encre/10 px-3 pb-3 pt-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-encre-doux">Simuler</span>
                  <input
                    type="datetime-local"
                    value={toWallClockInput(now)}
                    onChange={(e) => onSimulate(fromWallClockInput(e.target.value))}
                    className="min-h-11 rounded-lg border border-encre/15 bg-white px-2 py-1 text-base sm:text-xs"
                  />
                </label>
                {presets.map((p) => (
                  <button key={p.label} type="button" className={chip} onClick={() => onSimulate(wallClockToDate(CALENDAR_YEAR, 12, p.day, p.h, p.m))}>
                    {p.label}
                  </button>
                ))}
                <button type="button" className={chip} onClick={() => onSimulate(null)}>
                  Heure réelle
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" checked={unlockAll} onChange={(e) => onUnlockAll(e.target.checked)} className="h-5 w-5 accent-framboise" />
                  Tout déverrouiller
                </label>
                <button type="button" className={chip} onClick={onResetOpened}>
                  Refermer toutes les cases
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-encre-doux">Exemples</span>
                {sampleSurprises.map((s) => (
                  <button key={s.label} type="button" className={chip} onClick={() => onShowSample(s.label, s.surprise)}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  )
}
