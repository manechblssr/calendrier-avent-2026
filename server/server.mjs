// Serveur du calendrier (à lancer sur le ChromeOS) :
//  - sert le site construit (dossier dist/) ;
//  - reçoit les évènements du site sur POST /api/notify et les relaie au bot Telegram.
// La clé du bot reste ici, dans .env : elle n'est jamais envoyée au navigateur.
//
// Lancement : npm run build && npm start   (port 8080 par défaut, ou PORT=xxxx)

import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { ROOT, loadEnv, sendMessage } from './telegram.mjs'
import { formatEvent } from './events.mjs'

loadEnv()

const PORT = Number(process.env.PORT) || 8080
const DIST = join(ROOT, 'dist')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
}

// Anti-abus : 20 messages par minute maximum, tous évènements confondus.
const LIMIT = 20
let windowStart = Date.now()
let sentInWindow = 0
function allowSend() {
  const now = Date.now()
  if (now - windowStart > 60_000) {
    windowStart = now
    sentInWindow = 0
  }
  sentInWindow += 1
  return sentInWindow <= LIMIT
}

function readBody(req, maxBytes = 4096) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > maxBytes) {
        reject(new Error('too large'))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

async function handleNotify(req, res) {
  let payload
  try {
    payload = JSON.parse(await readBody(req))
  } catch {
    return json(res, 400, { ok: false, error: 'requête invalide' })
  }
  const text = formatEvent(String(payload?.event ?? ''), payload?.data, payload?.preview === true)
  if (!text) return json(res, 400, { ok: false, error: 'évènement inconnu' })
  if (!allowSend()) return json(res, 429, { ok: false, error: 'trop de messages' })
  try {
    await sendMessage(text)
    json(res, 200, { ok: true })
  } catch (err) {
    console.error('[telegram]', err.message)
    json(res, 502, { ok: false })
  }
}

async function serveStatic(req, res) {
  const url = new URL(req.url, 'http://localhost')
  let path = decodeURIComponent(url.pathname)
  if (path.endsWith('/')) path += 'index.html'
  const file = normalize(join(DIST, path))
  if (file !== DIST && !file.startsWith(DIST + sep)) {
    res.writeHead(403).end()
    return
  }
  try {
    const info = await stat(file)
    if (!info.isFile()) throw new Error('not a file')
    res.writeHead(200, {
      'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
      'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    })
    res.end(await readFile(file))
  } catch {
    // Application monopage : on renvoie la page d'accueil
    try {
      res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-cache' })
      res.end(await readFile(join(DIST, 'index.html')))
    } catch {
      res.writeHead(500).end('Site non construit : lance `npm run build`.')
    }
  }
}

createServer((req, res) => {
  if (req.method === 'POST' && req.url?.split('?')[0].endsWith('/api/notify')) return void handleNotify(req, res)
  if (req.method === 'GET' || req.method === 'HEAD') return void serveStatic(req, res)
  res.writeHead(405).end()
}).listen(PORT, () => {
  console.log(`Calendrier servi sur http://localhost:${PORT}`)
  if (!process.env.TELEGRAM_CHAT_ID) console.warn('⚠️  TELEGRAM_CHAT_ID manquant : lance `npm run bot:setup`.')
})
