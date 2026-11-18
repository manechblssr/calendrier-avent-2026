import { useCallback, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { calendarDays } from './data/calendarDays'
import { CalendarGrid } from './components/CalendarGrid'
import { Countdown } from './components/Countdown'
import { DayModal, type ModalContent } from './components/DayModal'
import type { Origin } from './components/DayCard'
import { Header } from './components/Header'
import { ParticlesBackground } from './components/ParticlesBackground'
import { PreviewBar } from './components/PreviewBar'
import { SoundToggle } from './components/SoundToggle'
import { ToastStack, type ToastMessage } from './components/Toast'
import { useCalendarClock } from './hooks/useCalendarClock'
import { useCompletedDays, useOpenedDays, useRedeemedCoupons, useSoundPreference } from './hooks/usePersistentState'
import { burstHearts, playChime } from './utils/effects'
import { formatRemaining, getDayStatus, getRemaining, getUnlockDate } from './utils/timeLock'

const LOCKED_LINES = [
  'Patience, mon cœur',
  'Pas encore, petite curieuse',
  'Chut, les lutins emballent encore',
  'Encore un peu de patience',
]

export default function App() {
  const clock = useCalendarClock()
  const { opened, markOpened, resetOpened } = useOpenedDays()
  const { soundOn, toggleSound } = useSoundPreference()
  const { redeemed, redeem } = useRedeemedCoupons()
  const { completed, complete, resetCompleted } = useCompletedDays()

  const [modal, setModal] = useState<(ModalContent & { replayable: boolean }) | null>(null)
  const [replayTokens, setReplayTokens] = useState<Record<number, number>>({})
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const toastId = useRef(0)

  const showToast = useCallback((text: string) => {
    const id = ++toastId.current
    setToasts((t) => [...t.slice(-2), { id, text }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const getStatus = (day: number) => getDayStatus(day, clock.now, opened, clock.unlockAll)

  const openModal = useCallback((day: number) => {
    const d = calendarDays[day - 1]
    setModal({ day, title: d.title, surprise: d.surprise, key: `day-${day}`, replayable: true })
  }, [])

  const handleLocked = useCallback(
    (day: number) => {
      const r = getRemaining(getUnlockDate(day), clock.now)
      const line = LOCKED_LINES[day % LOCKED_LINES.length]
      showToast(`${line} : la case ${day} s'ouvre dans ${formatRemaining(r)}.`)
    },
    [clock.now, showToast],
  )

  const handleOpened = useCallback(
    (day: number, origin: Origin) => {
      markOpened(day)
      burstHearts(origin)
      if (soundOn) playChime()
      window.setTimeout(() => openModal(day), 450)
    },
    [markOpened, openModal, soundOn],
  )

  const handleReplay = () => {
    if (!modal) return
    const day = modal.day
    setModal(null)
    window.setTimeout(() => setReplayTokens((t) => ({ ...t, [day]: (t[day] ?? 0) + 1 })), 350)
  }

  const pendingToday = (() => {
    for (let d = 24; d >= 1; d--) if (getStatus(d) === 'available') return d
    return null
  })()

  const focusPending = () => {
    if (pendingToday == null) return
    const el = document.querySelector<HTMLButtonElement>(`button[aria-label^="Case du ${pendingToday} décembre"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el?.focus({ preventScroll: true })
  }

  const enablePreview = () => {
    if (!clock.isPreview) {
      clock.enablePreview()
      showToast('Mode aperçu activé')
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <ParticlesBackground />
      <SoundToggle soundOn={soundOn} onToggle={toggleSound} />
      <ToastStack toasts={toasts} />

      <main className={`mx-auto max-w-6xl px-4 sm:px-6 ${clock.isPreview ? 'safe-main-preview' : 'safe-main'}`}>
        <Header onSecretUnlock={enablePreview} />
        <Countdown now={clock.now} pendingToday={pendingToday} onOpenPending={focusPending} />
        <CalendarGrid
          getStatus={getStatus}
          replayTokens={replayTokens}
          onLocked={handleLocked}
          onOpened={handleOpened}
          onView={openModal}
        />
        <footer className="mt-12 text-center font-script text-3xl text-framboise/80">Avec tout mon amour</footer>
      </main>

      <DayModal
        content={modal}
        onClose={() => setModal(null)}
        onReplay={modal?.replayable ? handleReplay : undefined}
        redeemed={redeemed}
        onRedeem={redeem}
        completed={completed}
        onComplete={complete}
      />

      {clock.isPreview && (
        <PreviewBar
          now={clock.now}
          isSimulated={clock.isSimulated}
          unlockAll={clock.unlockAll}
          onSimulate={clock.simulate}
          onUnlockAll={clock.setUnlockAll}
          onResetOpened={() => {
            resetOpened()
            resetCompleted()
          }}
          onShowSample={(label, surprise) =>
            setModal({ day: 0, title: `Exemple : ${label}`, surprise, key: `sample-${label}`, replayable: false })
          }
          onExit={clock.disablePreview}
        />
      )}
    </MotionConfig>
  )
}
