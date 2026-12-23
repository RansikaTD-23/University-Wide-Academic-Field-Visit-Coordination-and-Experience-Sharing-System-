-- FieldLog (visits and memories) - MySQL / MariaDB schema
DROP DATABASE IF EXISTS fieldlog;
CREATE DATABASE fieldlog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fieldlog;

CREATE TABLE faculties (
  faculty_id INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE departments (
  department_id INT AUTO_INCREMENT PRIMARY KEY,
  faculty_id    INT NOT NULL,
  name          VARCHAR(100) NOT NULL,
  UNIQUE KEY uq_dept (faculty_id, name),
  CONSTRAINT fk_dep_fac FOREIGN KEY (faculty_id) REFERENCES faculties(faculty_id)
) ENGINE=InnoDB;

CREATE TABLE users (
  user_id        INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  email          VARCHAR(120) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  role           ENUM('student','coordinator','admin') NOT NULL DEFAULT 'student',
  department_id  INT NULL,                       -- set for students
  account_status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_dep FOREIGN KEY (department_id) REFERENCES departments(department_id)
) ENGINE=InnoDB;

CREATE TABLE field_visits (
  visit_id         INT AUTO_INCREMENT PRIMARY KEY,
  coordinator_id   INT NOT NULL,
  title            VARCHAR(120) NOT NULL,
  destination      VARCHAR(120) NOT NULL,
  description      TEXT,
  visit_date       DATE NOT NULL,
  visit_time       TIME NOT NULL,
  reg_deadline     DATE NOT NULL,
  max_participants SMALLINT NOT NULL,
  scope            ENUM('department','university') NOT NULL,
  faculty_id       INT NULL,
  department_id    INT NULL,
  status           ENUM('Draft','Published','Cancelled') NOT NULL DEFAULT 'Draft',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_limit CHECK (max_participants > 0),
  CONSTRAINT chk_scope CHECK (scope = 'university' OR department_id IS NOT NULL),
  CONSTRAINT chk_dates CHECK (reg_deadline <= visit_date),
  CONSTRAINT fk_v_coord FOREIGN KEY (coordinator_id) REFERENCES users(user_id),
  CONSTRAINT fk_v_fac   FOREIGN KEY (faculty_id)     REFERENCES faculties(faculty_id),
  CONSTRAINT fk_v_dep   FOREIGN KEY (department_id)  REFERENCES departments(department_id)
) ENGINE=InnoDB;

CREATE TABLE registrations (
  registration_id INT AUTO_INCREMENT PRIMARY KEY,
  visit_id        INT NOT NULL,
  student_id      INT NOT NULL,
  status          ENUM('Registered','Cancelled') NOT NULL DEFAULT 'Registered',
  registered_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_one_reg (visit_id, student_id),
  CONSTRAINT fk_r_visit   FOREIGN KEY (visit_id)   REFERENCES field_visits(visit_id) ON DELETE CASCADE,
  CONSTRAINT fk_r_student FOREIGN KEY (student_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE announcements (
  announcement_id INT AUTO_INCREMENT PRIMARY KEY,
  visit_id        INT NOT NULL,
  title           VARCHAR(120) NOT NULL,
  message         TEXT NOT NULL,
  created_by      INT NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_a_visit FOREIGN KEY (visit_id)   REFERENCES field_visits(visit_id) ON DELETE CASCADE,
  CONSTRAINT fk_a_user  FOREIGN KEY (created_by) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE memories (
  memory_id  INT AUTO_INCREMENT PRIMARY KEY,
  visit_id   INT NOT NULL,
  user_id    INT NOT NULL,
  image_path VARCHAR(255) NOT NULL,
  caption    VARCHAR(200),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_m_visit FOREIGN KEY (visit_id) REFERENCES field_visits(visit_id) ON DELETE CASCADE,
  CONSTRAINT fk_m_user  FOREIGN KEY (user_id)  REFERENCES users(user_id)
) ENGINE=InnoDB;
