-- ============================================================================
-- JEJAK - skema database laporan dampak lingkungan (MySQL 8 / MariaDB 10.6+)
-- Semua data anak merujuk ke game_sessions lewat session_id (ON DELETE CASCADE).
-- Kunci unik dipakai untuk mencegah kiriman ganda dari klien.
-- ============================================================================

CREATE TABLE IF NOT EXISTS game_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  player_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  finished_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_game_sessions_player (player_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS debate_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id BIGINT UNSIGNED NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  npc_id VARCHAR(64) NOT NULL,
  npc_name VARCHAR(120) NOT NULL,
  game_day TINYINT UNSIGNED NOT NULL,
  kind ENUM('warga','real','simulasi') NOT NULL DEFAULT 'warga',
  result ENUM('win','fail') NOT NULL,
  correct_answers SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  total_answers SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  rounds SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_debate_event (session_id, event_id),
  KEY idx_debate_session_kind (session_id, kind),
  KEY idx_debate_npc_day (session_id, npc_id, game_day),
  CONSTRAINT fk_debate_session
    FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS player_decisions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id BIGINT UNSIGNED NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  npc_id VARCHAR(64) NOT NULL,
  npc_name VARCHAR(120) NOT NULL,
  game_day TINYINT UNSIGNED NOT NULL,
  kind ENUM('warga','real','simulasi') NOT NULL DEFAULT 'warga',
  round_number TINYINT UNSIGNED NOT NULL,
  argument_type ENUM('evidence','consequence','empathy','listen') NOT NULL,
  argument_text TEXT NOT NULL,
  quality ENUM('strong','okay','weak') NOT NULL,
  trust_delta SMALLINT NOT NULL DEFAULT 0,
  care_delta SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_decision_event (session_id, event_id),
  KEY idx_decision_session_kind (session_id, kind),
  KEY idx_decision_npc_day (session_id, npc_id, game_day),
  CONSTRAINT fk_decision_session
    FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS facility_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id BIGINT UNSIGNED NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  facility_key VARCHAR(64) NOT NULL,
  facility_name VARCHAR(120) NOT NULL,
  facility_location VARCHAR(120) NOT NULL,
  construction_day TINYINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_facility_event (session_id, event_id),
  UNIQUE KEY uq_facility_once (session_id, facility_key),
  KEY idx_facility_session (session_id),
  CONSTRAINT fk_facility_session
    FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS game_results (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id BIGINT UNSIGNED NOT NULL,
  event_id VARCHAR(80) NOT NULL,
  ending_code ENUM('baik','buruk') NOT NULL,
  ending_name VARCHAR(160) NOT NULL,
  ending_description TEXT NULL,
  final_score DECIMAL(5,2) NULL,
  total_debates SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  persuaded_npcs SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  total_facilities SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  completed_days TINYINT UNSIGNED NOT NULL DEFAULT 0,
  finished_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_result_session (session_id),
  UNIQUE KEY uq_result_event (session_id, event_id),
  CONSTRAINT fk_result_session
    FOREIGN KEY (session_id) REFERENCES game_sessions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
