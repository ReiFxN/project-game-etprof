'use strict';

const mysql = require('mysql2/promise');
const config = require('./config');

const pool = mysql.createPool(config.db);

async function withTransaction(kerja) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const hasil = await kerja(conn);
    await conn.commit();
    return hasil;
  } catch (err) {
    try { await conn.rollback(); } catch (e) { /* noop */ }
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, withTransaction };
