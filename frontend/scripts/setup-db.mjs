import { readFile } from 'node:fs/promises';
import pg from 'pg';

const { Client } = pg;
const tables = ['users', 'game', 'developer', 'genre', 'game_developer',
  'game_genre', 'purchase', 'library', 'review'];
const files = [
  'setup_schema/step2_create_entity_tables.sql',
  'setup_schema/step3_create_junction_tables.sql',
  'setup_schema/step4_create_purchase_library_review.sql',
  'populate_data/step1_populate_main_tables.sql',
  'populate_data/step2_link_games.sql',
  'populate_data/step3_add_purchases_and_library.sql',
  'populate_data/step4_add_reviews.sql',
];

async function setup() {
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in frontend/.env.local.');
  const url = new URL(process.env.DATABASE_URL);
  const name = decodeURIComponent(url.pathname.slice(1));
  if (!name || ['postgres', 'template0', 'template1'].includes(name)) {
    throw new Error('Use a dedicated GameHub database in DATABASE_URL.');
  }
  const client = new Client({ connectionString: url.href });
  try {
    await client.connect();
  } catch (error) {
    await client.end();
    if (error.code !== '3D000') throw error;
    const adminUrl = new URL(url);
    adminUrl.pathname = '/postgres';
    const admin = new Client({ connectionString: adminUrl.href });
    try {
      await admin.connect();
      const identifier = '"' + name.replaceAll('"', '""') + '"';
      try {
        await admin.query('CREATE DATABASE ' + identifier);
        console.log('Created database.');
      } catch (error) {
        if (error.code !== '42P04') throw error;
      }
    } finally {
      await admin.end();
    }
    return setup();
  }
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(41213)");
    await client.query('SET LOCAL search_path TO public');
    const { rows } = await client.query(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public'"
    );
    const existing = new Set(rows.map(row => row.tablename));
    const present = tables.filter(table => existing.has(table));
    if (present.length === tables.length) {
      console.log('All nine GameHub tables already exist. Existing data preserved.');
    } else if (existing.size > 0) {
      throw new Error('Public schema is not empty or is partially initialized. No changes made.');
    } else {
      for (const file of files) {
        // Seed files each have their own transaction; use one outer transaction instead.
        const sql = (await readFile(new URL('../../database/' + file, import.meta.url), 'utf8'))
          .replace(/^\s*BEGIN;\s*/i, '')
          .replace(/\s*COMMIT;\s*$/i, '');
        await client.query(sql);
        console.log('Applied ' + file);
      }
    }
    const result = await client.query('SELECT COUNT(*)::int AS count FROM game');
    await client.query('COMMIT');
    console.log('GameHub ready: ' + result.rows[0].count + ' games.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

setup().catch(error => {
  console.error('Database setup failed: ' + (error.code || error.message));
  process.exitCode = 1;
});
