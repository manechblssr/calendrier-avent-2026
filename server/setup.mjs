// Relie le bot à ta conversation Telegram.
// 1. Ouvre Telegram et écris /start à ton bot.
// 2. Lance : npm run bot:setup
// Le script trouve ta conversation, enregistre son identifiant dans .env
// et t'envoie un message de confirmation.

import { loadEnv, setEnvValue, sendMessage, telegram } from './telegram.mjs'

loadEnv()

const me = await telegram('getMe')
console.log(`Bot : @${me.username}`)
console.log('En attente de ton message /start (60 s max)…')

const deadline = Date.now() + 60_000
let chat = null
let offset
while (!chat && Date.now() < deadline) {
  const updates = await telegram('getUpdates', { timeout: 20, offset, allowed_updates: ['message'] })
  for (const u of updates) {
    offset = u.update_id + 1
    if (u.message?.chat?.type === 'private') chat = u.message.chat
  }
}

if (!chat) {
  console.error("Aucun message reçu. Écris /start à ton bot dans Telegram, puis relance `npm run bot:setup`.")
  process.exit(1)
}

// Marque les messages comme lus côté Telegram
await telegram('getUpdates', { offset, timeout: 0 })
setEnvValue('TELEGRAM_CHAT_ID', chat.id)
await sendMessage('✅ Bot relié au calendrier de l’Avent. Tu recevras ici les infos du site.')
console.log(`Conversation reliée (${chat.first_name ?? 'privée'}). Identifiant enregistré dans .env.`)
