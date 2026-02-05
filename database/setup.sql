-- Create database
CREATE DATABASE IF NOT EXISTS cv_generator;
USE cv_generator;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20),
  professional_summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create work_experience table
CREATE TABLE IF NOT EXISTS work_experience (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  company VARCHAR(255),
  position VARCHAR(255),
  start_date DATE,
  end_date DATE,
  description TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create education table
CREATE TABLE IF NOT EXISTS education (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  institution VARCHAR(255),
  degree VARCHAR(255),
  start_date DATE,
  end_date DATE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create skills table
CREATE TABLE IF NOT EXISTS skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  skill_name VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert sample data
INSERT INTO users (name, email, phone, professional_summary) VALUES 
('John Doe', 'john.doe@example.com', '+1-555-0123', 'Experienced software developer with 5+ years in full-stack development.');

INSERT INTO work_experience (user_id, company, position, start_date, end_date, description) VALUES 
(1, 'Tech Corp', 'Senior Developer', '2020-01-01', '2023-12-31', 'Led development of web applications using Angular and Node.js');

INSERT INTO education (user_id, institution, degree, start_date, end_date) VALUES 
(1, 'University of Technology', 'Bachelor of Computer Science', '2016-09-01', '2020-06-30');

INSERT INTO skills (user_id, skill_name) VALUES 
(1, 'JavaScript'),
(1, 'Angular'),
(1, 'Node.js'),
(1, 'MySQL');