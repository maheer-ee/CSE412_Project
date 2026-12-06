import { Pool } from 'pg';

const pool =
  globalThis.gameHubDbPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 3000,
  });

if (process.env.NODE_ENV === 'development') {
  globalThis.gameHubDbPool = pool;
}

export default pool;
