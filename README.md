# Notation des cibles d'acquisition

Frontend Next.js du Groupe Poncelet. L'interface appelle les routes de l'API : identité, cibles, import, enrichissement, calculs, rejeu, paramètres et registre.

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, shadcn/ui, TanStack Query, TanStack Table, React Hook Form et Zod.

## Prérequis

- Node.js 22 ou plus récent
- npm
- Le backend NestJS, démarré sur le port 3000

## Installation

```bash
npm install
cp .env.example .env.local
```

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_API_URL` | Origine du backend, sans barre oblique finale. Valeur locale : `http://localhost:3000`. |

Le navigateur n'appelle pas cette origine. Next.js proxifie les requêtes de `/backend/*` vers l'API, parce que le backend n'autorise pas le CORS.

## Démarrage

```bash
npm run dev
```

L'application écoute sur [http://localhost:3001](http://localhost:3001). Le port 3000 reste celui de l'API.

La page d'accueil redirige vers `/connexion`. Deux analystes de démonstration sont proposés : Horus et Strong. Le profil affiché ensuite vient de `GET /auth/me`. Le jeton n'est pas stocké dans le navigateur.

## Vérifications

```bash
npm run typecheck
npm run lint
npm run build
```
