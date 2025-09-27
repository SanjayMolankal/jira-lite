import { Pool } from 'pg';

const {
  POSTGRES_HOST = 'db1',
  POSTGRES_PORT = '5432',
  POSTGRES_DB = 'jiralite',
  POSTGRES_USER = 'postgres',
  POSTGRES_PASSWORD = 'postgres'
} = process.env;

export const pool = new Pool({
  host: POSTGRES_HOST,
  port: Number(POSTGRES_PORT),
  database: POSTGRES_DB,
  user: POSTGRES_USER,
  password: POSTGRES_PASSWORD
});

// helper
export async function query(text: string, params?: any[]) {
  const res = await pool.query(text, params);
  return res;
}

