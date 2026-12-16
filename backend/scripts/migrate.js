'use strict';

// Menjalankan skema database sesuai dialek:
// - PostgreSQL/Supabase (DATABASE_URL terisi): src/schema.sql
// - MySQL/MariaDB (default lokal): src/schema.mysql.sql, database dibuat bila belum ada
// Pemakaian: npm run migrate (dari folder backend).

const fs = require('fs');
const path = require('path');
const config = require('../src/config');

async function migratePostgres() {
  const { Client } = require('pg');
  const conn = new Client({
    connectionString: config.db.url,
    ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: config.db.connectTimeout
  });
  await conn.connect();
  try {
    const schema = fs.readFileSync(path.join(__dirname, '..', 'src', 'schema.sql'), 'utf8');
    // Jalankan per pernyataan supaya aman di semua driver/proxy pooler.
    const pernyataan = schema
      .split(';')
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; });
    for (const sql of pernyataan) {
      await conn.query(sql);
    }
    console.log('[migrate] Skema PostgreSQL/Supabase siap.');
  } finally {
    await conn.end();
  }
}

async function migrateMysql() {
  const mysql = require('mysql2/promise');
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
    const schema = fs.readFileSync(path.join(__dirname, '..', 'src', 'schema.mysql.sql'), 'utf8');
    await conn.query(schema);
    console.log('[migrate] Database MySQL `' + dbName + '` siap.');
  } finally {
    await conn.end();
  }
}

async function migrate() {
  if (config.db.dialect === 'postgres') return migratePostgres();
  return migrateMysql();
}

migrate().catch(function (err) {
  console.error('[migrate] Gagal:', err.message);
  process.exit(1);
});
