# Consignes d'Architecture — Calendrier de l'Avent Interactif (`consigne-calendrier.md`)

## 0. Protocole d'Initialisation Obligatoire (À EXÉCUTER EN PREMIER)
Avant d'écrire la moindre ligne de code ou de créer un fichier, tu dois impérativement :
1. **Explorer l'environnement complet du projet** : lister l'arborescence, lire les fichiers de configuration existants (`package.json`, `tsconfig.json`, `vite.config.*`, `README.md`, etc.).
2. **Charger et lire tous tes outils disponibles** : inspecter et lire l'intégralité des **skills** (`.opencode/`, `.claude/`, dossiers de compétences), **plugins**, **serveurs MCP** et règles locales disponibles dans ton contexte.
3. **Appliquer strictement** les conventions, bonnes pratiques et capacités offertes par ces skills/plugins/MCP tout au long du développement.

---

## 1. Objectif du Projet
Créer l'architecture complète et l'interface principale d'un **Calendrier de l'Avent web interactif (du 1er au 24 décembre)** destiné à mon amoureuse, conçu pour être hébergé gratuitement sur **GitHub Pages (`*.github.io`)**.

**Périmètre actuel (Phase 1 — Architecture & Moteur) :**
- Construire toute l'architecture technique, le design system, les animations, la logique temporelle de déverrouillage et la grille interactive des 24 cases.
- Préparer une structure de données modulaire et typée avec des contenus *placeholders* propres pour les 24 jours. **Ne rédige pas encore le contenu définitif des surprises** : j'enverrai des prompts dédiés plus tard pour remplir chaque case.

---

## 2. Direction Artistique : « Rose Girly & Magie de Noël »
L'univers visuel doit mêler une esthétique **romantique, rose, girly et féerique** à la chaleur **festive de Noël** :
- **Palette de couleurs** :
  - Dégradés doux de rose poudré, rose pastel, rose bonbon et blush (`#FFF0F5`, `#FFD1DC`, `#FF85A2`, `#E75480`).
  - Accents précieux **Or Rose / Champagne** (`#E0BFB8`, `#F7E7CE`, `#D4AF37`) pour les bordures, rubans et détails brillants.
  - Touches de **Noël** : blanc neige scintillant, rouge framboise/houx profond et vert sapin subtil sur certains ornements.
- **Typographie** :
  - Une police élégante, romantique ou calligraphique pour les titres et numéros de jours (ex. *Playfair Display*, *Great Vibes* ou *Pacifico* via Google Fonts).
  - Une police moderne, douce et très lisible pour les textes et compteurs (ex. *Quicksand* ou *Nunito*).
- **Ambiance & Décor** :
  - En-tête féerique animé (guirlande lumineuse scintillante, rubans, cœurs et flocons).
  - Design 100 % **responsive** (parfait sur mobile iOS/Android comme sur ordinateur).

---

## 3. Dynamisme, Mouvement & Animations (Priorité Haute)
Le site doit être **vivant, fluide et plein de mouvement** dès l'arrivée sur la page :
1. **Arrière-plan animé en continu** : Particules flottantes combinant flocons de neige, petits cœurs et paillettes dorées (avec léger effet parallaxe ou réaction au mouvement de la souris / du doigt).
2. **Entrée chorégraphiée** : Apparition progressive et rebondissante (*spring physics*) des 24 cases au chargement.
3. **Micro-interactions sur chaque case** :
   - Survol / toucher : élévation 3D douce, reflet brillant (*shimmer*), ruban ou nœud qui frémit.
   - Case du jour disponible (non encore ouverte) : halo lumineux pulsant, petite secousse périodique pour attirer l'attention.
   - Case verrouillée (clic prématuré) : animation de tremblement joueur (*wiggle*) + bulle/toast mignon indiquant le temps restant avant l'ouverture.
4. **Animation d'ouverture de case** :
   - Effet spectaculaire lors du premier déverrouillage (ouverture de porte 3D, dénouage de ruban ou enveloppe qui s'ouvre) accompagné d'une explosion de confettis en forme de cœurs et d'étoiles.
5. **Compte à rebours en temps réel** : Widget animé affichant le décompte dynamique jusqu'au prochain déverrouillage à **06h30**.

---

## 4. Mécanique Temporelle (Déverrouillage à 06h30)
Implémenter un moteur temporel fiable (`src/utils/timeLock.ts`) :
- **Règle d'ouverture** : La case du jour $N$ (pour $N \in [1, 24]$) se déverrouille le **$N$ décembre à 06h30:00** (heure locale de l'utilisateur, avec support du fuseau `Europe/Paris`).
- **3 états visuels distincts par case** :
  1. `locked` (Verrouillée) : Cadenas doré / ruban fermé, compte à rebours au clic.
  2. `available` (Prête à ouvrir) : Brillance active, animation d'appel, prête pour la découverte.
  3. `opened` (Déjà ouverte) : Persistance dans le `localStorage`, badge « Ouvert » élégant, reste consultable à tout moment sans rejouer obligatoirement l'intro complète (avec option pour rejouer l'animation).
- **Mode Aperçu / Créateur (indispensable pour les tests)** :
  - Prévoir un mode secret permettant de tester toutes les cases avant décembre (ex. activable via le paramètre d'URL `?preview=true` ou en cliquant 5 fois rapidement sur un élément décoratif discret du header).
  - Ce mode doit afficher un petit bandeau discret permettant de simuler n'importe quelle date/heure (ex. « Simuler le 14 décembre à 06h31 ») ou de tout déverrouiller.

---

## 5. Architecture Technique & Déploiement GitHub Pages
- **Stack recommandée** (sauf contrainte existante dans le repo) : **Vite + React + TypeScript + Tailwind CSS + Framer Motion** (ou `motion`) + `canvas-confetti` + `lucide-react`.
- **Compatibilité `github.io` stricte** :
  - Configurer `base: './'` (ou le nom du repo) dans `vite.config.ts` pour éviter toute erreur 404 sur les assets.
  - Aucune dépendance backend : tout fonctionne côté client (`localStorage` pour la sauvegarde des cases ouvertes et préférences sonores).
  - Ajouter un workflow GitHub Actions prêt à l'emploi (`.github/workflows/deploy.yml`) pour déployer automatiquement sur GitHub Pages à chaque `push` sur `main`.
- **Architecture modulaire pour le remplissage futur des cases** :
  - Centraliser les données des 24 jours dans un fichier dédié `src/data/calendarDays.ts`.
  - Typer chaque jour (`CalendarDay`) pour supporter facilement plusieurs types de surprises que j'ajouterai plus tard :
    - `love-note` (lettre douce / poème)
    - `photo-memory` (photo souvenir + légende)
    - `coupon` (bon cadeau / activité à deux interactif)
    - `media` (musique, lien vidéo ou message vocal)
    - `mini-game` (quiz couple, carte à gratter ou surprise interactive)
  - Créer un composant de modale/carte de surprise (`DayModal.tsx`) capable de rendre élégamment chacun de ces types dès qu'ils seront remplis.

---

## 6. Livrables Attendus & Validation
1. Arborescence claire, propre et découpée en composants réutilisables.
2. Interface complète, animée et fonctionnelle avec les 24 cases (ordonnées de manière harmonieuse ou ludique) et des *placeholders* élégants (« Surprise du jour N en préparation... »).
3. Vérification complète : lancer `npm run build` et corriger toute erreur TypeScript, CSS ou de bundling avant de conclure.
