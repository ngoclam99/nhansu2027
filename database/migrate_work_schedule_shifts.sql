-- Migration: Mở rộng hrm_work_schedule hỗ trợ đa ca, ngày áp dụng, quy tắc chấm công
-- Chạy file này một lần nếu bảng hrm_work_schedule đã tồn tại

ALTER TABLE `hrm_work_schedule`
  ADD COLUMN IF NOT EXISTS `shift_type`      VARCHAR(20)  NOT NULL DEFAULT 'HC'    COMMENT 'HC | ca1 | ca2 | dem',
  ADD COLUMN IF NOT EXISTS `apply_days`      VARCHAR(20)  NOT NULL DEFAULT 'mon-fri' COMMENT 'mon-fri | mon-sat | custom',
  ADD COLUMN IF NOT EXISTS `custom_days`     VARCHAR(50)  NOT NULL DEFAULT '[]'    COMMENT 'JSON array ngày trong tuần khi apply_days=custom, vd [1,2,3,4,5]',
  ADD COLUMN IF NOT EXISTS `late_allow_min`  TINYINT      NOT NULL DEFAULT 15       COMMENT 'Phút cho phép trễ',
  ADD COLUMN IF NOT EXISTS `break_min`       SMALLINT     NOT NULL DEFAULT 60       COMMENT 'Phút nghỉ giữa ca',
  ADD COLUMN IF NOT EXISTS `work_coeff`      DECIMAL(3,1) NOT NULL DEFAULT 1.0      COMMENT 'Hệ số công chuẩn (1.0 / 0.5)',
  ADD COLUMN IF NOT EXISTS `ot_mode`         VARCHAR(10)  NOT NULL DEFAULT 'manual' COMMENT 'auto | manual',
  ADD COLUMN IF NOT EXISTS `overnight`       TINYINT(1)   NOT NULL DEFAULT 0        COMMENT '1 = ca qua ngày hôm sau';
