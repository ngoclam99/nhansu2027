-- Phân hệ quản lý công việc. Áp dụng sau khi sao lưu CSDL.
CREATE TABLE IF NOT EXISTS hrm_task_categories (
 id INT NOT NULL AUTO_INCREMENT, title VARCHAR(150) NOT NULL, active TINYINT NOT NULL DEFAULT 1,
 PRIMARY KEY (id), UNIQUE KEY uq_task_category_title (title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS hrm_tasks (
 id INT NOT NULL AUTO_INCREMENT, title VARCHAR(255) NOT NULL, description TEXT NOT NULL,
 category_id INT DEFAULT NULL, document_number VARCHAR(100) NOT NULL DEFAULT '',
 priority ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
 department_id INT NOT NULL, created_by INT NOT NULL, owner_id INT NOT NULL,
 start_at DATETIME DEFAULT NULL, due_at DATETIME DEFAULT NULL,
 status ENUM('new','doing','review','done','rework','paused','cancelled') NOT NULL DEFAULT 'new',
 progress TINYINT UNSIGNED NOT NULL DEFAULT 0, version INT UNSIGNED NOT NULL DEFAULT 1,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY (id), KEY idx_task_created (created_by), KEY idx_task_owner (owner_id),
 KEY idx_task_dept_status (department_id,status), KEY idx_task_due (due_at), KEY idx_task_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS hrm_task_members (
 task_id INT NOT NULL, user_id INT NOT NULL, member_role ENUM('collaborator','viewer') NOT NULL,
 PRIMARY KEY (task_id,user_id), KEY idx_task_member_user (user_id,task_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS hrm_task_permissions (
 user_id INT NOT NULL, department_id INT NOT NULL DEFAULT 0,
 granted_by INT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (user_id,department_id), KEY idx_task_permission_dept (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS hrm_task_updates (
 id INT NOT NULL AUTO_INCREMENT, task_id INT NOT NULL, user_id INT NOT NULL,
 message TEXT NOT NULL, progress TINYINT UNSIGNED DEFAULT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (id), KEY idx_task_update (task_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS hrm_task_attachments (
 id INT NOT NULL AUTO_INCREMENT, task_id INT NOT NULL, update_id INT DEFAULT NULL,
 user_id INT NOT NULL, filename VARCHAR(255) NOT NULL, mime VARCHAR(100) NOT NULL,
 bytes MEDIUMBLOB NOT NULL, size INT UNSIGNED NOT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (id), KEY idx_task_attachment (task_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS hrm_task_history (
 id BIGINT NOT NULL AUTO_INCREMENT, task_id INT NOT NULL, user_id INT NOT NULL,
 action VARCHAR(40) NOT NULL, detail TEXT NOT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (id), KEY idx_task_history (task_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT NULL,'task-management','Công việc','/tasks','calendar','all',68,1
WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key='task-management');
