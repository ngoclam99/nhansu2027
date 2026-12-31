INSERT IGNORE INTO hrm_task_assignees (task_id,user_id)
SELECT id,owner_id FROM hrm_tasks WHERE owner_id IS NOT NULL AND owner_id > 0;
