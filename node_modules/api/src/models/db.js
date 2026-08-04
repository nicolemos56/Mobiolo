import pkg from 'pg';
const { Pool } = pkg;

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'mobiolo_user',
  password: process.env.DB_PASSWORD || 'mobiolo_password',
  database: process.env.DB_NAME || 'mobiolo_db',
});