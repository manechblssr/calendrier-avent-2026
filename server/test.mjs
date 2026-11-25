// Envoie un message de test : npm run bot:test
import { loadEnv, sendMessage } from './telegram.mjs'
import { formatEvent } from './events.mjs'

loadEnv()
await sendMessage(formatEvent('ping'))
console.log('Message de test envoyé.')
