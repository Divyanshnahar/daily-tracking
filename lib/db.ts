import { neon } from '@neondatabase/serverless';

let _sql: ReturnType<typeof neon> | null = null;

export function getDB() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set. Please create .env.local with your NeonDB connection string.');
    }
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

export async function initDB() {
  const sql = getDB();

  await sql`
    CREATE TABLE IF NOT EXISTS custom_columns (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      col_key TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('checkbox', 'number')),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS entries (
      id SERIAL PRIMARY KEY,
      month_id TEXT NOT NULL,
      day INTEGER NOT NULL,
      col_key TEXT NOT NULL,
      value TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(month_id, day, col_key)
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_entries_month ON entries(month_id)
  `;
}
