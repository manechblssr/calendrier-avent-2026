# Relais Telegram (Cloudflare Worker)

Le site est statique (GitHub Pages) : il ne peut pas garder la clé du bot ni recevoir
`POST /api/notify`. Ce Worker prend le relais de `server/server.mjs` en production :

```
navigateur (github.io)  ──POST /api/notify──▶  Worker Cloudflare  ──▶  bot Telegram  ──▶  ton téléphone
                                                   │
                                    TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID (secrets)
```

Les règles sont celles de `server/events.mjs` (liste blanche des évènements) et un
limite de débit (20/min au total, 6/min par IP). Le serveur local `npm start` continue
de fonctionner tel quel pour les tests.

## 1. Se connecter (une seule fois)

```bash
npx wrangler login
```

## 2. Déployer

```bash
npx wrangler deploy
```

La commande affiche l'URL du Worker, du type
`https://calendrier-avent-notify.<ton-subdomain>.workers.dev`. **Note-la.**

## 3. Donner les secrets au Worker

Les valeurs sont dans le `.env` de ta machine (celle qui faisait tourner `npm start`) :
`TELEGRAM_BOT_TOKEN` et `TELEGRAM_CHAT_ID`.

```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN   # colle la valeur au invite, Entrée
npx wrangler secret put TELEGRAM_CHAT_ID
```

Pas de bot encore ? Crée-le avec [@BotFather](https://t.me/BotFather) (`/newbot`),
puis lance `npm run bot:setup` après avoir écrit `/start` au bot : le script récupère
tout seul le `TELEGRAM_CHAT_ID`.

## 4. Brancher le site

Renseigne la variable d'environnement du dépôt GitHub (elle n'est pas secrète) :

```bash
gh variable set VITE_NOTIFY_URL --body "https://calendrier-avent-notify.<ton-subdomain>.workers.dev"
```

ou manuellement : **Settings → Secrets and variables → Actions → Variables →
New repository variable**, nom `VITE_NOTIFY_URL`, valeur = l'URL du Worker.

Puis pousse une modification sur `main` : le site se redéploie avec l'URL intégrée.

## 5. Vérifier

```bash
# 1. Le Worker répond bien :
curl -X POST "https://calendrier-avent-notify.<ton-subdomain>.workers.dev/api/notify" ^
  -H "content-type: application/json" ^
  -d "{\"event\":\"ping\"}"

# 2. Le site envoie bien (ouvre le site, déballe une case) : tu dois recevoir le message.
```

> Sous PowerShell, remplace `^` par `` ` ``.

## Dépannage

| Symptôme | Cause probable |
| --- | --- |
| `502` / `secrets du Worker manquants` | Étape 3 oubliée : `npx wrangler secret put …` |
| `400 évènement inconnu` | Le nom d'évènement n'est pas dans `server/events.mjs` |
| `429 trop de messages` | Limite de débit atteinte (20/min global, 6/min par IP) |
| Aucun message, pas d'erreur | `VITE_NOTIFY_URL` absente ou fausse → refais l'étape 4 puis redéploie |
| `CORS` en console | Le Worker n'est pas déployé depuis ce repo (`wrangler.jsonc` manquant) |

## Sécurité

- La clé du bot n'apparaît jamais dans le code du site ni dans le dépôt : elle reste
  dans les secrets du Worker.
- Seuls les évènements de la liste blanche peuvent écrire un message, et chaque
  message est tronqué (3 500 caractères).
- Si tu veux fermer l'accès au relais, ajoute un secret `NOTIFY_SECRET` côté Worker
  et la variable `VITE_NOTIFY_SECRET` côté build (à ajouter dans `worker/index.mjs`).
