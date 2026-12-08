-- ARCANUM database (MySQL 8 / MariaDB 10.6+, utf8mb4). PLAN §10. Import in hPanel → phpMyAdmin.
SET NAMES utf8mb4;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL DEFAULT '',
  locale CHAR(2) NOT NULL DEFAULT 'es',
  email_verified_at DATETIME NULL,
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- verification and password-reset tokens (only the SHA-256 of the token is stored)
CREATE TABLE email_tokens (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  kind VARCHAR(10) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE birth_profiles (
  user_id INT UNSIGNED PRIMARY KEY,
  birth_date DATE NOT NULL,
  birth_time TIME NULL,
  time_known TINYINT(1) NOT NULL DEFAULT 0,
  birth_datetime_utc DATETIME NOT NULL,
  lat DECIMAL(9,6) NOT NULL,
  lon DECIMAL(9,6) NOT NULL,
  place_name VARCHAR(190) NOT NULL,
  tz VARCHAR(64) NOT NULL,
  chart_json MEDIUMTEXT NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE daily_horoscopes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sign VARCHAR(12) NOT NULL,
  date DATE NOT NULL,
  lang CHAR(2) NOT NULL,
  short VARCHAR(255) NOT NULL,
  text TEXT NOT NULL,
  moon_sign TINYINT NOT NULL,
  source VARCHAR(40) NOT NULL,
  UNIQUE KEY uniq_day (sign, date, lang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- user_id NULL = anonymous reading, tracked by the anon cookie for the free limits
CREATE TABLE readings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  anon_id CHAR(32) NULL,
  spread_type VARCHAR(10) NOT NULL,
  question VARCHAR(255) NULL,
  cards_json TEXT NOT NULL,
  reading_json MEDIUMTEXT NOT NULL,
  note TEXT NULL,
  created_at DATETIME NOT NULL,
  KEY idx_user (user_id, created_at),
  KEY idx_anon (anon_id, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- credits for spreads beyond the free limits (PLAN §7.1, §9)
CREATE TABLE entitlements (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  kind VARCHAR(20) NOT NULL,
  credits INT NOT NULL DEFAULT 0,
  expires_at DATETIME NULL,
  KEY idx_user_kind (user_id, kind),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE login_attempts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ip VARCHAR(45) NOT NULL,
  email VARCHAR(190) NOT NULL,
  created_at DATETIME NOT NULL,
  KEY idx_ip (ip, created_at),
  KEY idx_email (email, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
