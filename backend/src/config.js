'use strict';

const path = require('path');
const dotenv = require('dotenv');

// Muat .env dari folder backend (bukan dari cwd), supaya server bisa dijalankan
// dari mana saja. Variabel environment yang sudah ada (mis. dari dashboard
// Vercel) tidak ditimpa oleh dotenv.
dotenv.config({ path: path.join(__dirname, '..', '.env') });

function angka(nilai, bawaan) {
  const n = Number(nilai);
  return Number.isFinite(n) ? n : bawaan;
}

// Mode database:
// - PostgreSQL/Supabase bila DATABASE_URL diisi (atau DB_CLIENT=postgres).
// - MySQL/MariaDB lokal bila tidak ada DATABASE_URL (perilaku lama).
const pakaiPostgres =
  Boolean(process.env.DATABASE_URL) ||
  String(process.env.DB_CLIENT || '').toLowerCase() === 'postgres';

const db = pakaiPostgres
  ? {
      dialect: 'postgres',
      url: process.env.DATABASE_URL || '',
      // Supabase mewajibkan TLS. Set DB_SSL=false hanya untuk Postgres lokal
      // tanpa SSL.
      ssl: String(process.env.DB_SSL || '').toLowerCase() !== 'false',
      max: angka(process.env.DB_CONNECTION_LIMIT, 5),
      connectTimeout: angka(process.env.DB_CONNECT_TIMEOUT, 10000)
    }
  : {
      dialect: 'mysql',
      host: process.env.DB_HOST || '127.0.0.1',
      port: angka(process.env.DB_PORT, 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'jejak_game',
      connectTimeout: angka(process.env.DB_CONNECT_TIMEOUT, 10000),
      charset: 'utf8mb4',
      waitForConnections: true,
      connectionLimit: angka(process.env.DB_CONNECTION_LIMIT, 10),
      queueLimit: 0,
      decimalNumbers: true
    };

const config = {
  port: angka(process.env.PORT, 3000),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  db
};

module.exports = config;
