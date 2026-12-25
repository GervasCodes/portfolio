const { Pool, types, defaults } = require('pg');
const env = require('./env');

// Keep the value shapes the app was written against: COUNT/SUM as numbers,
// dates and timestamps as plain strings (all stored in UTC).
types.setTypeParser(20, Number);
types.setTypeParser(1700, Number);
[1082, 1114, 1184].forEach((oid) => types.setTypeParser(oid, (v) => v));
defaults.parseInputDatesAsUTC = true;

const ERROR_CODES = { '23505': 'ER_DUP_ENTRY', '42P01': 'ER_NO_SUCH_TABLE' };

function connectionConfig() {
  let ssl;
  if (env.DB_SSL) {
    ssl = env.DB_CA ? { ca: env.DB_CA, rejectUnauthorized: true } : { rejectUnauthorized: false };
  }
  return {
    host: env.DB_HOST, port: env.DB_PORT, user: env.DB_USER,
    password: env.DB_PASSWORD, database: env.DB_NAME, ssl,
    options: '-c timezone=UTC',
  };
}

/** `?` placeholders -> $1, $2 ...; LIKE -> ILIKE (case-insensitive, as before). */
function toPostgres(sql) {
  let n = 0;
  return sql.replace(/\?/g, () => `$${(n += 1)}`).replace(/\bLIKE\b/g, 'ILIKE');
}

// Arrays and plain objects are only ever bound to JSON columns.
const toParam = (v) =>
  Array.isArray(v) || (v && v.constructor === Object) ? JSON.stringify(v) : v;

class Database {
  constructor() {
    this.pool = null;
  }

  connect() {
    if (!this.pool) {
      this.pool = new Pool({ ...connectionConfig(), max: 10 });
      this.pool.on('error', (err) => console.error('[db] idle client error:', err.message));
    }
    return this.pool;
  }

  getPool() {
    return this.connect();
  }

  /** SELECT -> rows. INSERT -> { insertId, affectedRows }. UPDATE/DELETE -> { affectedRows }. */
  async query(sql, params = []) {
    let text = toPostgres(sql.trim().replace(/;$/, ''));
    const command = text.split(/\s+/)[0].toUpperCase();
    if (command === 'INSERT' && !/\bRETURNING\b/i.test(text)) text += ' RETURNING id';
    try {
      const result = await this.getPool().query(text, params.map(toParam));
      if (command === 'SELECT' || command === 'WITH') return result.rows;
      return { insertId: result.rows[0]?.id, affectedRows: result.rowCount };
    } catch (err) {
      if (ERROR_CODES[err.code]) err.code = ERROR_CODES[err.code];
      else if (err.code === '22P02' || err.code === '22007') err.statusCode = 400;
      throw err;
    }
  }

  async testConnection() {
    await this.getPool().query('SELECT 1');
    return true;
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}

module.exports = new Database();
module.exports.connectionConfig = connectionConfig;
module.exports.toPostgres = toPostgres;
