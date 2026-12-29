-- ============================================================================
-- SKEMA DATABASE MySQL (XAMPP / phpMyAdmin) — Portofolio AJI SANJAYA S.kom
-- Termasuk: Komentar, Like Proyek, Total Pengunjung, Like Website,
-- dan Pengunjung Online (Heartbeat Presence).
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `aji_portfolio`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `aji_portfolio`;

CREATE TABLE IF NOT EXISTS `portfolio_comments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(40) NOT NULL,
  `role` VARCHAR(24) NOT NULL DEFAULT 'Visitor',
  `emoji` VARCHAR(16) NOT NULL DEFAULT 'V',
  `rating` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `message` VARCHAR(320) NOT NULL,
  `likes` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_created_at` (`created_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `project_likes` (
  `project_id` VARCHAR(40) NOT NULL,
  `likes` INT UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `portfolio_stats` (
  `stat_key` VARCHAR(40) NOT NULL,
  `stat_value` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`stat_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `portfolio_presence` (
  `session_id` VARCHAR(64) NOT NULL,
  `display_name` VARCHAR(40) NOT NULL DEFAULT 'Pengunjung',
  `last_seen` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`session_id`),
  INDEX `idx_last_seen` (`last_seen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `portfolio_stats` (`stat_key`, `stat_value`) VALUES
  ('total_visits', 0),
  ('site_likes', 0),
  ('total_cat_pets', 0);

INSERT IGNORE INTO `project_likes` (`project_id`, `likes`) VALUES
  ('cahaya', 0),
  ('smastic', 0);

INSERT INTO `portfolio_comments` (`name`, `role`, `emoji`, `rating`, `message`, `likes`)
SELECT 'Guru TIK / KKA', 'Motivator', 'G', 5,
       'Keren banget hasil rasa penasarannya! Terus belajar, bereksperimen, dan jangan pernah takut mencoba hal baru.', 7
WHERE NOT EXISTS (SELECT 1 FROM `portfolio_comments` LIMIT 1);
