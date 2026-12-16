'use strict';

const express = require('express');
const cors = require('cors');
const config = require('./config');
const decisionsRouter = require('./routes/decisions');
const debatesRouter = require('./routes/debates');
const facilitiesRouter = require('./routes/facilities');
const gameRouter = require('./routes/game');
const reportRouter = require('./routes/report');

function buatApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(cors({
    origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map(function (s) { return s.trim(); }),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type']
  }));

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', function (req, res) {
    res.json({ ok: true, service: 'jejak-dampak-backend', time: new Date().toISOString() });
  });

  app.use('/api/decisions', decisionsRouter);
  app.use('/api/debates', debatesRouter);
  app.use('/api/facilities', facilitiesRouter);
  app.use('/api/game', gameRouter);
  app.use('/api/report', reportRouter);

  app.use('/api', function (req, res) {
    res.status(404).json({
      ok: false,
      error: { code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan.' }
    });
  });

  // Penanganan error terpusat: error validasi/HTTP jadi JSON rapi, error lain
  // tidak membocorkan detail internal ke klien.
  app.use(function (err, req, res, next) { // eslint-disable-line no-unused-vars
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({
        ok: false,
        error: { code: 'INVALID_JSON', message: 'Body JSON tidak valid.' }
      });
    }
    if (err && err.type === 'entity.too.large') {
      return res.status(413).json({
        ok: false,
        error: { code: 'PAYLOAD_TOO_LARGE', message: 'Body permintaan terlalu besar.' }
      });
    }
    if (err && err.status && err.code) {
      const data = {
        ok: false,
        error: { code: err.code, message: err.message }
      };
      if (err.details) data.error.details = err.details;
      return res.status(err.status).json(data);
    }
    console.error('[JEJAK API] Error tak terduga:', err && err.stack ? err.stack : err);
    res.status(500).json({
      ok: false,
      error: { code: 'INTERNAL_ERROR', message: 'Terjadi kesalahan pada server.' }
    });
  });

  return app;
}

module.exports = { buatApp };
