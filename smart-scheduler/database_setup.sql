-- Smart Scheduler Database Setup
-- Drop existing database if exists
DROP DATABASE IF EXISTS scheduler_db;

-- Create database
CREATE DATABASE scheduler_db;
USE scheduler_db;

-- Table: Users
CREATE TABLE Users (
  userId INT AUTO_INCREMENT PRIMARY KEY,
  fullName VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,  -- Fixed: Changed from small size to VARCHAR(20)
  batchId INT DEFAULT 1,
  isCR TINYINT(1) DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- Table: ValidEmails
CREATE TABLE ValidEmails (
  emailId INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL,
  addedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- Table: ClassSchedules
CREATE TABLE ClassSchedules (
  scheduleId INT AUTO_INCREMENT PRIMARY KEY,
  batchId INT NOT NULL,
  teacher VARCHAR(100) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  isConfirmed TINYINT(1) DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_batch (batchId),
  INDEX idx_date (date)
);

-- Insert default valid emails (for testing)
INSERT INTO ValidEmails (email, role) VALUES
('admin@university.edu', 'admin'),
('faculty1@university.edu', 'faculty'),
('faculty2@university.edu', 'faculty'),
('student1@university.edu', 'student'),
('student2@university.edu', 'student'),
('cr@university.edu', 'cr'),
('test@test.com', 'student');

-- Insert sample admin user (password: admin123)
INSERT INTO Users (fullName, email, password, role, batchId, isCR) VALUES
('Admin User', 'admin@university.edu', '$2y$10$n/EWWnpZMmjCK3jgzuHD0O6bqgaxryHO6dtRSFdMznBUMDh3ULi7u', 'admin', 1, 0);

-- Insert sample schedules
INSERT INTO ClassSchedules (batchId, teacher, subject, date, time, isConfirmed) VALUES
(1, 'Dr. John Smith', 'Web Development', '2025-10-01', '09:00:00', 1),
(1, 'Prof. Mary Johnson', 'Database Systems', '2025-10-02', '11:00:00', 1),
(1, 'Dr. Linda Taylor', 'Software Engineering', '2025-10-05', '09:30:00', 1),
(1, 'Prof. Michael Lee', 'Computer Networks', '2025-10-06', '11:30:00', 1),
(1, 'Dr. Susan Clark', 'Cybersecurity', '2025-10-07', '03:00:00', 0),
(1, 'Prof. William Harris', 'Human-Computer Interaction', '2025-10-08', '08:30:00', 1),
(1, 'Dr. Angela Martin', 'Cloud Computing', '2025-10-09', '10:30:00', 1),
(1, 'Prof. Mary Johnson', 'Database Systems', '2025-10-12', '11:00:00', 0),
(1, 'Dr. Robert Brown', 'Data Structures', '2025-10-13', '10:00:00', 1),
(1, 'Prof. Emily Davis', 'Operating Systems', '2025-10-14', '11:00:00', 1),
(1, 'Dr. Linda Taylor', 'Software Engineering', '2025-10-15', '09:30:00', 1),
(1, 'Prof. Michael Lee', 'Computer Networks', '2025-10-16', '11:30:00', 0),
(1, 'Dr. Angela Martin', 'Cloud Computing', '2025-10-19', '10:30:00', 0),
(1, 'Prof. Daniel Wilson', 'AI Fundamentals', '2025-10-20', '12:30:00', 1),
(1, 'Dr. John Smith', 'Web Development', '2025-10-21', '09:00:00', 1),
(1, 'Prof. Mary Johnson', 'Database Systems', '2025-10-22', '11:00:00', 1),
(1, 'Dr. Robert Brown', 'Data Structures', '2025-10-23', '10:00:00', 1),
(1, 'Prof. Michael Lee', 'Computer Networks', '2025-10-26', '11:30:00', 1),
(1, 'Dr. Susan Clark', 'Cybersecurity', '2025-10-27', '10:00:00', 1),
(1, 'Prof. William Harris', 'Human-Computer Interaction', '2025-10-28', '08:30:00', 0),
(1, 'Dr. Angela Martin', 'Cloud Computing', '2025-10-29', '10:30:00', 1),
(1, 'Prof. Daniel Wilson', 'AI Fundamentals', '2025-10-30', '12:30:00', 1);

-- Display tables
SHOW TABLES;

-- Verify data
SELECT 'Users Table:' as Info;
SELECT * FROM Users;

SELECT 'ValidEmails Table:' as Info;
SELECT * FROM ValidEmails;

SELECT 'ClassSchedules Table:' as Info;
SELECT * FROM ClassSchedules;
