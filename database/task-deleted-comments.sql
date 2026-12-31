CREATE TABLE IF NOT EXISTS hrm_task_deleted_comments (
 update_id INT NOT NULL,
 deleted_by INT NOT NULL,
 deleted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (update_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
