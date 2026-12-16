'use strict';

const express = require('express');
const { pool, adalahDuplikat } = require('../db');
const { asyncHandler } = require('../utils/http');
const V = require('../utils/validasi');
const { pastikanSesi } = require('../services/sesi');

const router = express.Router();

// POST /api/facilities
// Mencatat fasilitas yang selesai dibangun di Papan Kota. Satu fasilitas
// (facilityKey) hanya boleh tercatat sekali per sesi permainan.
router.post('/', asyncHandler(async function (req, res) {
  const body = V.wajibObjek(req.body);
  const playerId = V.playerId(body);
  const eventId = V.eventId(body);
  const facilityKey = V.kunci(body, 'facilityKey');
  const facilityName = V.teks(body, 'facilityName', { min: 1, max: 120 });
  const facilityLocation = V.teks(body, 'facilityLocation', { min: 1, max: 120 });
  const constructionDay = V.hariGame(body, 'constructionDay');

  const sessionId = await pastikanSesi(pool, playerId);

  const [sudahEvent] = await pool.query(
    'SELECT id FROM facility_history WHERE session_id = ? AND event_id = ? LIMIT 1',
    [sessionId, eventId]
  );
  if (sudahEvent.length) {
    return res.status(200).json({ ok: true, id: Number(sudahEvent[0].id), duplicate: true });
  }

  const [sudahFasilitas] = await pool.query(
    'SELECT id FROM facility_history WHERE session_id = ? AND facility_key = ? LIMIT 1',
    [sessionId, facilityKey]
  );
  if (sudahFasilitas.length) {
    return res.status(200).json({ ok: true, id: Number(sudahFasilitas[0].id), duplicate: true });
  }

  try {
    const [hasil] = await pool.query(
      'INSERT INTO facility_history ' +
      '(session_id, event_id, facility_key, facility_name, facility_location, construction_day) ' +
      'VALUES (?, ?, ?, ?, ?, ?)',
      [sessionId, eventId, facilityKey, facilityName, facilityLocation, constructionDay]
    );
    return res.status(201).json({ ok: true, id: Number(hasil.insertId), duplicate: false });
  } catch (err) {
    if (adalahDuplikat(err)) {
      const [ada] = await pool.query(
        'SELECT id FROM facility_history WHERE session_id = ? AND (event_id = ? OR facility_key = ?) LIMIT 1',
        [sessionId, eventId, facilityKey]
      );
      if (ada.length) return res.status(200).json({ ok: true, id: Number(ada[0].id), duplicate: true });
    }
    throw err;
  }
}));

module.exports = router;
