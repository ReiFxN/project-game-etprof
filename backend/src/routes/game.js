'use strict';

const express = require('express');
const { pool, withTransaction, adalahDuplikat } = require('../db');
const { asyncHandler, HttpError } = require('../utils/http');
const V = require('../utils/validasi');
const { pastikanSesi } = require('../services/sesi');

const router = express.Router();

function ringkasHasil(baris) {
  return {
    totalDebates: Number(baris.total_debates) || 0,
    persuadedNpcs: Number(baris.persuaded_npcs) || 0,
    totalFacilitiesBuilt: Number(baris.total_facilities) || 0,
    completedDays: Number(baris.completed_days) || 0
  };
}

// POST /api/game/finish
// Menyimpan hasil akhir permainan. Angka total debat, NPC yang diyakinkan,
// dan fasilitas dihitung ulang dari tabel riwayat (bukan dari klaim klien).
// Idempoten: satu sesi hanya punya satu baris game_results.
router.post('/finish', asyncHandler(async function (req, res) {
  const body = V.wajibObjek(req.body);
  const playerId = V.playerId(body);
  const eventId = V.eventId(body);
  const endingCode = V.pilihan(body, 'endingCode', ['baik', 'buruk']);
  const endingName = V.teks(body, 'endingName', { min: 1, max: 160 });
  const endingDescription = V.teks(body, 'endingDescription', {
    min: 0,
    max: 2000,
    wajib: false,
    bawaan: ''
  });
  const completedDays = V.bilangan(body, 'completedDays', { min: 1, max: 3, wajib: false, bawaan: 3 });
  const finalScoreRaw = body.finalScore;
  let finalScore = null;
  if (finalScoreRaw !== undefined && finalScoreRaw !== null) {
    finalScore = V.bilangan(body, 'finalScore', { min: 0, max: 100, bulat: false });
  }

  const sessionId = await pastikanSesi(pool, playerId);

  const [sudah] = await pool.query(
    'SELECT id, ending_code, ending_name, ending_description, final_score, total_debates, ' +
    'persuaded_npcs, total_facilities, completed_days, finished_at ' +
    'FROM game_results WHERE session_id = ? LIMIT 1',
    [sessionId]
  );
  if (sudah.length) {
    const row = sudah[0];
    return res.status(200).json({
      ok: true,
      id: Number(row.id),
      duplicate: true,
      ending: {
        code: row.ending_code,
        name: row.ending_name,
        description: row.ending_description || '',
        finalScore: row.final_score === null ? null : Number(row.final_score)
      },
      stats: ringkasHasil(row)
    });
  }

  try {
    const hasil = await withTransaction(async function (conn) {
      // Kunci baris sesi supaya dua permintaan finish bersamaan tidak
      // menyisipkan dua baris game_results.
      await conn.query('SELECT id FROM game_sessions WHERE id = ? FOR UPDATE', [sessionId]);

      const [debat] = await conn.query(
        "SELECT COUNT(*) AS total_debates, " +
        "COUNT(DISTINCT CASE WHEN result = 'win' THEN npc_id END) AS persuaded_npcs " +
        "FROM debate_history WHERE session_id = ? AND kind = 'warga'",
        [sessionId]
      );
      const [fasilitas] = await conn.query(
        'SELECT COUNT(*) AS total_facilities FROM facility_history WHERE session_id = ?',
        [sessionId]
      );

      const totalDebates = Number(debat[0].total_debates) || 0;
      const persuadedNpcs = Number(debat[0].persuaded_npcs) || 0;
      const totalFacilities = Number(fasilitas[0].total_facilities) || 0;

      const [insert] = await conn.query(
        'INSERT INTO game_results ' +
        '(session_id, event_id, ending_code, ending_name, ending_description, final_score, ' +
        'total_debates, persuaded_npcs, total_facilities, completed_days) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [sessionId, eventId, endingCode, endingName, endingDescription || null, finalScore,
          totalDebates, persuadedNpcs, totalFacilities, completedDays]
      );

      await conn.query('UPDATE game_sessions SET finished_at = NOW(), last_seen_at = NOW() WHERE id = ?', [sessionId]);

      return {
        id: Number(insert.insertId),
        stats: {
          totalDebates: totalDebates,
          persuadedNpcs: persuadedNpcs,
          totalFacilitiesBuilt: totalFacilities,
          completedDays: completedDays
        }
      };
    });

    return res.status(201).json({
      ok: true,
      id: hasil.id,
      duplicate: false,
      ending: {
        code: endingCode,
        name: endingName,
        description: endingDescription || '',
        finalScore: finalScore
      },
      stats: hasil.stats
    });
  } catch (err) {
    if (adalahDuplikat(err)) {
      const [ada] = await pool.query(
        'SELECT id, ending_code, ending_name, ending_description, final_score, total_debates, ' +
        'persuaded_npcs, total_facilities, completed_days FROM game_results WHERE session_id = ? LIMIT 1',
        [sessionId]
      );
      if (ada.length) {
        const row = ada[0];
        return res.status(200).json({
          ok: true,
          id: Number(row.id),
          duplicate: true,
          ending: {
            code: row.ending_code,
            name: row.ending_name,
            description: row.ending_description || '',
            finalScore: row.final_score === null ? null : Number(row.final_score)
          },
          stats: ringkasHasil(row)
        });
      }
    }
    throw err;
  }
}));

module.exports = router;
