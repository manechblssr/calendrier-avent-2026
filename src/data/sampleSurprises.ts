import type { Surprise } from '../types/calendar'

/** Exemples de chaque type de surprise, utilisés par le mode aperçu pour tester le rendu. */
export const sampleSurprises: { label: string; surprise: Surprise }[] = [
  {
    label: 'Lettre',
    surprise: {
      type: 'love-note',
      greeting: 'Mon cœur,',
      body:
        "Ceci est un exemple de lettre. Chaque paragraphe se sépare par une ligne vide.\n\nTu pourras écrire ici un poème, un souvenir ou simplement ce que tu ressens ce matin-là.",
      signature: 'Ton amoureux',
    },
  },
  {
    label: 'Photo',
    surprise: {
      type: 'photo-memory',
      src: 'favicon.svg',
      alt: 'Exemple de photo souvenir',
      caption: 'La légende de la photo souvenir apparaît ici.',
      date: '14 février 2025',
      place: 'Paris',
    },
  },
  {
    label: 'Bon cadeau',
    surprise: {
      type: 'coupon',
      title: 'Un petit-déjeuner au lit',
      description: 'Viennoiseries, chocolat chaud et câlins compris.',
      validity: "Valable jusqu'au 31 janvier 2027",
    },
  },
  {
    label: 'Vidéo',
    surprise: {
      type: 'media',
      kind: 'youtube',
      url: 'https://www.youtube.com/watch?v=aAkMkVFwAoo',
      title: 'Notre chanson',
      description: 'Exemple de vidéo YouTube intégrée.',
    },
  },
  {
    label: 'Quiz',
    surprise: {
      type: 'mini-game',
      game: 'quiz',
      intro: 'Deux questions pour voir si tu te souviens de tout.',
      questions: [
        {
          question: 'Où a eu lieu notre premier rendez-vous ?',
          choices: ['Au cinéma', 'Dans un café', 'Au parc'],
          answerIndex: 1,
          reveal: "Je m'en souviens comme si c'était hier.",
        },
        {
          question: 'Quel est mon dessert préféré ?',
          choices: ['Tiramisu', 'Fondant au chocolat', 'Tarte au citron'],
          answerIndex: 0,
        },
      ],
      outro: 'Bravo, tu gagnes un bisou.',
    },
  },
  {
    label: 'À gratter',
    surprise: {
      type: 'mini-game',
      game: 'scratch',
      prompt: 'Gratte la carte avec ton doigt pour découvrir la surprise.',
      hidden: 'Ce soir : soirée film et chocolat chaud',
    },
  },
]
