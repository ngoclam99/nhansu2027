CREATE TABLE IF NOT EXISTS hrm_menu_roles (
  menu_id INT UNSIGNED NOT NULL,
  role_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (menu_id, role_id),
  CONSTRAINT fk_hrm_menu_roles_menu FOREIGN KEY (menu_id) REFERENCES hrm_menus(id) ON DELETE CASCADE,
  CONSTRAINT fk_hrm_menu_roles_role FOREIGN KEY (role_id) REFERENCES hrm_roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
