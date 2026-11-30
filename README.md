# Calendrier de l'Avent 2026

Calendrier de l'Avent interactif (1er → 24 décembre), une case se déverrouille chaque matin à **06h30 (heure de Paris)**.
Vite + React + TypeScript + Tailwind CSS v4 + Motion + canvas-confetti + lucide-react. 100 % statique, prêt pour GitHub Pages.

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère dist/
```

## Mode aperçu (tests)

- Ajouter `?preview=true` à l'URL, **ou** cliquer 5 fois rapidement sur la petite étoile dorée de la guirlande.
- Le bandeau en bas permet de simuler une date/heure, tout déverrouiller, refermer les cases ouvertes et afficher un exemple de chaque type de surprise.
- Le mode reste actif pour l'onglet en cours ; la croix le désactive.
- `&motion=full` force les animations complètes même si l'appareil demande des animations réduites (pour tester les ouvertures mises en scène).

## Remplir les cases

Tout se passe dans [`src/data/calendarDays.ts`](src/data/calendarDays.ts), objet `content` :

```ts
const content = {
  1: { title: 'Un premier mot doux', surprise: { type: 'love-note', greeting: 'Mon cœur,', body: '…', signature: 'Moi' } },
  2: { surprise: { type: 'photo-memory', src: 'photos/plage.jpg', alt: '…', caption: '…' } },
}
```

Types disponibles (détail dans [`src/types/calendar.ts`](src/types/calendar.ts), exemples dans [`src/data/sampleSurprises.ts`](src/data/sampleSurprises.ts)) :

| type | usage |
| --- | --- |
| `love-note` | lettre / poème (paragraphes séparés par une ligne vide) |
| `photo-memory` | photo + légende, date, lieu (images dans `public/photos/`) |
| `coupon` | bon cadeau avec bouton « Utiliser ce bon » mémorisé |
| `media` | `audio`, `video` (fichiers dans `public/media/`), `youtube`, `spotify`, `link` |
| `mini-game` | `quiz` (questions à choix) ou `scratch` (carte à gratter) |

Teinte et taille de chaque case : objet `look`. Ordre dans la grille : `gridOrder`.

## Réglages du déverrouillage

[`src/utils/timeLock.ts`](src/utils/timeLock.ts) : `CALENDAR_YEAR`, `UNLOCK_HOUR`, `UNLOCK_MINUTE`, et `UNLOCK_TIME_ZONE` (`'Europe/Paris'` ou `'local'`).

## Hébergement

`npm run build` génère un site 100 % statique dans `dist/` : n'importe quel serveur de fichiers statiques suffit (Nginx, Caddy, `npx serve dist`…).
`base: './'` dans `vite.config.ts` rend les chemins relatifs : le site fonctionne à la racine comme dans un sous-dossier.

### GitHub Pages (actif)

Dépôt **public** + workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) :
chaque push sur `main` build `dist/` et publie le site sur
**https://manechblssr.github.io/calendrier-avent-2026/**.

- Source : **Settings → Pages → Source: GitHub Actions**.
- `VITE_NOTIFY_URL` (variable d'environnements Actions) = URL du relais Telegram (voir ci-dessous).

### Notifications Telegram

Le site statique ne peut pas relayer les évènements : un **Cloudflare Worker** fait
office de serveur (`worker/index.mjs`, mêmes règles que `server/server.mjs`).
Procédure complète : [`docs/cloudflare-worker.md`](docs/cloudflare-worker.md).

En local, `npm start` sert toujours `dist/` et relaie sur Telegram avec le `.env` du dossier.

Les cases ouvertes, la préférence sonore et les bons utilisés sont sauvegardés dans le `localStorage` du navigateur.
