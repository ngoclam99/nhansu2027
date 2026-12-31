CREATE TABLE IF NOT EXISTS hrm_task_comment_replies (
 update_id INT NOT NULL,
 parent_id INT NOT NULL,
 PRIMARY KEY (update_id),
 KEY idx_task_comment_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
