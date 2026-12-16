'use strict';

const path = require('path');
const dotenv = require('dotenv');

// Muat .env dari folder backend (bukan dari cwd), supaya server bisa dijalankan
// dari mana saja.
dotenv.config({ path: path.join(__dirname, '..', '.env') });

function angka(nilai, bawaan) {
  const n = Number(nilai);
  return Number.isFinite(n) ? n : bawaan;
}

const config = {
  port: angka(process.env.PORT, 3000),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: angka(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'jejak_game',
    connectTimeout: angka(process.env.DB_CONNECT_TIMEOUT, 10000),
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true
  }
};

module.exports = config;
