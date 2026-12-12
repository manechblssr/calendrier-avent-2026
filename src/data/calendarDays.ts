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

/** Petite anecdote, signée « Ton mimi » (paragraphes séparés par une ligne vide). */
const anecdote = (body: string): Surprise => ({
  type: 'love-note',
  body,
  signature: 'Ton mimi',
})

/** Petit mot d'amour, signé « Ton mimi ». */
const loveWord = (body: string): Surprise => ({
  type: 'love-note',
  body,
  signature: 'Ton mimi',
})

/** Lettre mise en scène : enveloppe scellée qui s'ouvre, puis la lettre se déplie. */
const letter = (body: string): Surprise => ({
  type: 'love-note',
  body,
  signature: 'Ton mimi',
  presentation: 'envelope',
})

/** Surprises par jour. Les jours absents affichent « Surprise du jour N en préparation… ». */
const content: Partial<Record<number, { title?: string; surprise: Surprise }>> = {
  1: { title: 'Le gros bisou baveux', surprise: { type: 'interactive', component: 'kiss-challenge' } },
  2: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-banane.jpg', 'Petit garçon au chapeau et lunettes de soleil, une banane à la main') },
  3: {
    title: 'Petite anecdote',
    surprise: anecdote(
      "Je sais pas si je te l'ai déjà dit, mais en CM1 ou CM2, j'ai participé à un concours de lecture avec plusieurs écoles, et j'ai fini 4e.\n\nEt au cas où je te l'aurais déjà dit, je t'en raconte une autre, car je suis d'humeur généreuse.\n\nQuand j'étais petit, je me suis amusé à monter les escaliers de mon ancienne maison avec ma poubelle sur la tête. Résultat : je me suis cogné contre le mur, et j'ai cassé la poubelle.",
    ),
  },
  8: {
    title: 'Petite anecdote',
    surprise: anecdote(
      "Quand on juge mon iPhone 12 et qu'on me dit qu'il faudrait le changer, je réponds que je l'aime bien et que je ne compte pas le faire.\n\nEn vérité, c'est parce que toi, tu l'aimes bien. (Mais je l'aime bien aussi, attention !) C'est juste que du coup, je n'ai plus envie de le changer. Avant, j'avais envie de le changer… mais maintenant, je compte le garder encore longtemps.",
    ),
  },
  11: {
    title: 'Petite anecdote',
    surprise: anecdote(
      "Quand on était à Paris pour l'anniversaire de Jean-Noël, ma mère a dit que j'avais les lèvres sèches, et elle m'a demandé en rigolant si, quand je te fais des bisous, je ne te déchire pas la peau.\n\nJ'ai dit que non, ça va… enfin, je crois ?",
    ),
  },
  20: {
    title: 'Petite anecdote',
    surprise: anecdote(
      "En CE2, je crois, à l'école, on devait dire notre plat préféré. Pour faire le gars différent, j'ai dit que c'était la ratatouille.\n\nAlors qu'à l'époque, je n'aimais même pas tant que ça.",
    ),
  },
  6: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-diplome-tennis.jpg', 'Petit garçon tout sourire avec son diplôme de tennis') },
  17: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-piscine.jpg', 'Petit garçon au bord de la piscine avec ses brassards verts') },
  23: { title: 'Manech tout petit (5 ans)', surprise: childhoodPhoto('enfance-smileys.jpg', 'Petit garçon devant une assiette de pommes de terre smileys') },
  12: { title: 'Un pass pour toi', surprise: { type: 'interactive', component: 'pass' } },
  24: { title: 'Un dernier cadeau à déballer', surprise: { type: 'interactive', component: 'angel-painting' } },
  15: { title: 'Un cadeau très spécial', surprise: { type: 'interactive', component: 'birthday-video' } },
  13: { title: 'Manech ou philosophe ?', surprise: { type: 'interactive', component: 'manech-or-philosopher' } },
  4: {
    title: "Petit mot d'amour",
    surprise: loveWord(
      "J'aime trop parler de toi à mes amis et à ma famille.\n\nEt quand j'avais tes clés, j'étais trop fier et trop content de les montrer à tout le monde.",
    ),
  },
  10: {
    title: "Petit mot d'amour",
    surprise: loveWord(
      "Je suis toujours heureux de te voir.\n\nAlors j'imagine même pas quand on se verra matin et soir, et les midis pendant nos pauses déjeuner quand on travaillera.",
    ),
  },
  14: {
    title: "Petit mot d'amour",
    surprise: loveWord(
      "Parfois, quand je pense à toi, je me dis que j'ai vraiment de la chance d'être ton amoureux.\n\nEt que je ne céderai jamais ma place, car je ne pourrai jamais trouver une personne comme toi, aussi vaste que soit le monde.",
    ),
  },
  16: {
    title: "Petit mot d'amour",
    surprise: loveWord('Tu me donnes tellement envie de me surpasser, de me donner à fond et de réussir.'),
  },
  5: { title: 'Un cadeau à déballer', surprise: { type: 'interactive', component: 'painting-gift' } },
  7: { title: 'Des ours en guimauve', surprise: { type: 'interactive', component: 'chocolates' } },
  19: { title: 'Choisis ta Pom’Potes', surprise: { type: 'interactive', component: 'pompote-select' } },
  21: {
    title: 'Une lettre pour toi',
    surprise: letter(
      "Pour cette case, je savais pas trop quoi mettre, honnêtement. Donc j'ai décidé de te dire une autre chose qui fait que je sais que je t'aime.\n\nDéjà, pour te mettre dans le contexte : j'ai cette pensée à l'intérieur de moi, une image de moi qui veut un peu fuir toutes les discussions en courant, en voulant clôturer la discussion au plus vite, comme si quelqu'un ou quelque chose m'attendait, que ce soit en vrai ou par message.\n\nJe sais pas comment l'expliquer, mais à certains moments d'une conversation avec quelqu'un, j'ai cette image qui revient : moi qui m'enfuis. C'est trop bizarre, mais vraiment, l'image est claire dans ma tête. Je peux même te dire que, quand elle revient, je suis la plupart du temps à côté du terrain multisport extérieur de mon collège, et d'un coup, je prends de l'élan et je fuis.\n\nEt donc, tout ça pour dire qu'avec toi, cette image ne m'est jamais arrivée. Alors que même avec mes amis les plus proches, ça m'est déjà arrivé, et pas qu'une fois. Même, je sais pas, genre même quand je suis triste et que je te parle, je n'ai jamais eu cette image de moi qui me dit de fuir.\n\nVoilà. Je t'aime, Margot.",
    ),
  },
  9: { title: 'Ce qui me fait penser à toi', surprise: { type: 'interactive', component: 'thirty-things' } },
  22: { title: 'Le grand quiz de Manech', surprise: { type: 'interactive', component: 'manech-quiz' } },
  18: { title: 'Soirée film en amoureux', surprise: { type: 'interactive', component: 'pride-and-prejudice' } },
}

/**
 * Teinte et taille de chaque case.
 * Tailles : 'sm' petite, 'wide' / 'tall' moyenne (2 cases en largeur / hauteur), 'big' grande (2 × 2).
 */
const look: Record<number, { tone: CardTone; size: CardSize; variant?: CardVariant; noConfetti?: boolean }> = {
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
  21: { tone: 'sapin', size: 'wide', noConfetti: true },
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
