# Goal Planner

Un planificateur d'objectifs avec un agent IA : tu donnes un objectif, l'agent le découpe en tâches, les planifie et ajuste le plan selon ta progression. Tout ce que l'agent fait est aussi faisable à la main depuis l'interface.

## Stack

- **Frontend** : React + TypeScript + Vite + Tailwind CSS, React Router, TanStack Query
- **Backend** : Node.js + Express + TypeScript
- **Base de données** : SQLite avec Drizzle ORM (migration possible vers PostgreSQL)
- **Auth** : email + mot de passe (bcrypt), JWT dans un cookie httpOnly
- **Validation** : Zod
- **Agent IA** : API Claude avec tool use (à venir)

## Architecture

```
planner/
├── backend/src/
│   ├── routes/        couche HTTP : auth, goals, tasks
│   ├── services/      logique métier, partagée entre les routes et (bientôt) l'agent
│   ├── db/            schéma Drizzle et connexion
│   ├── middleware/    authentification, gestion d'erreurs
│   └── schemas.ts     validation des entrées (Zod)
└── frontend/          application React
```

Les routes REST et les outils de l'agent appelleront les mêmes fonctions de `services/`, donc aucune logique n'est dupliquée.

## Prérequis

- **Node.js 22 LTS** recommandé (minimum : 20.19). Avec une version plus ancienne, Vite ne démarre pas (`styleText` introuvable dans `node:util`).
- Avec [nvm](https://github.com/nvm-sh/nvm) : `nvm install` puis `nvm use` à la racine du projet (le fichier `.nvmrc` indique la version).

## Lancer le backend

```bash
cd backend
cp .env.example .env     # puis renseigner JWT_SECRET (openssl rand -hex 32)
npm install
npm run dev
```

L'API tourne sur http://localhost:3001. Les migrations sont appliquées au démarrage.
Après une modification de `src/db/schema.ts` : `npm run db:generate`.

## Lancer le frontend

Dans un second terminal, avec le backend déjà lancé :

```bash
cd frontend
npm install
npm run dev
```

L'application tourne sur http://localhost:5173. Vite redirige les appels `/api` vers le backend (port 3001), donc le cookie de session fonctionne sans configuration CORS particulière en développement.

## API

Toutes les routes `goals` et `tasks` exigent d'être connecté, et chaque utilisateur ne voit que ses propres données.

| Méthode | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter |
| POST | `/api/auth/logout` | Se déconnecter |
| GET | `/api/auth/me` | Utilisateur courant |
| GET | `/api/goals` | Lister ses objectifs (avec `taskCount` et `doneCount`) |
| POST | `/api/goals` | Créer un objectif |
| GET | `/api/goals/:id` | Détail d'un objectif avec ses tâches |
| PATCH | `/api/goals/:id` | Modifier un objectif |
| DELETE | `/api/goals/:id` | Supprimer un objectif (et ses tâches) |
| POST | `/api/tasks` | Créer une tâche (`goalId` requis) |
| PATCH | `/api/tasks/:id` | Modifier une tâche |
| DELETE | `/api/tasks/:id` | Supprimer une tâche |

## Feuille de route

- [x] Backend TypeScript : base de données, auth, CRUD objectifs et tâches
- [x] Frontend : inscription / connexion, liste d'objectifs, détail avec gestion complète des tâches
- [ ] Agent IA : outils et chat, puis "Générer un plan" avec validation par l'utilisateur
- [ ] Finitions et déploiement
