-- ============================================================================
-- JEJAK - skema database laporan dampak lingkungan (PostgreSQL / Supabase)
-- Semua data anak merujuk ke game_sessions lewat session_id (ON DELETE CASCADE).
-- Kunci unik dipakai untuk mencegah kiriman ganda dari klien.
-- Jalankan file ini di Supabase SQL Editor (atau `npm run migrate` dengan
-- DATABASE_URL terisi).
-- ============================================================================

CREATE TABLE IF NOT EXISTS game_sessions (
  id BIGSERIAL PRIMARY KEY,
  player_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ NULL DEFAULT NULL,
  CONSTRAINT uq_game_sessions_player UNIQUE (player_id)
);

CREATE TABLE IF NOT EXISTS debate_history (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  npc_id VARCHAR(64) NOT NULL,
  npc_name VARCHAR(120) NOT NULL,
  game_day SMALLINT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'warga' CHECK (kind IN ('warga', 'real', 'simulasi')),
  result TEXT NOT NULL CHECK (result IN ('win', 'fail')),
  correct_answers SMALLINT NOT NULL DEFAULT 0,
  total_answers SMALLINT NOT NULL DEFAULT 0,
  rounds SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_debate_event UNIQUE (session_id, event_id),
  CONSTRAINT fk_debate_session FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_debate_session_kind ON debate_history (session_id, kind);
CREATE INDEX IF NOT EXISTS idx_debate_npc_day ON debate_history (session_id, npc_id, game_day);

CREATE TABLE IF NOT EXISTS player_decisions (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  npc_id VARCHAR(64) NOT NULL,
  npc_name VARCHAR(120) NOT NULL,
  game_day SMALLINT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'warga' CHECK (kind IN ('warga', 'real', 'simulasi')),
  round_number SMALLINT NOT NULL,
  argument_type TEXT NOT NULL CHECK (argument_type IN ('evidence', 'consequence', 'empathy', 'listen')),
  argument_text TEXT NOT NULL,
  quality TEXT NOT NULL CHECK (quality IN ('strong', 'okay', 'weak')),
  trust_delta SMALLINT NOT NULL DEFAULT 0,
  care_delta SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_decision_event UNIQUE (session_id, event_id),
  CONSTRAINT fk_decision_session FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_decision_session_kind ON player_decisions (session_id, kind);
CREATE INDEX IF NOT EXISTS idx_decision_npc_day ON player_decisions (session_id, npc_id, game_day);

CREATE TABLE IF NOT EXISTS facility_history (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  facility_key VARCHAR(64) NOT NULL,
  facility_name VARCHAR(120) NOT NULL,
  facility_location VARCHAR(120) NOT NULL,
  construction_day SMALLINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_facility_event UNIQUE (session_id, event_id),
  CONSTRAINT uq_facility_once UNIQUE (session_id, facility_key),
  CONSTRAINT fk_facility_session FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_facility_session ON facility_history (session_id);

CREATE TABLE IF NOT EXISTS game_results (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  ending_code TEXT NOT NULL CHECK (ending_code IN ('baik', 'buruk')),
  ending_name VARCHAR(160) NOT NULL,
  ending_description TEXT NULL,
  final_score NUMERIC(5, 2) NULL,
  total_debates SMALLINT NOT NULL DEFAULT 0,
  persuaded_npcs SMALLINT NOT NULL DEFAULT 0,
  total_facilities SMALLINT NOT NULL DEFAULT 0,
  completed_days SMALLINT NOT NULL DEFAULT 0,
  finished_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_result_session UNIQUE (session_id),
  CONSTRAINT uq_result_event UNIQUE (session_id, event_id),
  CONSTRAINT fk_result_session FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
);
