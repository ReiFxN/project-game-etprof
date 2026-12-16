'use strict';

// Menjalankan schema.sql. Database dibuat kalau belum ada.
// Pemakaian: npm run migrate (dari folder backend).

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../src/config');

async function migrate() {
  const dbName = config.db.database;
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
    throw new Error('Nama database hanya boleh huruf, angka, dan underscore: ' + dbName);
  }

  const conn = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    connectTimeout: config.db.connectTimeout,
    multipleStatements: true,
    charset: 'utf8mb4'
  });

  try {
    await conn.query(
      'CREATE DATABASE IF NOT EXISTS `' + dbName + '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    await conn.query('USE `' + dbName + '`');
    const schema = fs.readFileSync(path.join(__dirname, '..', 'src', 'schema.sql'), 'utf8');
    await conn.query(schema);
    console.log('[migrate] Database `' + dbName + '` siap.');
  } finally {
    await conn.end();
  }
}

migrate().catch(function (err) {
  console.error('[migrate] Gagal:', err.message);
  process.exit(1);
});
