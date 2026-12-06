# GameHub

GameHub is a CSE 412 project by Group 13. The current app displays the active
games in a PostgreSQL catalog, with each game's title, description, and price.
The interface uses React and Tailwind CSS, and a Next.js route handler retrieves
the catalog through node-postgres (`pg`). The seeded demo player can sign in
and sign out from the catalog.

## Repository layout

| Path                              | Contents                                                      |
| --------------------------------- | ------------------------------------------------------------- |
| `frontend/`                       | Next.js app, Tailwind theme, and API                          |
| `frontend/app/api/games/route.js` | `GET /api/games`, which returns active games ordered by title |
| `frontend/lib/db.js`              | PostgreSQL connection pool                                    |
| `frontend/scripts/setup-db.mjs`   | Automated database setup and population                       |
| `database/setup_schema/`          | Table definitions and constraints                             |
| `database/populate_data/`         | Sample data                                                   |
| `database/check_population.sql`   | Queries that verify the sample data                           |

## Run locally

Use Node.js 22, npm, and PostgreSQL. Start the PostgreSQL server before
running the database setup command.

### Start the app

Create `frontend/.env.local` with your PostgreSQL connection string:

```dotenv
DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_PASSWORD@localhost:5432/gamehub_phase3
```

Percent-encode reserved characters in the username or password. Keep
`.env.local` private.

If the database in `DATABASE_URL` does not exist, `npm run db:setup` creates
it and loads the sample data. The configured PostgreSQL user needs permission
to create databases. If that user lacks permission, ask a PostgreSQL admin
to create an empty database with that user as its owner, then run the same
setup command.

From the repository root:

```cmd
cd frontend
npm ci
npm run db:setup
npm run auth:setup
npm run dev
```

Open [GameHub](http://localhost:3000) to view the catalog. Open
[`/api/games`](http://localhost:3000/api/games) to verify that the API returns
the 10 seeded games as JSON.

### Demo sign-in

Run `npm run auth:setup` from `frontend/` after loading the sample database.
The command sets a local session secret and initializes the seeded
`gridrunner` account if it still has its placeholder password. It preserves
an existing password. On first setup, the generated demo password is saved
as `GAMEHUB_DEMO_PASSWORD` in `frontend/.env.local`.

Select **Sign in**, enter `gridrunner` and that password, then use **Sign out**
in the catalog to end the browser session.
