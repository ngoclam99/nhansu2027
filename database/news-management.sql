-- Chạy một lần trên CSDL của ứng dụng.
CREATE TABLE IF NOT EXISTS hrm_news (
 id INT NOT NULL AUTO_INCREMENT, title VARCHAR(255) NOT NULL, description VARCHAR(2000) NOT NULL,
 thumbnail MEDIUMTEXT NOT NULL, banner MEDIUMTEXT NOT NULL, content MEDIUMTEXT NOT NULL,
 news_type ENUM('main', 'list') NOT NULL DEFAULT 'list', created_by INT NOT NULL, updated_by INT DEFAULT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY (id), KEY idx_news_type (news_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT NULL, 'news-management', 'Quản lý tin tức', '/news-management', 'chart', 'admin', 70, 1
WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'news-management');

-- Tệp đính kèm tin tức: một tệp cho mỗi bài viết.
CREATE TABLE IF NOT EXISTS hrm_news_attachments (
 news_id INT NOT NULL, filename VARCHAR(180) NOT NULL, mime VARCHAR(80) NOT NULL,
 bytes MEDIUMBLOB NOT NULL, size INT UNSIGNED NOT NULL, storage_name VARCHAR(32) DEFAULT NULL,
 PRIMARY KEY (news_id),
 CONSTRAINT fk_news_attachment_news FOREIGN KEY (news_id) REFERENCES hrm_news(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
