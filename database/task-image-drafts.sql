CREATE TABLE IF NOT EXISTS hrm_task_image_drafts (
 token CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 user_id INT NOT NULL,
 mime VARCHAR(32) NOT NULL,
 bytes LONGBLOB NOT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (token),
 KEY idx_task_image_drafts_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
