-- Migration: Student enquiry & course registration enhancements
-- Run this on an existing S3 Academy database.

USE s3_academy;

-- Course enhancements
ALTER TABLE courses ADD COLUMN syllabus TEXT NULL;
ALTER TABLE courses ADD COLUMN topics TEXT NULL;
ALTER TABLE courses ADD COLUMN availability VARCHAR(50) NOT NULL DEFAULT 'Available';
ALTER TABLE courses ADD COLUMN online_available TINYINT(1) NOT NULL DEFAULT 1;
ALTER TABLE courses ADD COLUMN offline_available TINYINT(1) NOT NULL DEFAULT 1;

-- Student enquiries table (real enquiry/registration records)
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

-- For existing databases that already created student_enquiries before this update:
ALTER TABLE student_enquiries ADD COLUMN category_id INT NULL;
ALTER TABLE student_enquiries ADD COLUMN category_name VARCHAR(100) NULL;
ALTER TABLE student_enquiries ADD COLUMN department_id INT NULL;
ALTER TABLE student_enquiries ADD COLUMN department_name VARCHAR(150) NULL;
ALTER TABLE student_enquiries ADD COLUMN preferred_duration_type ENUM('weeks','months') NULL;
ALTER TABLE student_enquiries ADD COLUMN preferred_duration_value INT NULL;
