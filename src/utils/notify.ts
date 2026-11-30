/**
 * Envoie une information au relais Telegram, qui la retransmet au bot.
 * La clé du bot n'est jamais dans le site : seul le relais la connaît
 * (serveur local server/server.mjs en dev, Worker Cloudflare en production).
 * Les évènements autorisés sont listés dans server/events.mjs.
 *
 * VITE_NOTIFY_URL : URL du relais de production (GitHub Actions / .env.local).
 * Sans cette variable, on garde l'URL relative : le serveur local (npm start)
 * et le proxy de dev prennent le relais.
 *
 * Ne bloque jamais l'interface : en cas d'échec (pas de relais, hors ligne…), on ignore.
 */
const BASE = (import.meta.env.VITE_NOTIFY_URL ?? '').trim().replace(/\/+$/, '')
// Sans BASE : URL relative (serveur local / proxy de dev), comme avant.
const ENDPOINT = BASE ? `${BASE}/api/notify` : 'api/notify'

export function notify(event: string, data?: Record<string, unknown>): void {
  try {
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ event, data }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* ignore */
  }
}
