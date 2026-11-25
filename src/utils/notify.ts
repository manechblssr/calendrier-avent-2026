import { STORAGE_KEYS, readJSON } from './storage'

/**
 * Envoie une information au serveur du calendrier, qui la relaie sur Telegram.
 * La clé du bot n'est jamais dans le site : seul le serveur (server/server.mjs) la connaît.
 * Les évènements autorisés sont listés dans server/events.mjs.
 *
 * Ne bloque jamais l'interface : en cas d'échec (pas de serveur, hors ligne…), on ignore.
 */
export function notify(event: string, data?: Record<string, unknown>): void {
  try {
    // En mode aperçu (tes tests), le message Telegram est marqué « mode aperçu »
    const preview = readJSON<{ enabled?: boolean }>(STORAGE_KEYS.preview, {}, 'session').enabled === true
    void fetch('api/notify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ event, data, preview }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* ignore */
  }
}
