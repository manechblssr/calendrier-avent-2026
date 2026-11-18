import type { CalendarDay, CardSize, CardTone, CardVariant, Surprise } from '../types/calendar'

/**
 * Contenu des 24 cases.
 * Pour remplir une case, remplace sa `surprise` (dans `content` ci-dessous)
 * par l'un des types définis dans `src/types/calendar.ts`.
 * Des exemples complets de chaque type sont dans `src/data/sampleSurprises.ts`
 * (visibles en mode aperçu, bouton « Exemples »).
 */

const placeholder: Surprise = { type: 'placeholder' }

/** Photo d'enfance (fichiers dans public/photos/). */
const childhoodPhoto = (file: string, alt: string): Surprise => ({
  type: 'photo-memory',
  src: `photos/${file}`,
  alt,
  caption: "Voici d'autres photos de ton amoureux petit",
})

/** Surprises par jour. Les jours absents affichent « Surprise du jour N en préparation… ». */
const content: Partial<Record<number, { title?: string; surprise: Surprise }>> = {
  1: { title: 'Le gros bisou baveux', surprise: { type: 'interactive', component: 'kiss-challenge' } },
  2: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-banane.jpg', 'Petit garçon au chapeau et lunettes de soleil, une banane à la main') },
  6: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-diplome-tennis.jpg', 'Petit garçon tout sourire avec son diplôme de tennis') },
  17: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-piscine.jpg', 'Petit garçon au bord de la piscine avec ses brassards verts') },
  23: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-smileys.jpg', 'Petit garçon devant une assiette de pommes de terre smileys') },
  18: { title: 'Soirée film en amoureux', surprise: { type: 'interactive', component: 'pride-and-prejudice' } },
}

/**
 * Teinte et taille de chaque case.
 * Tailles : 'sm' petite, 'wide' / 'tall' moyenne (2 cases en largeur / hauteur), 'big' grande (2 × 2).
 */
const look: Record<number, { tone: CardTone; size: CardSize; variant?: CardVariant }> = {
  1: { tone: 'framboise', size: 'wide' },
  2: { tone: 'blush', size: 'sm' },
  3: { tone: 'champagne', size: 'sm' },
  4: { tone: 'bonbon', size: 'sm' },
  5: { tone: 'neige', size: 'sm' },
  6: { tone: 'sapin', size: 'sm' },
  7: { tone: 'blush', size: 'tall' },
  8: { tone: 'champagne', size: 'sm' },
  9: { tone: 'bonbon', size: 'tall' },
  10: { tone: 'framboise', size: 'sm' },
  11: { tone: 'neige', size: 'sm' },
  12: { tone: 'blush', size: 'wide' },
  13: { tone: 'sapin', size: 'sm' },
  14: { tone: 'bonbon', size: 'sm' },
  15: { tone: 'champagne', size: 'big' },
  16: { tone: 'framboise', size: 'sm' },
  17: { tone: 'neige', size: 'sm' },
  18: { tone: 'bonbon', size: 'big', variant: 'gift-box' },
  19: { tone: 'bonbon', size: 'tall' },
  20: { tone: 'champagne', size: 'sm' },
  21: { tone: 'sapin', size: 'wide' },
  22: { tone: 'framboise', size: 'sm' },
  23: { tone: 'neige', size: 'sm' },
  24: { tone: 'framboise', size: 'big' },
}

export const calendarDays: CalendarDay[] = Array.from({ length: 24 }, (_, i) => {
  const day = i + 1
  const entry = content[day]
  return {
    day,
    title: entry?.title ?? `Surprise du ${day} décembre`,
    surprise: entry?.surprise ?? placeholder,
    ...look[day],
  }
})

/**
 * Ordre d'affichage dans la grille : mélangé pour le plaisir de chercher
 * la case du jour, comme sur un vrai calendrier de l'Avent.
 */
export const gridOrder: number[] = [
  7, 19, 1, 14, 3, 10, 22, 5, 17, 12, 24, 8, 2, 21, 15, 9, 18, 6, 13, 4, 20, 11, 23, 16,
]

export const getDay = (day: number): CalendarDay | undefined => calendarDays.find((d) => d.day === day)
