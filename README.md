# GameHub

GameHub is a video game marketplace and personal library built by Group 13
for CSE 412. The app uses Next.js, React, and Tailwind CSS. Next.js route
handlers connect to the Phase 2 PostgreSQL database through node-postgres
(`pg`).

## Features

- **Browse and search.** Search by title, genre, or developer. Open **Filters**
  to narrow results by genre, developer, price, or release year. Flip a game
  card to see its details and player reviews.
- **Sign in and view owned games.** Sign in from the home page. Games in your
  library are marked **In your library**. Select **Owned** to show only those
  games, including delisted games you still own.
- **Buy and refund games.** Use **Buy game** for a paid game or **Add to
  library** for a free game. A single database transaction records the purchase
  price and grants ownership. Duplicate requests cannot create duplicate
  purchases. **Refund purchase** or **Remove from library** lets you confirm
  removal. The purchase record is marked `Cancelled`. Removal takes the game
  out of your library and deletes its recorded playtime and any review you
  posted for it. Purchases and refunds are simulated.
- **Review owned games.** Write, edit, or delete your review for a listed game
  you own. Reviews use a five-star rating.
- **Manage the catalog.** Admins can open **Manage catalog** beside
  **Filters** on the home page. The manager supports adding games, editing
  details and developer and genre assignments, delisting, relisting, and
  deleting. **Delete** is available for games with no purchase, library, or
  review records. Use **Delist** to hide a game with player records while
  preserving existing owners' access through **Owned**.

## Repository layout

| Path                                                             | Contents                                                              |
| ---------------------------------------------------------------- | --------------------------------------------------------------------- |
| [`frontend/app/`](frontend/app/)                                 | Home page, theme, and API route handlers                              |
| [`frontend/components/`](frontend/components/)                   | Game cards, account controls, reviews, purchases, and catalog manager |
| [`frontend/lib/`](frontend/lib/)                                 | PostgreSQL connection and shared application code                     |
| [`frontend/scripts/`](frontend/scripts/)                         | Database and account setup                                            |
| [`database/setup_schema/`](database/setup_schema/)               | Phase 2 table definitions and constraints                             |
| [`database/populate_data/`](database/populate_data/)             | Sample data                                                           |
| [`database/check_population.sql`](database/check_population.sql) | Queries for verifying the sample data                                 |

## Run locally

Use Node.js 22, npm, and PostgreSQL. Start the PostgreSQL server before
running the database setup command.

Create `frontend/.env.local` and add your PostgreSQL connection string.

```dotenv
DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_PASSWORD@localhost:5432/gamehub_phase3
```

Percent-encode reserved characters in the username or password. Git ignores
`.env.local`, which contains local credentials and the session secret.

If the database in `DATABASE_URL` does not exist, `npm run db:setup` creates
it and loads the sample data. If your PostgreSQL user cannot create databases,
have a PostgreSQL admin create an empty database owned by that user before
running setup. The setup command preserves an existing, fully initialized
GameHub database.

From the repository root, run these commands in Command Prompt.

```cmd
cd frontend
npm ci
npm run db:setup
npm run auth:setup -- --admin
npm run dev
```

Open the home page and select **Sign in**. [GameHub on localhost](http://localhost:3000)

### Local accounts

The setup command initializes the seeded player, creates the local admin, and
generates a session secret when needed. It saves generated passwords in
`frontend/.env.local` and preserves existing account passwords.

| Account | Username       | Password in `.env.local` |
| ------- | -------------- | ------------------------ |
| Player  | `gridrunner`   | `GAMEHUB_DEMO_PASSWORD`  |
| Admin   | `catalogadmin` | `GAMEHUB_ADMIN_PASSWORD` |

For player-only setup, use `npm run auth:setup`. Sign out before switching
accounts.

## Demonstrate CRUD operations

| CRUD operation            | Home-page workflow                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| **C** — Create (`INSERT`) | Buy a game to create a purchase and library entry, or select **Add game** as an admin.       |
| **R** — Read (`SELECT`)   | Search or filter the catalog, open a game card, or select **Owned**.                         |
| **U** — Update (`UPDATE`) | Edit your review, or edit a game's price as an admin.                                        |
| **D** — Delete (`DELETE`) | Delete your review or use **Delete** and **Confirm delete** on an eligible game as an admin. |

For an end-to-end player demo, acquire a listed game, find it under
**Owned**, then write, edit, and delete a review from its card.

For an admin CRUD demo, sign in as `catalogadmin`, open **Manage catalog**,
and add a demo game. Find it in the public catalog, edit its price, then
select **Delete** and **Confirm delete** before anyone acquires it.
