# Notation des cibles d'acquisition

Interface Next.js du Groupe Poncelet. Elle affiche les cibles de l'entité connectée, le score avec sa complétude, et le détail de chaque critère. Les appels passent par l'API NestJS. Masquer un bouton ne remplace pas le contrôle serveur : une cible d'une autre entité répond « Cible introuvable. ».

## Lancer le projet

Le backend doit déjà écouter sur le port 3000. Voir son README pour `docker compose up --build` ou `npm start`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

L'application écoute sur [http://localhost:3001](http://localhost:3001). La page d'accueil redirige vers `/connexion`.

Pour une version construite :

```bash
npm run build
npm start
```

## Prérequis

- Node.js 22 ou plus récent
- npm
- L'API de notation, sur le port 3000

## Variable d'environnement

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_API_URL` | Origine du backend, sans barre oblique finale. Valeur locale : `http://localhost:3000`. |

Le navigateur n'appelle pas cette origine. Next.js réécrit `/backend/*` vers l'API, parce que le backend n'autorise pas le CORS. `src/proxy.ts` ajoute l'en-tête `X-USER-TOKEN` à ces requêtes. Sans session, les autres pages renvoient vers `/connexion`.

## Parcours

Deux analystes sont proposés à la connexion : Horus et Strong. Le profil affiché ensuite vient de `GET /auth/me`.

Le cookie `demo-account` contient seulement `horus` ou `strong`. Il est `httpOnly`, dure douze heures, et ne contient pas le jeton. Le serveur Next traduit cet identifiant en `horus-token` ou `strong-token` au moment de l'appel.

Le tableau de bord et la liste des entreprises sont triés par score décroissant. Le score s'affiche avec sa complétude :

```text
64,29 % calculé sur 70 % des critères
```

Les zéros finaux tombent : `100.00` devient `100 %`, et `62.50` reste `62,50 %`. Quand l'API indique `registryUnavailable`, la phrase ajoute « , incomplet parce que le registre est indisponible ». C'est le cas après une panne du registre sur un effectif ou un résultat net encore vide.

Un clic sur une ligne ouvre un volet. Il détaille chaque critère :

| Statut affiché | Sens |
|---|---|
| Correspond | la valeur respecte le seuil |
| Ne correspond pas | la valeur est connue et hors seuil |
| Inconnu | la donnée est vide |
| Indisponible | le registre n'a pas pu fournir la donnée |

Le volet montre aussi la valeur, le poids, l'origine (`CSV` ou `Registre`) et la date d'obtention. « Ouvrir la fiche » mène à la page de la cible, qui reprend les mêmes critères.

Depuis la fiche, on peut recalculer, enrichir depuis le registre, ou simuler une panne. L'historique conserve chaque calcul. Ouvrir un calcul permet de le rejouer : le résultat est recalculé depuis l'instantané et n'est pas enregistré.

La page des paramètres modifie les poids, l'activation et les seuils. L'enregistrement ne recalcule pas les cibles déjà notées. La version de configuration affichée est celle renvoyée par l'API.

L'import envoie un CSV au champ `file`. Le compte rendu sépare les lignes importées et les lignes rejetées. Un clic sur une ligne importée ouvre le même volet.

Horus voit Alpha Logiciels, Delta Info et Gamma Data. Strong voit Beta Conseil et Epsilon Web. Ces listes suivent les données réellement présentes dans l'API. Un enrichissement ou une panne simulée change le score et la phrase, y compris après un rechargement.

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, composants shadcn/ui, TanStack Query.

TanStack Query charge les listes, les fiches, les calculs et les mutations. Les formulaires de paramètres et d'import sont des composants contrôlés.

## Choix

- Le jeton reste sur le serveur Next. Le navigateur ne le stocke pas.
- Le proxy évite d'ouvrir le CORS du backend pour cette démonstration.
- Le premier clic ouvre un volet plutôt qu'une nouvelle page, comme le demande le cahier des charges. La fiche reste accessible pour l'enrichissement, le recalcul et l'historique.
- La phrase du score est composée dans l'interface à partir de `latestScore`, `latestCompleteness` et `registryUnavailable`. L'API continue de renvoyer les nombres sur deux décimales.
- Une cible hors entité n'est pas filtrée seulement dans l'écran : l'appel aboutit au message 404 de l'API.

## Vérifications

```bash
npm run typecheck
npm run lint
npm run build
```

## Avec plus de temps

Des tests de parcours dans le navigateur, sur la connexion, le volet, la panne du registre et le refus d'une autre entité. Un suivi d'import pour un gros fichier, sans bloquer la page. Un même déploiement que l'API, pour lancer les deux applications ensemble.
