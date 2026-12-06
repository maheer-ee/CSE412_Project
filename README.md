# GameHub

GameHub is a CSE 412 project by Group 13. The current app displays the active
games in a PostgreSQL catalog, with each game's title, description, and price.
The interface uses React and Tailwind CSS, and a Next.js route handler retrieves
the catalog through node-postgres (`pg`).

## Repository layout

| Path | Contents |
| --- | --- |
| `frontend/` | Next.js app, Tailwind theme, and API |
| `frontend/app/api/games/route.js` | `GET /api/games`, which returns active games ordered by title |
| `frontend/lib/db.js` | PostgreSQL connection pool |
| `frontend/scripts/setup-db.mjs` | Automated database setup and population |
| `database/setup_schema/` | Table definitions and constraints |
| `database/populate_data/` | Sample data |
| `database/check_population.sql` | Queries that verify the sample data |

## Run locally

Use Node.js 22, npm, and PostgreSQL.

### Start the app

Create `frontend/.env.local` with your PostgreSQL connection string:

```dotenv
DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_PASSWORD@localhost:5432/gamehub_phase3
```

Percent-encode reserved characters in the username or password. Keep
`.env.local` private.

From the repository root:

```cmd
cd frontend
npm ci
npm run db:setup
npm run dev
```

Open [GameHub](http://localhost:3000) to view the catalog. Open
[`/api/games`](http://localhost:3000/api/games) to verify that the API returns
the 10 seeded games as JSON.
