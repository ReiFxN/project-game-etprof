'use strict';

const express = require('express');
const { pool, adalahDuplikat } = require('../db');
const { asyncHandler, HttpError } = require('../utils/http');
const V = require('../utils/validasi');
const { pastikanSesi } = require('../services/sesi');
const { klasifikasi: klasifikasiArgumen, valid: jenisArgumenValid } = require('../../../fitur/gameplay-debat/argumen');

const router = express.Router();

// POST /api/decisions
// Mencatat satu pilihan argumen pemain. Idempoten lewat (session_id, event_id).
router.post('/', asyncHandler(async function (req, res) {
  const body = V.wajibObjek(req.body);
  const playerId = V.playerId(body);
  const eventId = V.eventId(body);
  const npcId = V.kunci(body, 'npcId');
  const npcName = V.teks(body, 'npcName', { min: 1, max: 120 });
  const gameDay = V.hariGame(body, 'gameDay');
  const kind = V.pilihan(body, 'kind', ['warga', 'real', 'simulasi'], { wajib: false, bawaan: 'warga' });
  const roundNumber = V.bilangan(body, 'roundNumber', { min: 1, max: 20 });
  const argumentText = V.teks(body, 'argumentText', { min: 1, max: 2000 });
  const quality = V.pilihan(body, 'quality', ['strong', 'okay', 'weak']);
  const trustDelta = V.bilangan(body, 'trustDelta', { min: -100, max: 100, wajib: false, bawaan: 0 });
  const careDelta = V.bilangan(body, 'careDelta', { min: -100, max: 100, wajib: false, bawaan: 0 });

  let argumentType = V.argumenType(body, 'argumentType', false);
  if (!argumentType || !jenisArgumenValid(argumentType)) {
    // Fallback: klasifikasikan dari teks argumen yang dipilih.
    argumentType = klasifikasiArgumen(argumentText);
  }

  const sessionId = await pastikanSesi(pool, playerId);

  const [sudah] = await pool.query(
    'SELECT id FROM player_decisions WHERE session_id = ? AND event_id = ? LIMIT 1',
    [sessionId, eventId]
  );
  if (sudah.length) {
    return res.status(200).json({ ok: true, id: Number(sudah[0].id), duplicate: true });
  }

  try {
    const [hasil] = await pool.query(
      'INSERT INTO player_decisions ' +
      '(session_id, event_id, npc_id, npc_name, game_day, kind, round_number, argument_type, argument_text, quality, trust_delta, care_delta) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [sessionId, eventId, npcId, npcName, gameDay, kind, roundNumber, argumentType, argumentText, quality, trustDelta, careDelta]
    );
    return res.status(201).json({
      ok: true,
      id: Number(hasil.insertId),
      duplicate: false,
      argumentType: argumentType
    });
  } catch (err) {
    if (adalahDuplikat(err)) {
      const [ada] = await pool.query(
        'SELECT id FROM player_decisions WHERE session_id = ? AND event_id = ? LIMIT 1',
        [sessionId, eventId]
      );
      if (ada.length) return res.status(200).json({ ok: true, id: Number(ada[0].id), duplicate: true });
    }
    throw err;
  }
}));

module.exports = router;
