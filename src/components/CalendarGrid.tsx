import { motion } from 'motion/react'
import { Heart } from 'lucide-react'
import { calendarDays, gridOrder } from '../data/calendarDays'
import type { DayStatus } from '../types/calendar'
import { DayCard, type Origin } from './DayCard'

interface CalendarGridProps {
  getStatus: (day: number) => DayStatus
  onLocked: (day: number) => void
  onOpened: (day: number, origin: Origin) => void
  onView: (day: number) => void
  onDramaticOpen: (day: number, rect: DOMRect) => void
  /** Case en cours d'ouverture mise en scène (masquée dans la grille). */
  liftedDay: number | null
}

export function CalendarGrid({ getStatus, onLocked, onOpened, onView, onDramaticOpen, liftedDay }: CalendarGridProps) {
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
            onLocked={onLocked}
            onOpened={onOpened}
            onView={onView}
            onDramaticOpen={onDramaticOpen}
            lifted={liftedDay === data.day}
          />
        )
      })}
      {/* Tuile décorative : comble la fin de la dernière ligne (3 places sur ordinateur, 1 sur tablette) */}
      <motion.div
        aria-hidden
        className="grid-filler"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 1.2 + gridOrder.length * 0.05 }}
      >
        <span className="font-script text-3xl leading-tight text-framboise lg:text-5xl">Joyeux Noël</span>
        <Heart className="h-4 w-4 fill-bonbon text-bonbon" strokeWidth={1.5} />
      </motion.div>
    </section>
  )
}
