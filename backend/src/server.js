'use strict';

const config = require('./config');
const { pool } = require('./db');
const { buatApp } = require('./app');

async function mulai() {
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error('[JEJAK API] Tidak bisa terhubung ke database:', err.message);
    console.error('[JEJAK API] Periksa DATABASE_URL (PostgreSQL/Supabase) atau DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME (MySQL) di backend/.env');
    process.exitCode = 1;
    return;
  }

  const app = buatApp();
  const server = app.listen(config.port, function () {
    console.log('[JEJAK API] Server berjalan di http://localhost:' + config.port);
  });

  async function matikan(sinyal) {
    console.log('[JEJAK API] Menerima ' + sinyal + ', menutup server...');
    server.close(async function () {
      try { await pool.end(); } catch (e) { /* noop */ }
      process.exit(0);
    });
    setTimeout(function () { process.exit(1); }, 5000).unref();
  }

  process.on('SIGINT', function () { matikan('SIGINT'); });
  process.on('SIGTERM', function () { matikan('SIGTERM'); });
}

mulai();
