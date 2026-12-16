'use strict';

// Satu baris game_sessions per playerId anonim. UPSERT mengembalikan id yang
// sudah ada maupun yang baru.
// - MySQL/MariaDB: ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)
// - PostgreSQL/Supabase: ON CONFLICT (player_id) DO UPDATE ... RETURNING id
async function pastikanSesi(db, playerId) {
  const sql = db.dialect === 'postgres'
    ? 'INSERT INTO game_sessions (player_id, last_seen_at) VALUES (?, NOW()) ' +
      'ON CONFLICT (player_id) DO UPDATE SET last_seen_at = EXCLUDED.last_seen_at RETURNING id'
    : 'INSERT INTO game_sessions (player_id, last_seen_at) VALUES (?, NOW()) ' +
      'ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), last_seen_at = NOW()';
  const [hasil] = await db.query(sql, [playerId]);
  return Number(hasil.insertId);
}

async function cariSesi(db, playerId) {
  const [baris] = await db.query(
    'SELECT id, player_id, created_at, last_seen_at, finished_at FROM game_sessions WHERE player_id = ? LIMIT 1',
    [playerId]
  );
  return baris.length ? baris[0] : null;
}

module.exports = { pastikanSesi, cariSesi };
