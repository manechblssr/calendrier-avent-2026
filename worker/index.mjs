// Relais Telegram du site statique (GitHub Pages), à déployer sur Cloudflare Workers.
// Le site POSTe sur /api/notify ; ce Worker valide l'évènement puis le bot l'envoie.
//
// Reprend les règles de server/server.mjs :
//  - liste blanche des évènements (server/events.mjs) : impossible d'écrire n'importe quoi ;
//  - limite de débit : 20 messages/minute au total, 6/minute par adresse IP.
// La clé du bot vit dans les secrets du Worker (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID),
// elle n'est jamais embarquée dans le site.
//
// Déploiement : docs/cloudflare-worker.md  →  npx wrangler deploy

import { formatEvent } from '../server/events.mjs'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
}

const LIMIT_GLOBAL = 20 // messages par minute, tous évènements confondus
const LIMIT_PER_IP = 6 // messages par minute et par adresse IP
const WINDOW = 60_000

let globalStart = Date.now()
let globalCount = 0
const perIp = new Map() // ip -> { start, count }

/** Remet à zéro les fenêtres expirées et dit si l'envoi est autorisé. */
function allowSend(ip) {
  const now = Date.now()

  if (now - globalStart > WINDOW) {
    globalStart = now
    globalCount = 0
  }
  globalCount += 1
  if (globalCount > LIMIT_GLOBAL) return false

  let bucket = perIp.get(ip)
  if (!bucket || now - bucket.start > WINDOW) {
    bucket = { start: now, count: 0 }
    perIp.set(ip, bucket)
  }
  bucket.count += 1

  // Nettoyage : les Workers peuvent redémarrer à tout moment, la Map reste donc petite.
  if (perIp.size > 5_000) {
    for (const [key, value] of perIp) if (now - value.start > WINDOW) perIp.delete(key)
  }

  return bucket.count <= LIMIT_PER_IP
}

function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS, ...extra },
  })
}

async function sendMessage(env, text) {
  const token = env.TELEGRAM_BOT_TOKEN
  const chatId = env.TELEGRAM_CHAT_ID
  if (!token || !chatId) throw new Error('secrets du Worker manquants (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)')

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  })
  const data = await res.json().catch(() => null)
  if (!data?.ok) throw new Error(`Telegram : ${data?.description ?? res.status}`)
  return data.result
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    // Requête préliminaire (preflight) du navigateur : le site est sur un autre domaine.
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })

    const isNotify = request.method === 'POST' && url.pathname.endsWith('/api/notify')
    if (!isNotify) return json(404, { ok: false, error: 'inconnu' })

    const ip = request.headers.get('cf-connecting-ip') ?? 'anonyme'
    if (!allowSend(ip)) return json(429, { ok: false, error: 'trop de messages' })

    let payload
    try {
      payload = JSON.parse(await request.text())
    } catch {
      return json(400, { ok: false, error: 'requête invalide' })
    }

    const text = formatEvent(String(payload?.event ?? ''), payload?.data)
    if (!text) return json(400, { ok: false, error: 'évènement inconnu' })

    try {
      await sendMessage(env, text)
      return json(200, { ok: true })
    } catch (err) {
      console.error('[telegram]', err.message)
      return json(502, { ok: false, error: 'envoi impossible' })
    }
  },
}
