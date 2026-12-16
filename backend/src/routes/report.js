'use strict';

const express = require('express');
const { asyncHandler } = require('../utils/http');
const V = require('../utils/validasi');
const { susunLaporan } = require('../services/laporan');

const router = express.Router();

// GET /api/report/:playerId
// Semua angka laporan dihitung dari baris database milik sesi tersebut.
router.get('/:playerId', asyncHandler(async function (req, res) {
  const playerId = V.teks({ playerId: req.params.playerId }, 'playerId', {
    min: 6,
    max: 64,
    pola: V.POLA_ID
  });
  const laporan = await susunLaporan(playerId);
  res.status(200).json(laporan);
}));

module.exports = router;
