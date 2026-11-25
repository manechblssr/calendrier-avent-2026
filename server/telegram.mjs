// Outils Telegram partagés par le serveur et les scripts (aucune dépendance).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const ENV_PATH = join(ROOT, '.env')

/** Lit le fichier .env (clé=valeur) et complète process.env sans écraser l'existant. */
export function loadEnv() {
  if (!existsSync(ENV_PATH)) return
  for (const line of readFileSync(ENV_PATH, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line)
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2]
  }
}

/** Écrit (ou remplace) une variable dans le fichier .env. */
export function setEnvValue(key, value) {
  const text = existsSync(ENV_PATH) ? readFileSync(ENV_PATH, 'utf8') : ''
  const line = `${key}=${value}`
  const re = new RegExp(`^${key}=.*$`, 'm')
  writeFileSync(ENV_PATH, re.test(text) ? text.replace(re, line) : `${text.trimEnd()}\n${line}\n`)
  process.env[key] = String(value)
}

function token() {
  const t = process.env.TELEGRAM_BOT_TOKEN
  if (!t) throw new Error('TELEGRAM_BOT_TOKEN manquant dans .env')
  return t
}

/** Appelle une méthode de l'API Bot de Telegram. */
export async function telegram(method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload ?? {}),
  })
  const json = await res.json()
  if (!json.ok) throw new Error(`Telegram ${method} : ${json.description ?? res.status}`)
  return json.result
}

/** Envoie un message texte à la conversation configurée (TELEGRAM_CHAT_ID). */
export async function sendMessage(text) {
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!chatId) throw new Error('TELEGRAM_CHAT_ID manquant : lance `npm run bot:setup` après avoir écrit /start au bot')
  return telegram('sendMessage', { chat_id: chatId, text, disable_web_page_preview: true })
}
