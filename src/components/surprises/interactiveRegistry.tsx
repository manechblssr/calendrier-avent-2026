import type { ComponentType } from 'react'
import type { InteractiveComponentId } from '../../types/calendar'
import { Day1KissChallenge } from './Day1KissChallenge'
import { Day5PaintingGift, Day24AngelPainting } from './Day5PaintingGift'
import { Day7ThirtyThings } from './Day7ThirtyThings'
import { Day9Chocolates } from './Day9Chocolates'
import { Day12Pass } from './Day12Pass'
import { Day13ManechOrPhilosopher } from './Day13ManechOrPhilosopher'
import { Day15BirthdayVideo } from './Day15BirthdayVideo'
import { Day18PrideAndPrejudice } from './Day18PrideAndPrejudice'
import { Day19PomPoteSelect } from './Day19PomPoteSelect'
import { Day22ManechQuiz } from './Day22ManechQuiz'

/** Props communes à toutes les surprises interactives. */
export interface InteractiveSurpriseProps {
  /** Date de réussite si le défi est déjà terminé. */
  completedAt?: string
  /** À appeler quand le défi est terminé (enregistré dans le localStorage). */
  onComplete: () => void
}

/** Registre des composants de surprise sur mesure. */
export const interactiveRegistry: Record<InteractiveComponentId, ComponentType<InteractiveSurpriseProps>> = {
  'kiss-challenge': Day1KissChallenge,
  'pride-and-prejudice': Day18PrideAndPrejudice,
  'manech-or-philosopher': Day13ManechOrPhilosopher,
  'manech-quiz': Day22ManechQuiz,
  'painting-gift': Day5PaintingGift,
  'angel-painting': Day24AngelPainting,
  'thirty-things': Day7ThirtyThings,
  'pompote-select': Day19PomPoteSelect,
  chocolates: Day9Chocolates,
  pass: Day12Pass,
  'birthday-video': Day15BirthdayVideo,
}
