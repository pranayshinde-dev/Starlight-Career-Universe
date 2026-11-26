-- Starlight career discovery and learning workflow
-- Run once against the Railway MySQL database after the existing students table is available.

CREATE TABLE IF NOT EXISTS student_career_workflows (
  workflow_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id BIGINT UNSIGNED NOT NULL,
  standard_snapshot TINYINT UNSIGNED NOT NULL,
  status ENUM('active','archived') NOT NULL DEFAULT 'active',
  current_stage VARCHAR(32) NOT NULL DEFAULT 'interests',
  interest_answers JSON NULL,
  interest_scores JSON NULL,
  suggested_careers JSON NULL,
  selected_interest VARCHAR(100) NULL,
  selected_career_slug VARCHAR(120) NULL,
  selected_career_name VARCHAR(160) NULL,
  aptitude_answers JSON NULL,
  aptitude_result JSON NULL,
  skill_answers JSON NULL,
  skill_result JSON NULL,
  analysis_result JSON NULL,
  reality_check JSON NULL,
  learning_path JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (workflow_id),
  KEY idx_workflow_student_status (student_id, status, standard_snapshot),
  CONSTRAINT fk_workflow_student FOREIGN KEY (student_id)
    REFERENCES students(student_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS student_workflow_activities (
  activity_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  workflow_id BIGINT UNSIGNED NOT NULL,
  student_id BIGINT UNSIGNED NOT NULL,
  module_key VARCHAR(100) NOT NULL,
  status ENUM('not_started','in_progress','needs_improvement','ready','completed') NOT NULL DEFAULT 'not_started',
  lesson_completed TINYINT(1) NOT NULL DEFAULT 0,
  resource_opened TINYINT(1) NOT NULL DEFAULT 0,
  quiz_score SMALLINT UNSIGNED NULL,
  quiz_total SMALLINT UNSIGNED NULL,
  attempt_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  feedback_json JSON NULL,
  completed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (activity_id),
  UNIQUE KEY uq_workflow_module (workflow_id, module_key),
  KEY idx_activity_student (student_id, workflow_id),
  CONSTRAINT fk_activity_workflow FOREIGN KEY (workflow_id)
    REFERENCES student_career_workflows(workflow_id) ON DELETE CASCADE,
  CONSTRAINT fk_activity_student FOREIGN KEY (student_id)
    REFERENCES students(student_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
