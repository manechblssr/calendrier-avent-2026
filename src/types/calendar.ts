/** Types de surprises qu'une case peut contenir. */
export type SurpriseType = 'love-note' | 'photo-memory' | 'coupon' | 'media' | 'mini-game' | 'interactive' | 'placeholder'

/** Lettre douce, poème, mot d'amour. */
export interface LoveNoteSurprise {
  type: 'love-note'
  /** Ex. « Mon cœur, » */
  greeting?: string
  /** Paragraphes séparés par une ligne vide (\n\n). */
  body: string
  /** Ex. « Ton amoureux » */
  signature?: string
  /** 'envelope' : enveloppe scellée qui s'ouvre, puis la lettre se déplie. */
  presentation?: 'card' | 'envelope'
}

/** Photo souvenir avec légende. Mettre les images dans /public/photos/ et référencer `photos/xxx.jpg`. */
export interface PhotoMemorySurprise {
  type: 'photo-memory'
  src: string
  alt: string
  caption: string
  date?: string
  place?: string
  /** Bouton « Enregistrer la photo » (true par défaut). */
  downloadable?: boolean
}

/** Bon cadeau / activité à deux. Peut être « utilisé » (état sauvegardé dans le navigateur). */
export interface CouponSurprise {
  type: 'coupon'
  title: string
  description: string
  /** Ex. « Valable jusqu'au 31 janvier 2027 » */
  validity?: string
  /** Affiche le bouton « Utiliser ce bon » (true par défaut). */
  redeemable?: boolean
}

/** Musique, vidéo, message vocal ou lien. Fichiers locaux dans /public/media/. */
export interface MediaSurprise {
  type: 'media'
  kind: 'audio' | 'video' | 'youtube' | 'spotify' | 'link'
  /** URL du fichier (ex. `media/voix.mp3`), ou URL YouTube / Spotify / lien externe. */
  url: string
  title: string
  description?: string
}

export interface QuizQuestion {
  question: string
  choices: string[]
  answerIndex: number
  /** Petit mot affiché après la réponse. */
  reveal?: string
}

export interface QuizGame {
  game: 'quiz'
  intro?: string
  questions: QuizQuestion[]
  /** Message final. */
  outro?: string
}

export interface ScratchGame {
  game: 'scratch'
  prompt: string
  /** Texte révélé sous la couche à gratter. */
  hidden: string
}

export type MiniGameSurprise = { type: 'mini-game' } & (QuizGame | ScratchGame)

/**
 * Surprise sur mesure : un composant React dédié, enregistré dans
 * `src/components/surprises/interactiveRegistry.tsx`.
 */
export interface InteractiveSurprise {
  type: 'interactive'
  /** Identifiant du composant dans le registre. */
  component: InteractiveComponentId
}

export type InteractiveComponentId = 'kiss-challenge' | 'pride-and-prejudice' | 'manech-or-philosopher' | 'manech-quiz' | 'painting-gift' | 'thirty-things' | 'pompote-select' | 'chocolates' | 'pass' | 'birthday-video' | 'angel-painting'

export interface PlaceholderSurprise {
  type: 'placeholder'
}

export type Surprise =
  | LoveNoteSurprise
  | PhotoMemorySurprise
  | CouponSurprise
  | MediaSurprise
  | MiniGameSurprise
  | InteractiveSurprise
  | PlaceholderSurprise

/** Teinte de la case dans la grille. */
export type CardTone = 'blush' | 'bonbon' | 'framboise' | 'champagne' | 'sapin' | 'neige'

/** Taille de la case dans la grille (pour un agencement ludique). */
export type CardSize = 'sm' | 'wide' | 'tall' | 'big'

export interface CalendarDay {
  /** Jour de décembre, de 1 à 24. */
  day: number
  /** Titre affiché en haut de la carte surprise. */
  title: string
  surprise: Surprise
  tone: CardTone
  size: CardSize
  /** Habillage spécial dans la grille (ex. 'gift-box' : grosse boîte cadeau rose et or). */
  variant?: CardVariant
  /** Ouverture sans confettis (ex. une lettre qu'on veut ouvrir calmement). */
  noConfetti?: boolean
}

export type CardVariant = 'gift-box'

export type DayStatus = 'locked' | 'available' | 'opened'
