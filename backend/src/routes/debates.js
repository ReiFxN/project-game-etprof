'use strict';

const express = require('express');
const { pool, adalahDuplikat } = require('../db');
const { asyncHandler, HttpError } = require('../utils/http');
const V = require('../utils/validasi');
const { pastikanSesi } = require('../services/sesi');

const router = express.Router();

// POST /api/debates
// Mencatat hasil akhir satu debat. Debat warga untuk NPC + hari yang sama
// hanya disimpan sekali meskipun klien mengirim ulang dengan eventId berbeda.
router.post('/', asyncHandler(async function (req, res) {
  const body = V.wajibObjek(req.body);
  const playerId = V.playerId(body);
  const eventId = V.eventId(body);
  const npcId = V.kunci(body, 'npcId');
  const npcName = V.teks(body, 'npcName', { min: 1, max: 120 });
  const gameDay = V.hariGame(body, 'gameDay');
  const kind = V.pilihan(body, 'kind', ['warga', 'real', 'simulasi'], { wajib: false, bawaan: 'warga' });
  const result = V.pilihan(body, 'result', ['win', 'fail']);
  const correctAnswers = V.bilangan(body, 'correctAnswers', { min: 0, max: 50, wajib: false, bawaan: 0 });
  const totalAnswers = V.bilangan(body, 'totalAnswers', { min: 0, max: 50, wajib: false, bawaan: 0 });
  const rounds = V.bilangan(body, 'rounds', { min: 0, max: 50, wajib: false, bawaan: 0 });

  if (correctAnswers > totalAnswers) {
    throw new HttpError(400, 'VALIDATION_ERROR', "Field 'correctAnswers' tidak boleh melebihi 'totalAnswers'.", {
      correctAnswers: 'tidak boleh melebihi totalAnswers'
    });
  }

  const sessionId = await pastikanSesi(pool, playerId);

  const [sudahEvent] = await pool.query(
    'SELECT id FROM debate_history WHERE session_id = ? AND event_id = ? LIMIT 1',
    [sessionId, eventId]
  );
  if (sudahEvent.length) {
    return res.status(200).json({ ok: true, id: Number(sudahEvent[0].id), duplicate: true });
  }

  if (kind === 'warga') {
    const [sudahWarga] = await pool.query(
      "SELECT id FROM debate_history WHERE session_id = ? AND npc_id = ? AND game_day = ? AND kind = 'warga' LIMIT 1",
      [sessionId, npcId, gameDay]
    );
    if (sudahWarga.length) {
      return res.status(200).json({ ok: true, id: Number(sudahWarga[0].id), duplicate: true });
    }
  }

  try {
    const [hasil] = await pool.query(
      'INSERT INTO debate_history ' +
      '(session_id, event_id, npc_id, npc_name, game_day, kind, result, correct_answers, total_answers, rounds) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [sessionId, eventId, npcId, npcName, gameDay, kind, result, correctAnswers, totalAnswers, rounds]
    );
    return res.status(201).json({ ok: true, id: Number(hasil.insertId), duplicate: false });
  } catch (err) {
    if (adalahDuplikat(err)) {
      const [ada] = await pool.query(
        'SELECT id FROM debate_history WHERE session_id = ? AND (event_id = ? OR (npc_id = ? AND game_day = ? AND kind = ?)) LIMIT 1',
        [sessionId, eventId, npcId, gameDay, kind]
      );
      if (ada.length) return res.status(200).json({ ok: true, id: Number(ada[0].id), duplicate: true });
    }
    throw err;
  }
}));

module.exports = router;
