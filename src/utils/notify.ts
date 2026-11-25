/**
 * Envoie une information au serveur du calendrier, qui la relaie sur Telegram.
 * La clé du bot n'est jamais dans le site : seul le serveur (server/server.mjs) la connaît.
 * Les évènements autorisés sont listés dans server/events.mjs.
 *
 * Ne bloque jamais l'interface : en cas d'échec (pas de serveur, hors ligne…), on ignore.
 */
export function notify(event: string, data?: Record<string, unknown>): void {
  try {
    void fetch('api/notify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ event, data }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* ignore */
  }
}
