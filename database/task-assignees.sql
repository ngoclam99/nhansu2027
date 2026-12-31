CREATE TABLE IF NOT EXISTS hrm_task_assignees (
 task_id INT NOT NULL,
 user_id INT NOT NULL,
 PRIMARY KEY (task_id,user_id),
 KEY idx_task_assignee_user (user_id,task_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
