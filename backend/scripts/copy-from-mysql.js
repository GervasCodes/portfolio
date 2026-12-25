/* One-off: copy your existing MySQL data into the new PostgreSQL database.
   Set MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE next
   to the new DB_* values, run `npm run migrate`, then this script (no seed). */
const mysql = require('mysql2/promise');
const { Client } = require('pg');
const { connectionConfig } = require('../src/config/database');

const TABLES = ['profiles', 'projects', 'skills', 'experiences', 'blogs', 'certificates',
  'achievements', 'contacts', 'media', 'settings', 'analytics_visits', 'admins',
  'project_media', 'blog_post_views', 'blog_reactions', 'refresh_tokens', 'newsletter_subscribers'];

async function run() {
  const source = await mysql.createConnection({
    host: process.env.MYSQL_HOST, port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER, password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE, ssl: { rejectUnauthorized: false },
    dateStrings: true, timezone: 'Z',
  });
  await source.query("SET time_zone = '+00:00'");
  const target = new Client(connectionConfig());
  await target.connect();
  try {
    await target.query('BEGIN');
    // Replaces whatever is in the target (e.g. the admin created at startup).
    await target.query(`TRUNCATE ${TABLES.join(', ')} RESTART IDENTITY CASCADE`);
    for (const table of TABLES) {
      const [rows] = await source.query(`SELECT * FROM \`${table}\``);
      for (const row of rows) {
        const columns = Object.keys(row);
        const values = columns.map((c) => {
          const v = row[c];
          return v !== null && typeof v === 'object' ? JSON.stringify(v) : v;
        });
        await target.query(
          `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map((_, i) => `$${i + 1}`).join(', ')})`,
          values
        );
      }
      if (rows.length) {
        await target.query(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), (SELECT MAX(id) FROM ${table}))`);
      }
      console.log(`${table}: ${rows.length} rows`);
    }
    await target.query('COMMIT');
  } catch (err) {
    await target.query('ROLLBACK');
    throw err;
  } finally {
    await source.end();
    await target.end();
  }
}

run().catch((err) => {
  console.error('Copy failed, nothing was written:', err.message);
  process.exit(1);
});
