-- S3 Academy Database Schema
-- MySQL / TiDB compatible

CREATE DATABASE IF NOT EXISTS s3_academy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE s3_academy;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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

CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category ENUM('engineering','arts-science') NOT NULL,
  category_id INT,
  description TEXT,
  display_order INT DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  department_id INT,
  category ENUM('engineering','arts-science') NOT NULL,
  short_description VARCHAR(500),
  description TEXT,
  what_you_learn TEXT,
  syllabus TEXT,
  topics TEXT,
  duration VARCHAR(100),
  mode VARCHAR(100) DEFAULT 'Offline / Online',
  image VARCHAR(500),
  featured TINYINT(1) DEFAULT 0,
  availability VARCHAR(50) NOT NULL DEFAULT 'Available',
  online_available TINYINT(1) NOT NULL DEFAULT 1,
  offline_available TINYINT(1) NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS programs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  image VARCHAR(500),
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  email VARCHAR(150) NOT NULL,
  college VARCHAR(200),
  degree VARCHAR(100),
  department VARCHAR(150),
  interested_course VARCHAR(200),
  message TEXT,
  status ENUM('new','contacted','closed') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- New student enquiry & registration table
CREATE TABLE IF NOT EXISTS student_enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  enquiry_reference VARCHAR(40) NOT NULL UNIQUE,
  student_name VARCHAR(150) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  email VARCHAR(150) NOT NULL,
  college_name VARCHAR(200) NOT NULL,
  degree VARCHAR(100) NOT NULL,
  department VARCHAR(150) NOT NULL,
  year_of_study VARCHAR(50) NOT NULL,
  category_id INT NULL,
  category_name VARCHAR(100) NULL,
  department_id INT NULL,
  department_name VARCHAR(150) NULL,
  course_id INT NULL,
  course_name VARCHAR(200) NOT NULL,
  training_mode ENUM('Online','Offline') NOT NULL,
  preferred_duration_type ENUM('weeks','months') NULL,
  preferred_duration_value INT NULL,
  preferred_start_date DATE NULL,
  message TEXT,
  enquiry_status ENUM('New','Contacted','Interested','Joined','Closed') NOT NULL DEFAULT 'New',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_enquiry_status (enquiry_status),
  INDEX idx_enquiry_created (created_at),
  INDEX idx_enquiry_course (course_name),
  INDEX idx_enquiry_dept (department),
  INDEX idx_enquiry_mode (training_mode)
);

CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  course VARCHAR(150),
  message TEXT NOT NULL,
  rating INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  `key` VARCHAR(100) PRIMARY KEY,
  `value` TEXT
);

-- Default settings (contact details are intentionally left blank for admin to configure)
INSERT IGNORE INTO settings (`key`, `value`) VALUES
('address', 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.'),
('working_hours', 'Monday - Saturday: 9:00 AM - 7:00 PM'),
('phone', ''),
('email', ''),
('whatsapp', ''),
('hero_title', 'Build Your Skills. Shape Your Future.'),
('hero_subtitle', 'Practical training and skill development programs for Engineering and Arts & Science students.');

-- NOTE:
-- The Node.js server (backend/server.js) automatically creates tables and seeds
-- default departments, courses, programs, testimonials, and the admin user on first run.
-- Configure admin credentials in backend/.env (ADMIN_USERNAME / ADMIN_PASSWORD).
