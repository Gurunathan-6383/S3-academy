-- Catalogue relationship migration (idempotent, non-destructive)
-- Preferred command: node backend/migrations/002_catalog_dependencies.js
-- The Node script applies the same changes portably and seeds only missing rows.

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

UPDATE departments d
JOIN categories c ON c.`key` = d.category
SET d.category_id = c.id
WHERE d.category_id IS NULL OR d.category_id = 0;

UPDATE departments SET is_active = 1 WHERE is_active IS NULL;
UPDATE courses SET is_active = 1 WHERE is_active IS NULL;
