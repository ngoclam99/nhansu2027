-- Chạy một lần trên CSDL của ứng dụng.
CREATE TABLE IF NOT EXISTS hrm_news (
 id INT NOT NULL AUTO_INCREMENT, title VARCHAR(255) NOT NULL, description VARCHAR(2000) NOT NULL,
 thumbnail MEDIUMTEXT NOT NULL, banner MEDIUMTEXT NOT NULL, content MEDIUMTEXT NOT NULL,
 news_type ENUM('main', 'list') NOT NULL DEFAULT 'list', created_by INT NOT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY (id), KEY idx_news_type (news_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT NULL, 'news-management', 'Quản lý tin tức', '/news-management', 'chart', 'admin', 70, 1
WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'news-management');
