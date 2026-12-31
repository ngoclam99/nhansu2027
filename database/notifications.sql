CREATE TABLE IF NOT EXISTS hrm_notifications (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
 user_id INT NOT NULL,
 actor_id INT DEFAULT NULL,
 kind VARCHAR(32) NOT NULL,
 title VARCHAR(255) NOT NULL,
 link VARCHAR(255) NOT NULL,
 is_read TINYINT(1) NOT NULL DEFAULT 0,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (id),
 KEY idx_notifications_user_id (user_id,id),
 KEY idx_notifications_unread (user_id,is_read,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
