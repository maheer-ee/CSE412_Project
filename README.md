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
| `database/setup_schema/` | Table definitions and constraints |
| `database/populate_data/` | Sample data |
| `database/check_population.sql` | Queries that verify the sample data |

## Run locally

Use Node.js 22, npm, and PostgreSQL. The commands below use Windows Command
Prompt. Start PostgreSQL and make sure `createdb` and `psql` are available.

### Initialize PostgreSQL

From the repository root, create an empty database. Replace `YOUR_DB_USER`
with your PostgreSQL username in each command.

```cmd
createdb -h localhost -p 5432 -U YOUR_DB_USER gamehub_phase3
psql -X -h localhost -p 5432 -U YOUR_DB_USER -d gamehub_phase3 -v ON_ERROR_STOP=1 ^
  -f "database\setup_schema\step2_create_entity_tables.sql" ^
  -f "database\setup_schema\step3_create_junction_tables.sql" ^
  -f "database\setup_schema\step4_create_purchase_library_review.sql" ^
  -f "database\populate_data\step1_populate_main_tables.sql" ^
  -f "database\populate_data\step2_link_games.sql" ^
  -f "database\populate_data\step3_add_purchases_and_library.sql" ^
  -f "database\populate_data\step4_add_reviews.sql"
psql -X -h localhost -p 5432 -U YOUR_DB_USER -d gamehub_phase3 -f "database\check_population.sql"
```

The check should show nine tables, including 10 games. If you already loaded
the GameHub data, use that database and skip initialization. The Step 1 reset
script drops the GameHub tables and their data.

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
