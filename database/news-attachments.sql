-- Tệp đính kèm tin tức: một tệp cho mỗi bài viết.
CREATE TABLE IF NOT EXISTS hrm_news_attachments (
 news_id INT NOT NULL, filename VARCHAR(180) NOT NULL, mime VARCHAR(80) NOT NULL,
 bytes MEDIUMBLOB NOT NULL, size INT UNSIGNED NOT NULL, storage_name VARCHAR(32) DEFAULT NULL,
 PRIMARY KEY (news_id),
 CONSTRAINT fk_news_attachment_news FOREIGN KEY (news_id) REFERENCES hrm_news(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
