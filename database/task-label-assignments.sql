CREATE TABLE IF NOT EXISTS hrm_task_label_assignments (
 task_id INT NOT NULL,
 label_id INT NOT NULL,
 PRIMARY KEY (task_id,label_id),
 KEY idx_task_label (label_id),
 CONSTRAINT fk_task_label_label FOREIGN KEY (label_id) REFERENCES hrm_task_labels(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
