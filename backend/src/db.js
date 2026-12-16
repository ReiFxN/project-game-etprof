'use strict';

const config = require('./config');

// Lapisan database dengan dua dialek:
// - postgres (Supabase / Postgres lain) memakai driver `pg`
// - mysql (MariaDB/MySQL lokal) memakai driver `mysql2`
// Kode route/service memakai bentuk hasil gaya mysql2: `const [rows] = await
// db.query(...)`; untuk SELECT `rows` adalah array baris, untuk INSERT `rows`
// adalah objek dengan `insertId` dan `affectedRows`.

const dialek = config.db.dialect;

// Ubah placeholder `?` menjadi `$1, $2, ...` untuk Postgres tanpa mengubah
// tanda tanya yang berada di dalam literal string.
function kePlaceholderPostgres(sql) {
  let hasil = '';
  let nomor = 0;
  let dalamString = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (dalamString) {
      hasil += ch;
      if (ch === "'") {
        if (sql[i + 1] === "'") {
          hasil += sql[i + 1];
          i++;
        } else {
          dalamString = false;
        }
      }
      continue;
    }
    if (ch === "'") {
      dalamString = true;
      hasil += ch;
    } else if (ch === '?') {
      nomor++;
      hasil += '$' + nomor;
    } else {
      hasil += ch;
    }
  }
  return hasil;
}

function siapkanSqlPostgres(sql) {
  let s = kePlaceholderPostgres(sql);
  const insert = /^\s*INSERT\s+INTO\b/i.test(s);
  // Semua tabel di skema JEJAK punya kolom id; tambahkan RETURNING id supaya
  // pemanggil tetap mendapat `insertId` seperti mysql2.
  if (insert && !/\bRETURNING\b/i.test(s)) {
    s = s.replace(/;\s*$/, '') + ' RETURNING id';
  }
  return { sql: s, insert };
}

async function jalankanPostgres(raw, sql, params) {
  const s = siapkanSqlPostgres(sql);
  const res = await raw.query(s.sql, params || []);
  if (s.insert) {
    return [{
      insertId: res.rows && res.rows[0] ? res.rows[0].id : undefined,
      affectedRows: res.rowCount,
      rowCount: res.rowCount
    }];
  }
  return [res.rows || []];
}

async function jalankanMysql(raw, sql, params) {
  const [rows, fields] = await raw.query(sql, params || []);
  return [rows, fields];
}

let pool;

if (dialek === 'postgres') {
  const { Pool } = require('pg');
  const mentah = new Pool({
    connectionString: config.db.url,
    ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
    max: config.db.max,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: config.db.connectTimeout,
    allowExitOnIdle: true
  });
  // Cegah error koneksi idle (mis. diputus pooler Supabase) menjatuhkan proses.
  mentah.on('error', function (err) {
    console.error('[JEJAK API] Error koneksi Postgres idle:', err.message);
  });
  pool = {
    dialect: dialek,
    query: function (sql, params) { return jalankanPostgres(mentah, sql, params); },
    getConnection: async function () {
      const c = await mentah.connect();
      return {
        dialect: dialek,
        query: function (sql, params) { return jalankanPostgres(c, sql, params); },
        release: function () { c.release(); }
      };
    },
    end: function () { return mentah.end(); }
  };
} else {
  const mysql = require('mysql2/promise');
  // `dialect` hanya penanda internal, bukan opsi mysql2.
  const { dialect: _dialect, ...opsiMysql } = config.db;
  const mentah = mysql.createPool(opsiMysql);
  pool = {
    dialect: dialek,
    query: function (sql, params) { return jalankanMysql(mentah, sql, params); },
    getConnection: async function () {
      const c = await mentah.getConnection();
      return {
        dialect: dialek,
        query: function (sql, params) { return jalankanMysql(c, sql, params); },
        release: function () { c.release(); }
      };
    },
    end: function () { return mentah.end(); }
  };
}

async function withTransaction(kerja) {
  const conn = await pool.getConnection();
  try {
    await conn.query('BEGIN');
    const hasil = await kerja(conn);
    await conn.query('COMMIT');
    return hasil;
  } catch (err) {
    try { await conn.query('ROLLBACK'); } catch (e) { /* noop */ }
    throw err;
  } finally {
    conn.release();
  }
}

// Kode error pelanggaran UNIQUE: MySQL/MariaDB `ER_DUP_ENTRY` (1062) dan
// PostgreSQL `23505`.
function adalahDuplikat(err) {
  if (!err) return false;
  const kode = err.code;
  const nomor = err.errno;
  return kode === 'ER_DUP_ENTRY' || kode === '23505' || nomor === 1062;
}

module.exports = { pool, withTransaction, dialect: dialek, adalahDuplikat };
