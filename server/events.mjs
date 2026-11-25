// Liste blanche des informations que le site peut t'envoyer sur Telegram.
// Chaque évènement reçoit les données envoyées par le site et renvoie le texte du message.
// Tout évènement absent de cette liste est refusé : personne ne peut faire écrire
// n'importe quoi à ton bot.

const clip = (value, max = 200) => String(value ?? '').slice(0, max)

export const EVENTS = {
  /** Message de test (npm run bot:test ou depuis le site). */
  ping: () => '🔔 Test : le calendrier est bien relié à Telegram.',

  // Les informations que tu veux recevoir seront ajoutées ici, par exemple :
  // 'case-ouverte': (d) => `🎁 Margot vient d'ouvrir la case ${clip(d.day, 3)}`,
}

/** Construit le texte d'un évènement, ou renvoie null s'il n'est pas autorisé. */
export function formatEvent(name, data = {}) {
  const format = Object.hasOwn(EVENTS, name) ? EVENTS[name] : null
  if (!format) return null
  return clip(format(data && typeof data === 'object' ? data : {}), 3500)
}
