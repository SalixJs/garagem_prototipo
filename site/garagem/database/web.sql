-- Extensão aditiva do schema Java/Garagem/database/schema.sql.
CREATE TABLE IF NOT EXISTS workshop_examples (
  slug VARCHAR(100) PRIMARY KEY,
  content JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS guide_content (
  fk_guide BIGINT UNSIGNED PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  content JSON NOT NULL,
  FOREIGN KEY (fk_guide) REFERENCES guides(id_guide) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS user_site_state (
  fk_user BIGINT UNSIGNED PRIMARY KEY,
  saved JSON NOT NULL,
  checks JSON NOT NULL,
  preferences JSON NOT NULL,
  FOREIGN KEY (fk_user) REFERENCES users(id_user) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS web_login_attempts (
  attempt_key CHAR(64) PRIMARY KEY,
  attempts INT UNSIGNED NOT NULL,
  window_start DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
