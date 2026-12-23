-- Run once with the HRM database selected before enabling Google login.
ALTER TABLE `hrm_users`
  ADD COLUMN `google_sub` varchar(255) DEFAULT NULL AFTER `password_hash`,
  ADD UNIQUE KEY `uniq_hrm_users_google_sub` (`google_sub`);
