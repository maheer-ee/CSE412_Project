import { randomBytes } from 'node:crypto';
import { appendFile, readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import pg from 'pg';
import { hashPassword } from '../lib/password.mjs';

const demoUsername = 'gridrunner';
const adminUsername = 'catalogadmin';
const setupAdmin = process.argv.slice(2).includes('--admin');
const placeholder = 'demo-only-placeholder';
const localEnvFile = new URL('../.env.local', import.meta.url);

async function setup() {
  if (!process.env.DATABASE_URL)
    throw new Error('Set DATABASE_URL in frontend/.env.local.');

  const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 3000,
  });

  try {
    await client.connect();
    await client.query('BEGIN');

    const {
      rows: [account],
    } = await client.query(
      'SELECT password FROM users WHERE username = $1 FOR UPDATE',
      [demoUsername],
    );
    if (!account)
      throw new Error(
        'Demo account gridrunner is missing. Initialize the sample database first.',
      );

    const localEnv = parseEnv(
      await readFile(localEnvFile, 'utf8').catch((error) => {
        if (error.code === 'ENOENT') return '';
        throw error;
      }),
    );
    const additions = [];
    const secret =
      process.env.GAMEHUB_SESSION_SECRET || localEnv.GAMEHUB_SESSION_SECRET;
    if (!secret) {
      additions.push(
        `GAMEHUB_SESSION_SECRET=${randomBytes(32).toString('hex')}`,
      );
    } else if (secret.length < 32) {
      throw new Error('GAMEHUB_SESSION_SECRET must be at least 32 characters.');
    }

    let passwordHash;
    if (account.password === placeholder) {
      const configuredPassword =
        process.env.GAMEHUB_DEMO_PASSWORD || localEnv.GAMEHUB_DEMO_PASSWORD;
      const password =
        configuredPassword || randomBytes(15).toString('base64url');
      if (password.length < 12 || password.length > 128) {
        throw new Error('GAMEHUB_DEMO_PASSWORD must be 12 to 128 characters.');
      }
      if (!configuredPassword)
        additions.push(`GAMEHUB_DEMO_PASSWORD=${password}`);
      passwordHash = await hashPassword(password);
    }

    if (setupAdmin) {
      const {
        rows: [admin],
      } = await client.query('SELECT role FROM users WHERE username = $1', [
        adminUsername,
      ]);
      if (admin && admin.role !== 'Admin')
        throw new Error(
          'The catalogadmin username is already used by a player account.',
        );

      if (!admin) {
        const configuredPassword =
          process.env.GAMEHUB_ADMIN_PASSWORD || localEnv.GAMEHUB_ADMIN_PASSWORD;
        const password =
          configuredPassword || randomBytes(15).toString('base64url');
        if (password.length < 12 || password.length > 128)
          throw new Error(
            'GAMEHUB_ADMIN_PASSWORD must be 12 to 128 characters.',
          );

        await client.query(
          `INSERT INTO users (username, email, password, role)
            VALUES ($1, $2, $3, 'Admin')`,
          [
            adminUsername,
            'catalogadmin@example.invalid',
            await hashPassword(password),
          ],
        );
        if (!configuredPassword)
          additions.push(`GAMEHUB_ADMIN_PASSWORD=${password}`);
      }
    }

    if (additions.length) {
      await appendFile(localEnvFile, `\n${additions.join('\n')}\n`, {
        mode: 0o600,
      });
    }
    if (passwordHash) {
      await client.query('UPDATE users SET password = $1 WHERE username = $2', [
        passwordHash,
        demoUsername,
      ]);
    }

    await client.query('COMMIT');
    console.log(
      passwordHash
        ? 'Demo sign-in is ready. Use gridrunner with GAMEHUB_DEMO_PASSWORD from your local configuration.'
        : 'The existing gridrunner password was preserved.',
    );
    if (setupAdmin)
      console.log(
        'Admin sign-in is ready. Use catalogadmin with the admin password from your local configuration.',
      );
  } finally {
    await client.end();
  }
}

setup().catch((error) => {
  console.error('Auth setup failed:', error.code ?? error.message);
  process.exitCode = 1;
});
