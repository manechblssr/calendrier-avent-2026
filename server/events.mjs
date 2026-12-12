// Liste blanche des informations que le site peut t'envoyer sur Telegram.
// Chaque évènement reçoit les données envoyées par le site et renvoie le texte du message.
// Tout évènement absent de cette liste est refusé : personne ne peut faire écrire
// n'importe quoi à ton bot.

const clip = (value, max = 200) => String(value ?? '').slice(0, max)
/** Entier positif borné (les nombres viennent du navigateur : on ne leur fait pas confiance). */
const int = (value, max = 99999) => {
  const n = Math.floor(Number(value))
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0
}
const bisous = (n) => `${n} bisou${n > 1 ? 's' : ''}`

export const EVENTS = {
  /** Message de test (npm run bot:test). */
  ping: () => '🔔 Test : le calendrier est bien relié à Telegram.',

  /** Une case vient d'être déballée (première ouverture). */
  'case-ouverte': (d) => `🎁 Margot vient d’ouvrir la case ${int(d.day, 24)} : « ${clip(d.title, 80)} ».`,

  /** Case 1 : elle a appuyé sur « Avec plaisir ». */
  'case1-bisou': () => '💋 Case 1 : Margot a accepté le gros bisou baveux. À réclamer immédiatement !',

  /** Case 5 : elle a ouvert le cadeau (ou préféré attendre). */
  'case5-tableau-ouvert': () => '🖼️ Case 5 : Margot a ouvert le cadeau et découvert le tableau « Manech 3 ans ».',
  'case5-attendre': () => '⏳ Case 5 : Margot préfère attendre qu’on se voie pour ouvrir le cadeau.',

  /** Case 24 : le tableau « L'ange aux marguerites ». */
  'case24-tableau-ouvert': () => "🖼️ Case 24 : Margot a ouvert le cadeau et découvert le tableau « L'ange aux marguerites ».",
  'case24-attendre': () => '⏳ Case 24 : Margot préfère attendre qu’on se voie pour découvrir le tableau.',

  /** Case 12 : elle a récupéré le pass. */
  'case12-pass': () => '🎟️ Case 12 : Margot a récupéré le pass extraterrestre (valable 10 018 ans, utilisable une fois).',

  /** Case 15 : elle a dit oui deux fois et regarde son cadeau d'anniversaire. */
  'case15-anniversaire': () => "🎂 Case 15 : Margot a ouvert son cadeau d'anniversaire et regarde la vidéo « L'énorme boîte à souvenirs de Margot ».",

  /** Case 13 : fin du jeu « Manech ou philosophe ? ». */
  'case13-bisous': (d) =>
    `🏛️ Case 13 (Manech ou philosophe ?) : ${int(d.correct, 5)}/5 bonnes réponses.\n💋 Elle te doit ${bisous(int(d.kisses, 5))}.`,

  /** Case 18 : elle a utilisé les deux billets. */
  'case18-billets': () => '🎬 Case 18 : Margot a utilisé les 2 billets. Soirée Pride & Prejudice dans le canapé !',

  /** Case 19 : la Pom’Potes choisie. */
  'case19-pompote': (d) =>
    d.mystery
      ? '🍎 Case 19 : Margot a choisi la Pom’Potes MYSTÈRE ⚠️ (attention, c’est spécial).'
      : `🍎 Case 19 : Margot a choisi « ${clip(d.range, 60)} » (${clip(d.flavors, 120)}).`,

  /** Case 22 : bilan du grand quiz. */
  'case22-bisous': (d) =>
    `💌 Case 22 (le grand quiz) : elle te doit ${bisous(int(d.total))} au total.\n` +
    `• Mauvaises réponses : ${int(d.mistakes)}\n• Pensées pour toi par jour : ${int(d.thoughts)}`,

  /** Photo enregistrée sur son téléphone (cases photo). */
  'photo-enregistree': (d) =>
    `📸 Case ${int(d.day, 24)} : Margot a enregistré la photo « ${clip(d.title, 80)} »` +
    (d.description ? ` (${clip(d.description, 140)}).` : '.'),
}

/** Construit le texte d'un évènement, ou renvoie null s'il n'est pas autorisé. */
export function formatEvent(name, data = {}) {
  const format = Object.hasOwn(EVENTS, name) ? EVENTS[name] : null
  if (!format) return null
  return clip(format(data && typeof data === 'object' ? data : {}), 3500)
}
