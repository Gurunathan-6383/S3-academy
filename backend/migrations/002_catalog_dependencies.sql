-- Catalogue relationship migration (idempotent, non-destructive)
-- Preferred command: node backend/migrations/002_catalog_dependencies.js
-- Adds missing columns/categories only. Does NOT seed/restore catalogue rows and does NOT force is_active.

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO categories (id, `key`, name, display_order) VALUES
  (1, 'engineering', 'Engineering', 1),
  (2, 'arts-science', 'Arts & Science', 2);

ALTER TABLE departments ADD COLUMN category_id INT NULL;
ALTER TABLE departments ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;
ALTER TABLE courses ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;

-- Safe relationship backfill only where category_id is missing (does not override admin-managed values).
UPDATE departments d
JOIN categories c ON c.`key` = d.category
SET d.category_id = c.id
WHERE d.category_id IS NULL OR d.category_id = 0;
