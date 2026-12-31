INSERT INTO hrm_task_labels (title,color)
SELECT 'Bắt đầu','#2563eb' WHERE NOT EXISTS (SELECT 1 FROM hrm_task_labels WHERE title='Bắt đầu')
UNION ALL SELECT 'Tạm dừng','#ea580c' WHERE NOT EXISTS (SELECT 1 FROM hrm_task_labels WHERE title='Tạm dừng')
UNION ALL SELECT 'Kết thúc','#16a34a' WHERE NOT EXISTS (SELECT 1 FROM hrm_task_labels WHERE title='Kết thúc')
UNION ALL SELECT 'Trao đổi','#9333ea' WHERE NOT EXISTS (SELECT 1 FROM hrm_task_labels WHERE title='Trao đổi');
