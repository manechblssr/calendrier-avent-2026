import { calendarDays, gridOrder } from '../data/calendarDays'
import type { DayStatus } from '../types/calendar'
import { DayCard, type Origin } from './DayCard'

interface CalendarGridProps {
  getStatus: (day: number) => DayStatus
  replayTokens: Record<number, number>
  onLocked: (day: number) => void
  onOpened: (day: number, origin: Origin) => void
  onView: (day: number) => void
}

export function CalendarGrid({ getStatus, replayTokens, onLocked, onOpened, onView }: CalendarGridProps) {
  return (
    <section aria-label="Les 24 cases du calendrier" className="advent-grid mx-auto w-full max-w-5xl">
      {gridOrder.map((dayNumber, index) => {
        const data = calendarDays[dayNumber - 1]
        return (
          <DayCard
            key={data.day}
            data={data}
            index={index}
            status={getStatus(data.day)}
            replayToken={replayTokens[data.day] ?? 0}
            onLocked={onLocked}
            onOpened={onOpened}
            onView={onView}
          />
        )
      })}
    </section>
  )
}
