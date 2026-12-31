CREATE TABLE IF NOT EXISTS hrm_task_views (
 task_id INT NOT NULL,
 user_id INT NOT NULL,
 first_viewed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (task_id,user_id),
 KEY idx_task_views_user (user_id,task_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
