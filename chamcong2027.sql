-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 26, 2026 lúc 03:54 PM
-- Phiên bản máy phục vụ: 11.7.2-MariaDB
-- Phiên bản PHP: 8.5.9

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `chamcong2027`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_api_attendance_devices`
--

DROP TABLE IF EXISTS `hrm_api_attendance_devices`;
CREATE TABLE `hrm_api_attendance_devices` (
  `id` int(11) NOT NULL,
  `device_name` varchar(255) NOT NULL DEFAULT '',
  `device_ip` varchar(100) NOT NULL DEFAULT '',
  `resolved_ip` varchar(100) NOT NULL DEFAULT '',
  `device_port` int(11) NOT NULL DEFAULT 4370,
  `device_password` varchar(100) NOT NULL DEFAULT '',
  `device_type` varchar(50) NOT NULL DEFAULT 'zkteco',
  `sync_enabled` tinyint(4) NOT NULL DEFAULT 1,
  `get_user` tinyint(4) NOT NULL DEFAULT 0,
  `notes` text DEFAULT NULL,
  `status` int(11) NOT NULL DEFAULT 1,
  `is_active` tinyint(4) NOT NULL DEFAULT 1,
  `connection_status` varchar(30) NOT NULL DEFAULT '',
  `last_seen` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_api_attendance_devices`
--

INSERT INTO `hrm_api_attendance_devices` (`id`, `device_name`, `device_ip`, `resolved_ip`, `device_port`, `device_password`, `device_type`, `sync_enabled`, `get_user`, `notes`, `status`, `is_active`, `connection_status`, `last_seen`, `created_at`, `updated_at`) VALUES
(1, 'Chấm công Lâm', '14.229.84.60', '14.229.84.60', 4371, '', 'ZKTeco', 1, 0, '', 1, 1, 'disconnected', '2026-12-26 11:03:35', '2026-12-26 10:16:07', '2026-12-26 20:38:08'),
(2, 'Máy Caddie', '113.175.118.33', '113.175.118.33', 4371, '', 'ZKTeco', 0, 0, '', 1, 1, 'connected', '2026-12-26 22:46:41', '2026-12-26 10:22:07', '2026-12-26 22:46:41');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_api_attendance_sessions`
--

DROP TABLE IF EXISTS `hrm_api_attendance_sessions`;
CREATE TABLE `hrm_api_attendance_sessions` (
  `id` bigint(20) NOT NULL,
  `device_id` int(11) NOT NULL DEFAULT 0,
  `user_id` varchar(100) NOT NULL DEFAULT '',
  `userid_api` int(11) NOT NULL DEFAULT 0,
  `user_name` varchar(100) NOT NULL DEFAULT '',
  `full_name` varchar(255) NOT NULL DEFAULT '',
  `department_name` varchar(255) NOT NULL DEFAULT '',
  `group_name` varchar(255) NOT NULL DEFAULT '',
  `session_date` date DEFAULT NULL,
  `checkin_time` int(11) NOT NULL DEFAULT 0,
  `checkout_time` int(11) NOT NULL DEFAULT 0,
  `session_duration` int(11) NOT NULL DEFAULT 0,
  `session_status` varchar(30) NOT NULL DEFAULT '',
  `checkin_device_id` int(11) NOT NULL DEFAULT 0,
  `checkout_device_id` int(11) NOT NULL DEFAULT 0,
  `checkin_device_name` varchar(255) NOT NULL DEFAULT '',
  `checkout_device_name` varchar(255) NOT NULL DEFAULT '',
  `device_name` varchar(255) NOT NULL DEFAULT '',
  `id_mcc` varchar(100) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_api_mcc_data`
--

DROP TABLE IF EXISTS `hrm_api_mcc_data`;
CREATE TABLE `hrm_api_mcc_data` (
  `id` bigint(20) NOT NULL,
  `user_id` varchar(100) NOT NULL DEFAULT '',
  `userid_api` int(11) NOT NULL DEFAULT 0,
  `detail_user` varchar(255) NOT NULL DEFAULT '',
  `timestamp` datetime NOT NULL,
  `time_custom` int(11) NOT NULL DEFAULT 0,
  `uid` int(11) NOT NULL DEFAULT 0,
  `check_type` int(11) NOT NULL DEFAULT 0,
  `detail` text DEFAULT NULL,
  `full_name` varchar(255) NOT NULL DEFAULT '',
  `user_name` varchar(100) NOT NULL DEFAULT '',
  `check_action` enum('Checkin','Checkout') NOT NULL DEFAULT 'Checkin',
  `sync_status` enum('pending','synced','failed','manual') NOT NULL DEFAULT 'pending',
  `sync_response` text DEFAULT NULL,
  `device_id` int(11) NOT NULL DEFAULT 0,
  `device_name` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc đóng vai cho view `hrm_checkout_summary`
-- (See below for the actual view)
--
DROP VIEW IF EXISTS `hrm_checkout_summary`;
CREATE TABLE `hrm_checkout_summary` (
`userid` int(11)
,`checkin_date` date
,`total_checkin_checkout` bigint(21)
,`first_checkin_time` int(11)
,`last_checkout_time` int(11)
);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_classification`
--

DROP TABLE IF EXISTS `hrm_classification`;
CREATE TABLE `hrm_classification` (
  `id` int(11) NOT NULL,
  `title` varchar(50) NOT NULL DEFAULT '',
  `note_c` varchar(50) NOT NULL DEFAULT '',
  `id_symbol` varchar(30) NOT NULL DEFAULT '',
  `id_department` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_classification`
--

INSERT INTO `hrm_classification` (`id`, `title`, `note_c`, `id_symbol`, `id_department`) VALUES
(1, 'Checkin', 'Nhận booking cả ngày', 'V0', 2),
(2, 'Checkin', 'Nhận booking sáng', 'V1', 2),
(3, 'Checkin', 'Nhận booking chiều', 'V2', 2),
(4, 'Checkout', 'Đủ công', 'X', 2),
(5, 'Checkout', 'Nửa công', 'X/2', 2),
(6, 'Checkout', 'Không công', 'O', 2),
(7, 'Checkout', 'Làm ngày lễ', 'L', 2),
(8, 'Checkout', 'Nghỉ chế độ', 'CĐ', 2),
(9, 'Checkout', 'Thai sản', 'TS', 2),
(10, 'Checkin', 'Không nhận booking', 'V3', 2),
(11, 'Checkin', 'Ra Sân', 'RS', 3),
(12, 'Checkout', 'Chở khách', 'XD1', 3),
(14, 'Checkout', 'Giao bộ phận khác', 'XD3', 3),
(15, 'Checkout', 'Sửa chữa', 'SC', 3),
(16, 'Checkout', 'Bảo Dưỡng', 'BD', 3),
(17, 'Checkout', 'Hoạt động', 'V', 4),
(18, 'Checkout', 'Sửa chữa', 'SC', 4),
(19, 'Checkout', 'Bảo dưỡng', 'BD', 4),
(20, 'Checkout', 'Đi làm', 'V', 1),
(21, 'Checkin', 'Hoạt động', 'X', 4),
(22, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 2),
(23, 'Checkin', 'Vào làm', 'QL1', 1),
(24, 'Checkout', 'Đủ công', 'X', 5),
(25, 'Checkout', 'Đủ công', 'X', 6),
(26, 'Checkout', 'Đủ công', 'X', 7),
(27, 'Checkout', 'Đủ công', 'X', 8),
(28, 'Checkout', 'Đủ công', 'X', 9),
(29, 'Checkout', 'Đủ công', 'X', 10),
(30, 'Checkout', 'Đủ công', 'X', 11),
(31, 'Checkout', 'Đủ công', 'X', 12),
(33, 'Checkin', 'Đi làm', 'V', 5),
(34, 'Checkin', 'Đi làm', 'V', 6),
(35, 'Checkin', 'Đi làm', 'V', 7),
(36, 'Checkin', 'Đi làm', 'V', 8),
(37, 'Checkin', 'Đi làm', 'V', 9),
(38, 'Checkin', 'Đi làm', 'V', 10),
(39, 'Checkin', 'Đi làm', 'V', 11),
(40, 'Checkin', 'Đi làm', 'V', 12),
(41, 'Checkout', 'Không công', 'O', 6),
(42, 'Checkout', 'Không công', 'O', 9),
(43, 'Checkout', 'Không công', 'O', 2),
(44, 'Checkin', 'QL2', 'QL2', 1),
(45, 'Checkout', 'Không công', 'O', 1),
(46, 'Checkout', 'Nửa công', 'X/2', 10),
(47, 'Checkout', 'Không công', 'X', 10),
(48, 'Checkout', 'Làm ngày lễ', 'L', 10),
(49, 'Checkout', 'Nghỉ chế độ', 'CĐ', 10),
(50, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 10),
(51, 'Checkout', 'Nửa công', 'X/2', 6),
(52, 'Checkout', 'Làm ngày lễ', 'L', 6),
(53, 'Checkout', 'Nghỉ chế độ', 'CĐ', 6),
(54, 'Checkout', 'Nửa công', 'X/2', 5),
(55, 'Checkout', 'Không công', 'O', 5),
(56, 'Checkout', 'Làm ngày lễ', 'L', 5),
(57, 'Checkout', 'Nghỉ chế độ', 'CĐ', 5),
(58, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 5),
(59, 'Checkout', 'Nửa công', 'X/2', 11),
(60, 'Checkout', 'Không công', 'O', 11),
(61, 'Checkout', 'Làm ngày lễ', 'L', 11),
(62, 'Checkout', 'Nghỉ chế độ', 'CĐ', 11),
(63, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 11),
(64, 'Checkin', 'Nửa công', 'X/2', 7),
(65, 'Checkout', 'Không công', 'O', 7),
(66, 'Checkout', 'Làm ngày lễ', 'L', 7),
(67, 'Checkout', 'Nghỉ chế độ', 'CĐ', 11),
(68, 'Checkout', 'Nghỉ chế độ', 'CĐ', 7),
(69, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 7),
(70, 'Checkout', 'Nửa công', 'X/2', 12),
(71, 'Checkout', 'Không công', 'O', 12),
(72, 'Checkout', 'Làm ngày lễ', 'L', 12),
(73, 'Checkout', 'Nghỉ chế độ', 'CĐ', 12),
(74, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 12),
(75, 'Checkout', 'Nửa công', 'X/2', 9),
(76, 'Checkout', 'Làm ngày lễ', 'L', 9),
(77, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 9),
(78, 'Checkout', 'Nghỉ chế độ', 'CĐ', 9),
(79, 'Checkout', 'Nửa công', 'X/2', 8),
(80, 'Checkout', 'Không công', 'O', 8),
(81, 'Checkout', 'Làm ngày lễ', 'L', 8),
(82, 'Checkout', 'Nghỉ chế độ', 'CĐ', 8),
(83, 'Checkout', 'Làm nửa ngày lễ', 'XL/2', 8),
(84, 'Checkout', 'Làm nữa ngày lễ', 'XL/2', 6),
(85, 'Checkout', 'Nửa công', 'X/2', 7);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_classification_mcc`
--

DROP TABLE IF EXISTS `hrm_classification_mcc`;
CREATE TABLE `hrm_classification_mcc` (
  `id` int(11) NOT NULL,
  `id_department` int(11) NOT NULL DEFAULT 0,
  `id_group` int(11) NOT NULL DEFAULT 0,
  `tag_checkin` int(11) NOT NULL DEFAULT 0,
  `tag_checkout` int(11) NOT NULL DEFAULT 0,
  `target_type` varchar(30) NOT NULL DEFAULT '',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `list_userid` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_config`
--

DROP TABLE IF EXISTS `hrm_config`;
CREATE TABLE `hrm_config` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL DEFAULT '',
  `value` varchar(255) NOT NULL DEFAULT '',
  `note` varchar(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_daily_stats`
--

DROP TABLE IF EXISTS `hrm_daily_stats`;
CREATE TABLE `hrm_daily_stats` (
  `id` int(11) NOT NULL,
  `date` date NOT NULL,
  `department_id` int(11) DEFAULT 0,
  `group_id` int(11) DEFAULT 0,
  `total_staff` int(11) DEFAULT 0,
  `total_checkin` int(11) DEFAULT 0,
  `total_checkout` int(11) DEFAULT 0,
  `total_not_checkin` int(11) DEFAULT 0,
  `last_updated` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_day_off`
--

DROP TABLE IF EXISTS `hrm_day_off`;
CREATE TABLE `hrm_day_off` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `day` int(11) NOT NULL DEFAULT 0,
  `month` int(11) NOT NULL DEFAULT 0,
  `year` int(11) NOT NULL DEFAULT 0,
  `created_at` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_day_off`
--

INSERT INTO `hrm_day_off` (`id`, `title`, `day`, `month`, `year`, `created_at`) VALUES
(1, 'Du lịch cty', 9, 12, 2026, 0),
(2, 'Du lịch cty', 10, 12, 2026, 0),
(3, 'Du lịch cty', 11, 12, 2026, 0);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_day_off_request`
--

DROP TABLE IF EXISTS `hrm_day_off_request`;
CREATE TABLE `hrm_day_off_request` (
  `id` int(11) NOT NULL,
  `leave_request_id` int(11) NOT NULL DEFAULT 0,
  `userid` int(11) NOT NULL DEFAULT 0,
  `day` int(11) NOT NULL,
  `month` int(11) NOT NULL,
  `year` int(11) NOT NULL,
  `leave_type` tinyint(4) NOT NULL DEFAULT 1,
  `session` tinyint(4) NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL,
  `status` tinyint(4) NOT NULL DEFAULT 0,
  `addtime` int(11) NOT NULL DEFAULT 0,
  `updatetime` int(11) NOT NULL DEFAULT 0,
  `admin_userid` int(11) NOT NULL DEFAULT 0,
  `admin_note` text DEFAULT NULL,
  `history` text DEFAULT NULL,
  `id_classification` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_department`
--

DROP TABLE IF EXISTS `hrm_department`;
CREATE TABLE `hrm_department` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `alias` varchar(255) NOT NULL DEFAULT '',
  `addtime` int(11) NOT NULL DEFAULT 0,
  `weight` int(11) NOT NULL DEFAULT 1,
  `list_admin` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`list_admin`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_department`
--

INSERT INTO `hrm_department` (`id`, `title`, `alias`, `addtime`, `weight`, `list_admin`) VALUES
(1, 'Quản trị', 'Quan-tri', 1797930680, 1, '[252]'),
(2, 'Caddie', 'caddie', 1797930680, 2, '[66,101,103,136,175,292]'),
(3, 'Xe điện', 'Xe-dien', 1797930680, 3, NULL),
(4, 'Máy Bảo dưỡng', 'May-Bao-duong', 1797930680, 4, NULL),
(5, 'Bếp', 'Bep', 1797930680, 5, NULL),
(6, 'Bảo Dưỡng', 'Bao-Duong', 1797930680, 6, NULL),
(7, 'Kinh Doanh', 'Kinh-Doanh', 1797930680, 7, NULL),
(8, 'Xây lắp BTKT', 'Xay-lap-BTKT', 1797930680, 8, NULL),
(9, 'Chăm sóc khách hàng', 'Cham-soc-khach-hang', 1797930680, 9, NULL),
(10, 'Điều hành gôn', 'Dieu-hanh-gon', 1797930680, 10, NULL),
(11, 'Nhà hàng', 'Nha-hang', 1797930680, 11, NULL),
(12, 'Tổ chức - Tài chính', 'To-chuc-Tai-chinh', 1797930680, 12, '[633,826,827,829]');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_display_calendar`
--

DROP TABLE IF EXISTS `hrm_display_calendar`;
CREATE TABLE `hrm_display_calendar` (
  `id` int(10) UNSIGNED NOT NULL,
  `userid` int(11) NOT NULL DEFAULT 0,
  `calendar_type` varchar(50) NOT NULL DEFAULT '',
  `title` varchar(255) NOT NULL DEFAULT '',
  `color` varchar(20) NOT NULL DEFAULT '',
  `is_display` tinyint(4) NOT NULL DEFAULT 1,
  `weight` smallint(6) NOT NULL DEFAULT 0,
  `addtime` int(11) NOT NULL DEFAULT 0,
  `updatetime` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_employee_profiles`
--

DROP TABLE IF EXISTS `hrm_employee_profiles`;
CREATE TABLE `hrm_employee_profiles` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `employee_code` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `gender` char(1) NOT NULL DEFAULT 'N',
  `birthday` date DEFAULT NULL,
  `department_id` int(11) NOT NULL DEFAULT 0,
  `group_id` int(11) NOT NULL DEFAULT 0,
  `position` varchar(255) NOT NULL DEFAULT '',
  `phone` varchar(50) NOT NULL DEFAULT '',
  `mcc_id` varchar(100) NOT NULL DEFAULT '',
  `starting_date` date DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `work_history` text DEFAULT NULL,
  `add_to_mcc_devices` tinyint(1) NOT NULL DEFAULT 0,
  `sync_to_mcc` tinyint(1) NOT NULL DEFAULT 0,
  `mcc_device_ids` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_employee_profiles`
--

INSERT INTO `hrm_employee_profiles` (`user_id`, `employee_code`, `email`, `gender`, `birthday`, `department_id`, `group_id`, `position`, `phone`, `mcc_id`, `starting_date`, `notes`, `work_history`, `add_to_mcc_devices`, `sync_to_mcc`, `mcc_device_ids`, `created_at`, `updated_at`) VALUES
(3, 'CD001', 'cd001@gmail.com', 'F', NULL, 2, 6, 'Fulltime (Fee A)', '', '652', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(4, 'CD002', 'cd002@gmail.com', 'M', '1987-03-04', 2, 7, 'Partime (Fee A)', '0982514750', '653', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(5, 'CD003', 'cd003@gmail.com', 'F', NULL, 2, 5, 'Fulltime (Fee A)', '0384388828', '798', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(6, 'CD005', 'cd005@gmail.com', 'F', '1985-12-14', 2, 3, 'Fulltime (Fee A)', '0983630311', '100', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(7, 'CD006', 'cd006@gmail.com', 'F', '2005-02-20', 2, 3, 'Fulltime (Fee A)', '0865099778', '800', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(8, 'CD007', 'cd007@gmail.com', 'F', '1989-07-26', 2, 5, 'Trainer (Fee A)', '', '222', '2025-08-14', '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(9, 'CD008', 'cd008@gmail.com', 'F', '1991-09-03', 2, 6, 'Fulltime (Fee A)', '0984746283', '361', '2019-01-03', '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(10, 'CD012', 'cd012@gmail.com', 'F', '1987-05-21', 2, 6, 'Fulltime (Fee A)', '0986283854', '655', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(11, 'CD015', 'cd015@gmail.com', 'M', '2005-12-17', 2, 6, 'Fulltime (Fee A)', '0326689140', '801', '2023-08-14', '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(12, 'CD016', 'cd016@gmail.com', 'M', '2003-10-17', 2, 2, 'Fulltime (Fee A)', '0365259605', '802', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(13, 'CD019', 'cd019@gmail.com', 'F', '1981-10-31', 2, 7, 'Partime (Fee A)', '0979594717', '150', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(14, 'CD020', 'cd020@gmail.com', 'M', '1992-12-06', 2, 6, 'Fulltime (Fee A)', '0389612010', '342', '2019-03-31', '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(15, 'CD023', 'cd023@gmail.com', 'F', '1989-07-02', 2, 4, 'Fulltime (Fee A)', '0977740488', '17', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(16, 'CD025', 'cd025@gmail.com', 'F', '1986-05-31', 2, 7, 'Partime (Fee A)', '0982702540', '803', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(17, 'CD026', 'cd026@gmail.com', 'F', '2004-09-14', 2, 3, 'Fulltime (Fee A)', '0364324700', '804', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(18, 'CD027', 'cd027@gmail.com', 'F', '1984-10-19', 2, 7, 'Partime (Fee A)', '0963790466', '57', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(19, 'CD028', 'cd028@gmail.com', 'F', '1986-01-01', 2, 3, 'Fulltime (Fee A)', '0327076554', '168', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(20, 'CD029', 'cd029@gmail.com', 'F', '1986-03-19', 2, 2, 'Fulltime (Fee A)', '0968710764', '14', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(21, 'CD030', 'cd030@gmail.com', 'F', '1993-10-19', 2, 2, 'Fulltime (Fee A)', '0343879449', '104', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(22, 'CD031', 'cd031@gmail.com', 'F', '1988-06-11', 2, 7, 'Partime (Fee A)', '0986756765', '805', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(23, 'CD032', 'cd032@gmail.com', 'F', '1984-12-25', 2, 7, 'Partime (Fee A)', '0985066032', '658', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(24, 'CD034', 'cd034@gmail.com', 'F', '1990-09-09', 2, 2, 'Fulltime (Fee A)', '0972528090', '99', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(25, 'CD036', 'cd036@gmail.com', 'F', '1990-10-06', 2, 7, 'Partime (Fee A)', '0329181929', '659', NULL, 'Chuyển partime từ 1/8/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(26, 'CD038', 'cd038@gmail.com', 'F', '1984-12-18', 2, 2, 'Fulltime (Fee A)', '0988014925', '660', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(27, 'CD040', 'cd040@gmail.com', 'F', '1991-06-30', 2, 7, 'Partime (Fee A)', '0245962364', '280', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(28, 'CD042', 'cd042@gmail.com', 'F', '1982-06-17', 2, 3, 'Fulltime (Fee A)', '0343156563', '73', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(29, 'CD043', 'cd043@gmail.com', 'F', NULL, 2, 4, 'Fulltime (Fee A)', '', '176', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(30, 'CD045', 'cd045@gmail.com', 'F', '1990-07-12', 2, 6, 'Trainer (Fee A)', '0978200315', '661', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(31, 'CD046', 'cd046@gmail.com', 'M', '1989-11-06', 2, 3, 'Fulltime (Fee A)', '0369935656', '369', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(32, 'CD047', 'cd047@gmail.com', 'F', '1983-07-13', 2, 4, 'Fulltime (Fee A)', '0974263826', '144', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(33, 'CD048', 'cd048@gmail.com', 'F', '1985-03-18', 2, 7, 'Partime (Fee A)', '0961190385', '8', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(34, 'CD051', 'cd051@gmail.com', 'F', '1990-01-13', 2, 2, 'Fulltime (Fee A)', '0838908488', '98', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(35, 'CD052', 'cd052@gmail.com', 'M', '1987-08-26', 2, 2, 'Fulltime (Fee A)', '0966658156', '662', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(36, 'CD055', 'cd055@gmail.com', 'F', '2004-04-04', 2, 4, 'Fulltime (Fee A)', '0386176937', '808', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(37, 'CD056', 'cd056@gmail.com', 'F', '1980-12-31', 2, 4, 'Fulltime (Fee A)', '0398014352', '193', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(38, 'CD057', 'cd057@gmail.com', 'F', '1984-12-02', 2, 4, 'Fulltime (Fee A)', '0374020300', '196', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(39, 'CD059', 'cd059@gmail.com', 'F', '1982-08-10', 2, 7, 'Partime (Fee A)', '0987052859', '663', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(40, 'CD060', 'cd060@gmail.com', 'F', '2000-05-31', 2, 5, 'Fulltime (Fee A)', '0982944796', '810', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(41, 'CD061', 'cd061@gmail.com', 'F', '1991-11-29', 2, 3, 'Fulltime (Fee A)', '0339774230', '811', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(42, 'CD062', 'cd062@gmail.com', 'F', '1994-06-11', 2, 5, 'Fulltime (Fee A)', '0329012358', '376', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(43, 'CD063', 'cd063@gmail.com', 'F', '1996-08-04', 2, 3, 'Fulltime (Fee A)', '0983804696', '812', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(44, 'CD064', 'cd064@gmail.com', 'F', '1987-06-27', 2, 7, 'Parttime (Fee A)', '0383412366', '664', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(45, 'CD066', 'cd066@gmail.com', 'F', NULL, 2, 4, 'Fulltime (Fee A)', '', '69', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(46, 'CD068', 'cd068@gmail.com', 'F', '2002-09-28', 7, 2, 'Fulltime (Fee A)', '0865405738', '814', NULL, 'Hỗ trợ shop từ 1/3/2026', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(47, 'CD069', 'cd069@gmail.com', 'F', '1988-11-03', 2, 7, 'Partime (Fee A)', '0333955386', '815', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(48, 'CD071', 'cd071@gmail.com', 'F', '1991-11-15', 2, 3, 'Fulltime (Fee A)', '0375114554', '159', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(49, 'CD072', 'cd072@gmail.com', 'F', '1986-09-08', 2, 2, 'Fulltime (Fee A)', '0915238624', '76', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(50, 'CD074', 'cd074@gmail.com', 'F', '1991-05-31', 2, 7, 'Partime (Fee A)', '0868757588', '189', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(51, 'CD075', 'cd075@gmail.com', 'F', '1992-10-13', 2, 7, 'Partime (Fee A)', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(52, 'CD076', 'cd076@gmail.com', 'F', '1998-08-16', 2, 4, 'Fulltime (Fee A)', '0397199841', '364', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(53, 'CD081', 'cd081@gmail.com', 'F', '1996-09-19', 2, 3, 'Fulltime (Fee A)', '0334703586', '816', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(54, 'CD082', 'cd082@gmail.com', 'F', '1992-12-31', 2, 4, 'Fulltime (Fee A)', '0336597600', '817', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(55, 'CD084', 'cd084@gmail.com', 'F', '1985-10-03', 2, 7, 'Partime (Fee A)', '0963688685', '666', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(56, 'CD085', 'cd085@gmail.com', 'F', '1989-10-25', 2, 2, 'Fulltime (Fee A)', '0989605632', '667', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(57, 'CD086', 'cd086@gmail.com', 'F', '1983-09-29', 2, 2, 'Trainer (Fee A)', '0376590546', '668', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(58, 'CD088', 'cd088@gmail.com', 'F', '1986-10-04', 2, 4, 'Fulltime (Fee A)', '0974499855', '669', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(59, 'CD089', 'cd089@gmail.com', 'F', '1984-12-11', 2, 4, 'Fulltime (Fee A)', '0345200160', '818', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(60, 'CD090', 'cd090@gmail.com', 'F', '1988-04-02', 2, 5, 'Fulltime (Fee A)', '0975188922', '137', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(61, 'CD092', 'cd092@gmail.com', 'F', '1983-01-01', 2, 2, 'Fulltime (Fee A)', '0966079583', '301', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(62, 'CD094', 'cd094@gmail.com', 'F', '1982-12-31', 2, 3, 'Fulltime (Fee A)', '0979867140', '153', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(63, 'CD095', 'cd095@gmail.com', 'F', '1988-06-21', 2, 7, 'Partime (Fee A)', '0968519037', '670', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(64, 'CD096', 'cd096@gmail.com', 'F', '1996-08-20', 2, 6, 'Fulltime (Fee A)', '0982715441', '821', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(65, 'CD097', 'cd097@gmail.com', 'F', '1992-02-11', 2, 7, 'Parttime (Fee A)', '0326179686', '147', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(66, 'CD098', 'cd098@gmail.com', 'F', '1986-10-14', 2, 4, 'Fulltime (Fee A)', '0962746248', '81', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(67, 'CD099', 'cd099@gmail.com', 'F', '1989-04-22', 2, 7, 'Partime (Fee A)', '0367834803', '822', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(68, 'CD102', 'cd102@gmail.com', 'F', '1989-07-14', 2, 6, 'Fulltime (Fee A)', '0392390889', '672', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(69, 'CD104', 'cd104@gmail.com', 'F', '1992-05-12', 2, 3, 'Fulltime (Fee A)', '0327044115', '381', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(70, 'CD105', 'cd105@gmail.com', 'F', '1995-02-08', 2, 6, 'Fulltime (Fee A)', '0966683840', '823', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(71, 'CD106', 'cd106@gmail.com', 'F', '2004-12-10', 11, 2, 'Fulltime (Fee A)', '0374949546', '824', NULL, 'Hỗ trợ ki ốt từ 14/3/2026', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(72, 'CD107', 'cd107@gmail.com', 'F', '1979-10-07', 2, 6, 'Fulltime (Fee A)', '0982843982', '673', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(73, 'CD109', 'cd109@gmail.com', 'F', '1991-05-02', 2, 2, 'Fulltime (Fee A)', '0948214683', '149', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(74, 'CD112', 'cd112@gmail.com', 'F', '1981-09-16', 2, 2, 'Fulltime (Fee A)', '0986920781', '675', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(75, 'CD115', 'cd115@gmail.com', 'F', '1990-12-13', 2, 7, 'Parttime (Fee A)', '0982734861', '16', NULL, 'Chuyển part time từ 1.4.2025', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(76, 'CD117', 'cd117@gmail.com', 'F', '1985-05-04', 2, 2, 'Fulltime (Fee A)', '0977434890', '676', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(77, 'CD118', 'cd118@gmail.com', 'F', '1990-04-07', 2, 3, 'Fulltime (Fee A)', '0975937492', '374', '2019-01-03', '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(78, 'CD119', 'cd119@gmail.com', 'F', '1986-10-02', 2, 7, 'Partime (Fee A)', '0359554712', '677', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(79, 'CD120', 'cd120@gmail.com', 'F', '1989-08-26', 2, 5, 'Fulltime (Fee A)', '0963686613', '678', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(80, 'CD121', 'cd121@gmail.com', 'F', '1993-03-23', 2, 5, 'Fulltime (Fee A)', '0978496121', '188', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(81, 'CD123', 'cd123@gmail.com', 'F', '1989-01-10', 2, 5, 'Fulltime (Fee A)', '0862282188', '450', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(82, 'CD124', 'cd124@gmail.com', 'F', '1984-12-11', 2, 2, 'Fulltime (Fee A)', '0978496121', '85', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(83, 'CD125', 'cd125@gmail.com', 'F', '1983-09-13', 2, 7, 'Partime (Fee A)', '0981947776', '279', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(84, 'CD126', 'cd126@gmail.com', 'F', '1993-02-15', 2, 5, 'Fulltime (Fee A)', '0376042613', '348', '2019-01-03', '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(85, 'CD127', 'cd127@gmail.com', 'F', '1994-05-17', 2, 5, 'Fulltime (Fee A)', '0384419729', '679', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(86, 'CD128', 'cd128@gmail.com', 'F', '1987-04-23', 2, 5, 'Fulltime (Fee A)', '0983371829', '680', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(87, 'CD133', 'cd133@gmail.com', 'F', '1988-09-08', 2, 4, 'Fulltime (Fee A)', '0979297133', '825', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(88, 'CD134', 'cd134@gmail.com', 'F', '1988-02-02', 2, 7, 'Partime (Fee A)', '0972088047', '246', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(89, 'CD135', 'cd135@gmail.com', 'F', '1993-12-02', 2, 6, 'Fulltime (Fee A)', '0974252417', '314', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(90, 'CD136', 'cd136@gmail.com', 'F', NULL, 2, 3, 'Fulltime (Fee A)', '', '132', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(91, 'CD137', 'cd137@gmail.com', 'F', '1992-02-04', 2, 6, 'Fulltime (Fee A)', '0973685865', '682', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(92, 'CD138', 'cd138@gmail.com', 'F', '1992-06-12', 2, 5, 'Fulltime (Fee A)', '0372133992', '683', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(93, 'CD139', 'cd139@gmail.com', 'F', '1993-10-14', 2, 7, 'Partime (Fee A)', '0358700323', '238', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(94, 'CD140', 'cd140@gmail.com', 'F', '1995-10-10', 2, 5, 'Fulltime (Fee A)', '', '1016', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(95, 'CD141', 'cd141@gmail.com', 'F', '1987-08-14', 2, 5, 'Fulltime (Fee A)', '0977905119', '312', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(96, 'CD143', 'cd143@gmail.com', 'F', '1990-06-26', 2, 5, 'Fulltime (Fee A)', '0973685630', '175', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(97, 'CD144', 'cd144@gmail.com', 'F', '1983-10-31', 2, 7, 'Partime (Fee A)', '0376141263', '183', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(98, 'CD145', 'cd145@gmail.com', 'F', NULL, 2, 3, 'Fulltime (Fee A)', '0979748393', '684', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(99, 'CD147', 'cd147@gmail.com', 'F', '1990-07-18', 2, 4, 'Fulltime (Fee A)', '0812346599', '685', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(100, 'CD151', 'cd151@gmail.com', 'F', '1987-11-16', 2, 5, 'Fulltime (Fee A)', '038452164', '686', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(101, 'CD154', 'cd154@gmail.com', 'F', '1995-09-27', 2, 7, 'Part time (Fee A)', '', '296', NULL, 'Chuyển part time từ 1.11.2022', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(102, 'CD155', 'cd155@gmail.com', 'F', '1983-05-16', 2, 7, 'Partime (Fee A)', '0349510135', '205', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(103, 'CD156', 'cd156@gmail.com', 'F', '2002-05-30', 2, 3, 'Fulltime (Fee A)', '0392951454', '688', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(104, 'CD157', 'cd157@gmail.com', 'F', '1982-02-18', 2, 7, 'Parttime (Fee A)', '0334536175', '195', NULL, 'Chuyển part time từ 1.4.2025', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(105, 'CD159', 'cd159@gmail.com', 'F', '1997-12-07', 2, 3, 'Fulltime (Fee A)', '0337755920', '501', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(106, 'CD160', 'cd160@gmail.com', 'F', '1993-10-05', 2, 3, 'Fulltime (Fee A)', '0374084131', '138', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(107, 'CD163', 'cd163@gmail.com', 'F', '2000-04-13', 2, 5, 'Fulltime (Fee A)', '0373224010', '498', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(108, 'CD164', 'cd164@gmail.com', 'F', NULL, 2, 4, 'Fulltime (Fee A)', '0866415047', '334', NULL, 'Bầu, hỗ trợ nhà hàng', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(109, 'CD166', 'cd166@gmail.com', 'F', '1990-01-16', 2, 5, 'Fulltime (Fee A)', '0988031696', '827', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(110, 'CD167', 'cd167@gmail.com', 'F', '1997-01-15', 2, 3, 'Fulltime (Fee A)', '0967282601', '828', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(111, 'CD169', 'cd169@gmail.com', 'F', '1991-11-22', 2, 5, 'Fulltime (Fee A)', '0985523386', '343', '2019-01-03', '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(112, 'CD170', 'cd170@gmail.com', 'M', '1989-10-19', 2, 3, 'Trainer (Fee A)', '0346038595', '689', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(113, 'CD172', 'cd172@gmail.com', 'F', '1987-08-14', 2, 7, 'Partime (Fee A)', '0366642265', '690', NULL, 'Chuyển parttime từ 1/8/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(114, 'CD173', 'cd173@gmail.com', 'F', '1993-04-09', 2, 7, 'Trainer (Fee A)', '0356070793', '691', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(115, 'CD178', 'cd178@gmail.com', 'F', '1998-08-03', 2, 4, 'Fulltime (Fee A)', '0977957876', '327', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(116, 'CD179', 'cd179@gmail.com', 'F', '1989-02-16', 2, 2, 'Fulltime (Fee A)', '0968693008', '857', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(117, 'CD180', 'cd180@gmail.com', 'F', '1986-11-11', 2, 3, 'Fulltime (Fee A)', '0946741712', '77', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(118, 'CD181', 'cd181@gmail.com', 'F', '1990-04-30', 2, 2, 'Fulltime (Fee A)', '0978334260', '39', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(119, 'CD182', 'cd182@gmail.com', 'F', '1987-09-21', 2, 7, 'Partime (Fee A)', '0395581270', '692', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(120, 'CD183', 'cd183@gmail.com', 'F', '1991-07-03', 2, 5, 'Fulltime (Fee A)', '0975016236', '63', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(121, 'CD184', 'cd184@gmail.com', 'F', NULL, 2, 4, 'Fulltime (Fee A)', '', '101', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(122, 'CD185', 'cd185@gmail.com', 'F', '1999-11-16', 2, 2, 'Fulltime (Fee A)', '', '829', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(123, 'CD187', 'cd187@gmail.com', 'F', '1982-09-22', 2, 2, 'Fulltime (Fee A)', '0396126318', '693', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(124, 'CD189', 'cd189@gmail.com', 'F', '1983-11-01', 2, 6, 'Fulltime (Fee A)', '0336559189', '41', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(125, 'CD190', 'cd190@gmail.com', 'F', '1996-06-25', 2, 4, 'Fulltime (Fee A)', '', '831', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(126, 'CD192', 'cd192@gmail.com', 'F', NULL, 2, 5, 'Fulltime (Fee A)', '', '182', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(127, 'CD193', 'cd193@gmail.com', 'F', NULL, 2, 3, 'Fulltime (Fee A)', '', '155', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(128, 'CD194', 'cd194@gmail.com', 'F', '1986-07-09', 2, 7, 'Partime (Fee A)', '0966989344', '694', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(129, 'CD196', 'cd196@gmail.com', 'F', '1989-10-08', 2, 2, 'Fulltime (Fee A)', '0985862196', '425', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(130, 'CD199', 'cd199@gmail.com', 'F', '1996-03-16', 2, 2, 'Fulltime (Fee A)', '0966990630', '437', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(131, 'CD201', 'cd201@gmail.com', 'F', '1990-10-01', 2, 6, 'Fulltime (Fee A)', '0363232450', '178', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(132, 'CD202', 'cd202@gmail.com', 'F', '1986-02-24', 2, 3, 'Fulltime (Fee A)', '0977692085', '695', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(133, 'CD203', 'cd203@gmail.com', 'F', '1988-10-19', 2, 7, 'Partime (Fee A)', '0928390995', '696', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(134, 'CD205', 'cd205@gmail.com', 'F', '1992-12-14', 2, 3, 'Fulltime (Fee A)', '0522228833', '865', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(135, 'CD206', 'cd206@gmail.com', 'F', '1987-11-17', 2, 2, 'Fulltime (Fee A)', '0315181187', '88', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(136, 'CD208', 'cd208@gmail.com', 'F', '1994-07-21', 2, 4, 'Fulltime (Fee A)', '0946460720', '9', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(137, 'CD210', 'cd210@gmail.com', 'M', '1988-04-24', 2, 4, 'Fulltime (Fee A)', '0982443411', '697', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(138, 'CD212', 'cd212@gmail.com', 'F', '1985-10-19', 2, 6, 'Fulltime (Fee A)', '0367292850', '71', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(139, 'CD214', 'cd214@gmail.com', 'F', '1989-02-13', 2, 7, 'Partime (Fee A)', '0987041760', '375', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(140, 'CD215', 'cd215@gmail.com', 'F', '1992-12-20', 2, 5, 'Trainer (Fee A)', '0865213235', '35', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(141, 'CD216', 'cd216@gmail.com', 'F', '1982-05-04', 2, 4, 'Fulltime (Fee A)', '0988031158', '177', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(142, 'CD217', 'cd217@gmail.com', 'F', '1983-07-04', 2, 6, 'Fulltime (Fee A)', '0367375770', '698', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(143, 'CD218', 'cd218@gmail.com', 'F', '1983-12-14', 2, 6, 'Fulltime (Fee A)', '0986425869', '699', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(144, 'CD219', 'cd219@gmail.com', 'M', '2001-08-18', 2, 4, 'Fulltime (Fee A)', '0337382001', '866', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(145, 'CD221', 'cd221@gmail.com', 'F', '1984-04-30', 2, 7, 'Partime (Fee A)', '0376136675', '151', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(146, 'CD222', 'cd222@gmail.com', 'F', '1984-10-09', 2, 6, 'Fulltime (Fee A)', '0357791445', '74', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(147, 'CD223', 'cd223@gmail.com', 'F', '1982-12-16', 2, 7, 'Parttime (Fee A)', '0973830398', '867', NULL, 'Chuyển part time từ 1.4.2025', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(148, 'CD224', 'cd224@gmail.com', 'F', '1984-11-19', 2, 2, 'Fulltime (Fee A)', '0982019934', '38', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(149, 'CD225', 'cd225@gmail.com', 'F', '1994-05-03', 2, 6, 'Fulltime (Fee A)', '0332826778', '869', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(150, 'CD228', 'cd228@gmail.com', 'F', NULL, 2, 2, 'Fulltime (Fee A)', '', '700', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(151, 'CD230', 'cd230@gmail.com', 'F', '1995-08-06', 2, 4, 'Fulltime (Fee A)', '0966670795', '701', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(152, 'CD231', 'cd231@gmail.com', 'F', NULL, 2, 4, 'Trainer (Fee A)', '0369387293', '434', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(153, 'CD232', 'cd232@gmail.com', 'F', '1994-06-13', 2, 3, 'Fulltime (Fee A)', '0349832493', '855', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(154, 'CD234', 'cd234@gmail.com', 'M', '1984-07-19', 2, 2, 'Fulltime (Fee A)', '0378320372', '702', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(155, 'CD235', 'cd235@gmail.com', 'F', '2000-06-01', 2, 4, 'Fulltime (Fee A)', '0971690863', '870', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(156, 'CD236', 'cd236@gmail.com', 'F', '1993-09-20', 2, 3, 'Fulltime (Fee A)', '0982412715', '331', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(157, 'CD239', 'cd239@gmail.com', 'F', '1987-03-02', 2, 7, 'Partime (Fee A)', '0988890069', '198', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(158, 'CD240', 'cd240@gmail.com', 'F', '1991-11-04', 2, 6, 'Fulltime (Fee A)', '0989428471', '80', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(159, 'CD242', 'cd242@gmail.com', 'F', '1992-07-09', 2, 6, 'Fulltime (Fee A)', '0988289823', '703', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(160, 'CD243', 'cd243@gmail.com', 'M', '1990-11-07', 2, 3, 'Fulltime (Fee A)', '0362768435', '852', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(161, 'CD245', 'cd245@gmail.com', 'F', '1984-09-14', 2, 7, 'Parttime (Fee A)', '0338388355', '704', NULL, 'Chuyển part time từ 1.4.2025', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(162, 'CD246', 'cd246@gmail.com', 'F', '1989-08-03', 2, 3, 'Fulltime (Fee A)', '0976696948', '366', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(163, 'CD248', 'cd248@gmail.com', 'M', '1997-11-28', 2, 4, 'Fulltime (Fee A)', '0961550163', '854', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(164, 'CD251', 'cd251@gmail.com', 'F', '1995-11-19', 2, 5, 'Fulltime (Fee A)', '0379463805', '438', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(165, 'CD252', 'cd252@gmail.com', 'M', '1989-06-28', 2, 6, 'Fulltime (Fee A)', '0332585101', '292', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(166, 'CD255', 'cd255@gmail.com', 'M', '1991-06-16', 2, 5, 'Fulltime (Fee A)', '0974216491', '853', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(167, 'CD468', 'cd256@gmail.com', 'F', '1995-09-06', 2, 4, 'Fulltime (Fee A)', '', '871', NULL, 'Đổi từ số 256 sang 468 từ 24/10', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(168, 'CD257', 'cd257@gmail.com', 'M', '1987-07-02', 2, 2, 'Fulltime (Fee A)', '0965469241', '114', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(169, 'huutuank23tin', 'huutuank23tin@gmail.com', 'M', '1994-05-02', 1, 0, '', '', '99999', '2025-05-25', '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 13:08:49'),
(170, 'CD258', 'cd258@gmail.com', 'F', '1993-08-07', 2, 5, 'Fulltime (Fee A)', '', '859', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(171, 'CD259', 'cd259@gmail.com', 'F', '1993-07-09', 2, 4, 'Fulltime (Fee A)', '', '321', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(172, 'CD260', 'cd260@gmail.com', 'F', '1994-04-25', 2, 7, 'Part time (Fee A)', '0964432990', '44', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(173, 'CD261', 'cd261@gmail.com', 'M', '1994-01-25', 2, 3, 'Fulltime (Fee A)', '0965841994', '60', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(174, 'CD262', 'cd262@gmail.com', 'F', '2002-09-06', 2, 3, 'Fulltime (Fee A)', '0339911253', '835', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(175, 'CD264', 'cd264@gmail.com', 'M', '1993-07-25', 2, 2, 'Fulltime (Fee A)', '0989067244', '706', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(176, 'CD265', 'cd265@gmail.com', 'F', '1992-06-20', 2, 7, 'Parttime (Fee A)', '', '707', NULL, 'Chuyển parttime từ 1/8/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(177, 'CD266', 'cd266@gmail.com', 'F', '1992-02-23', 2, 7, 'Partime (Fee A)', '0979107100', '354', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(178, 'CD267', 'cd267@gmail.com', 'M', '1993-01-15', 2, 6, 'Fulltime (Fee A)', '0372193116', '30', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(179, 'CD268', 'cd268@gmail.com', 'M', '1991-08-23', 2, 5, 'Fulltime (Fee A)', '', '288', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(180, 'CD269', 'cd269@gmail.com', 'F', '1988-07-11', 2, 7, 'Partime (Fee A)', '0914424913', '836', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(181, 'CD271', 'cd271@gmail.com', 'F', '1982-12-16', 2, 6, 'Fulltime (Fee A)', '0985956130', '709', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(182, 'CD273', 'cd273@gmail.com', 'F', '1987-02-07', 2, 2, 'Fulltime (Fee A)', '0823433687', '350', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(183, 'CD275', 'cd275@gmail.com', 'F', '1990-12-17', 2, 2, 'Fulltime (Fee A)', '0965262031', '837', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(184, 'CD276', 'cd276@gmail.com', 'F', '1989-08-24', 2, 2, 'Fulltime (Fee A)', '0989482365', '838', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(185, 'CD277', 'cd277@gmail.com', 'F', '1988-11-19', 2, 3, 'Fulltime (Fee A)', '0985956130', '181', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(186, 'CD278', 'cd278@gmail.com', 'F', '1988-03-06', 2, 3, 'Fulltime (Fee A)', '0986915297', '56', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(187, 'CD279', 'cd279@gmail.com', 'F', '1988-11-06', 2, 3, 'Fulltime (Fee A)', '0985234262', '83', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(188, 'CD280', 'cd280@gmail.com', 'F', '1992-06-17', 2, 5, 'Fulltime (Fee A)', '0915167307', '133', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(189, 'CD283', 'cd283@gmail.com', 'F', '1988-05-01', 2, 5, 'Fulltime (Fee A)', '0987045063', '32', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(190, 'CD284', 'cd284@gmail.com', 'F', '1999-12-31', 2, 5, 'Fulltime (Fee A)', '0962479353', '461', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(191, 'CD285', 'cd285@gmail.com', 'F', '1999-11-03', 2, 7, 'Partime (Fee A)', '', '872', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(192, 'CD286', 'cd286@gmail.com', 'F', '1984-11-10', 2, 7, 'Partime (Fee A)', '0359678965', '130', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(193, 'CD287', 'cd287@gmail.com', 'F', '1996-03-02', 2, 5, 'Fulltime (Fee A)', '0971842541', '362', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(194, 'CD288', 'cd288@gmail.com', 'F', '1986-02-13', 2, 6, 'Fulltime (Fee A)', '0976255080', '51', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(195, 'CD289', 'cd289@gmail.com', 'F', '1986-07-25', 2, 6, 'Fulltime (Fee A)', '0982653294', '19', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(196, 'CD290', 'cd290@gmail.com', 'M', '1996-02-29', 2, 6, 'Fulltime (Fee A)', '0398776747', '839', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(197, 'CD293', 'cd293@gmail.com', 'F', NULL, 11, 5, 'Fulltime (Fee A)', '0345660386', '433', NULL, 'Hỗ trợ nhà hàng từ 1/12/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(198, 'CD294', 'cd294@gmail.com', 'F', '1999-02-03', 2, 5, 'Fulltime (Fee A)', '0986230529', '840', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(199, 'CD295', 'cd295@gmail.com', 'F', '1997-09-17', 2, 4, 'Fulltime (Fee A)', '0336213918', '710', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(200, 'CD296', 'cd296@gmail.com', 'F', NULL, 2, 6, 'Fulltime (Fee A)', '0358953280', '463', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(201, 'CD298', 'cd298@gmail.com', 'F', '1991-11-14', 2, 3, 'Fulltime (Fee A)', '0394373078', '711', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(202, 'CD299', 'cd299@gmail.com', 'F', NULL, 2, 6, 'Fulltime (Fee A)', '0978329354', '384', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(203, 'CD303', 'cd303@gmail.com', 'F', '1993-01-05', 2, 6, 'Fulltime (Fee A)', '0389223696', '712', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(204, 'CD305', 'cd305@gmail.com', 'F', '1997-10-10', 2, 3, 'Fulltime (Fee A)', '0968366348', '713', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(205, 'CD307', 'cd307@gmail.com', 'F', '1980-08-17', 2, 2, 'Fulltime (Fee A)', '0921088808', '714', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(206, 'CD309', 'cd309@gmail.com', 'F', '1984-04-30', 2, 7, 'Parttime (Fee A)', '0968940566', '843', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(207, 'CD310', 'cd310@gmail.com', 'M', '1992-08-13', 2, 5, 'Fulltime (Fee A)', '0976214886', '206', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(208, 'CD311', 'cd311@gmail.com', 'F', '1986-07-04', 2, 6, 'Fulltime (Fee A)', '0338077472', '186', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(209, 'CD312', 'cd312@gmail.com', 'F', NULL, 2, 2, 'Fulltime (Fee A)', '', '715', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(210, 'CD313', 'cd313@gmail.com', 'F', '1989-12-14', 2, 7, 'Parttime (Fee A)', '0976182056', '173', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(211, 'CD316', 'cd316@gmail.com', 'F', NULL, 2, 3, 'Fulltime (Fee A)', '', '48', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(212, 'CD317', 'cd317@gmail.com', 'F', '1986-05-15', 2, 5, 'Fulltime (Fee A)', '0337107387', '295', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(213, 'CD318', 'cd318@gmail.com', 'M', '2002-08-27', 2, 4, 'Fulltime (Fee A)', '0963399879', '844', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(214, 'CD320', 'cd320@gmail.com', 'F', '2000-01-19', 2, 2, 'Fulltime (Fee A)', '0982705548', '412', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(215, 'CD321', 'cd321@gmail.com', 'F', '1995-11-05', 2, 4, 'Fulltime (Fee A)', '0373374459', '322', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(216, 'CD322', 'cd322@gmail.com', 'F', '1990-06-25', 2, 4, 'Fulltime (Fee A)', '0967497028', '716', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(217, 'CD327', 'cd327@gmail.com', 'F', '1994-12-15', 2, 4, 'Fulltime (Fee A)', '0984585711', '717', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(218, 'CD328', 'cd328@gmail.com', 'F', NULL, 2, 5, 'Fulltime (Fee A)', '0376587068', '378', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(219, 'CD330', 'cd330@gmail.com', 'F', '2002-11-16', 2, 3, 'Fulltime (Fee A)', '0876068386', '445', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(220, 'CD331', 'cd331@gmail.com', 'F', '1990-08-06', 2, 6, 'Fulltime (Fee A)', '0383612507', '18', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(221, 'CD332', 'cd332@gmail.com', 'F', '1986-06-12', 2, 2, 'Fulltime (Fee A)', '0987048056', '89', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(222, 'CD334', 'cd334@gmail.com', 'F', NULL, 2, 4, 'Fulltime (Fee A)', '0345147830', '413', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(223, 'CD335', 'cd335@gmail.com', 'F', '1993-02-02', 2, 6, 'Fulltime (Fee A)', '0368629934', '13', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(224, 'CD336', 'cd336@gmail.com', 'F', '1983-04-25', 2, 7, 'Partime (Fee A)', '0342278935', '156', NULL, 'Chuyển parttime từ 1/8/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(225, 'CD337', 'cd337@gmail.com', 'F', '1995-11-29', 2, 2, 'Fulltime (Fee A)', '0985142594', '10', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(226, 'CD338', 'cd338@gmail.com', 'F', '1991-11-20', 2, 3, 'Fulltime (Fee A)', '0964580445', '126', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(227, 'CD340', 'cd340@gmail.com', 'F', '1988-05-18', 2, 3, 'Fulltime (Fee A)', '0975353473', '11', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(228, 'CD341', 'cd341@gmail.com', 'F', '1996-01-19', 2, 5, 'Fulltime (Fee A)', '0333322771', '24', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(229, 'CD345', 'cd345@gmail.com', 'F', '1996-06-19', 2, 2, 'Fulltime (Fee A)', '0362603811', '337', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(230, 'CD347', 'cd347@gmail.com', 'F', '2003-03-05', 2, 7, 'Partime (Fee A)', '0399662201', '845', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(231, 'CD351', 'cd351@gmail.com', 'F', '2002-08-11', 2, 5, 'Fulltime (Fee A)', '0386447226', '719', NULL, 'Bầu, hỗ trợ nhà hàng', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(232, 'CD355', 'cd355@gmail.com', 'F', NULL, 11, 2, 'Fulltime (Fee A)', '', '335', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(233, 'CD356', 'cd356@gmail.com', 'M', '1987-04-03', 2, 3, 'Fulltime (Fee A)', '0969161585', '720', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(234, 'CD358', 'cd358@gmail.com', 'F', '1993-03-02', 2, 7, 'Partime (Fee A)', '0342464266', '483', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(235, 'CD359', 'cd359@gmail.com', 'F', '1987-05-24', 2, 7, 'Partime (Fee A)', '0979534896', '46', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(236, 'CD360', 'cd360@gmail.com', 'M', '1996-08-14', 2, 7, 'Partime (Fee A)', '0373285868', '846', NULL, 'Chuyển partime tư 1/8/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(237, 'CD361', 'cd361@gmail.com', 'F', '2004-07-23', 2, 2, 'Fulltime (Fee A)', '0395444764', '470', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(238, 'CD363', 'cd363@gmail.com', 'F', '1995-03-12', 2, 7, 'Partime (Fee A)', '0947317333', '468', NULL, 'Chuyển partime từ 1/8/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(239, 'CD364', 'cd364@gmail.com', 'F', '1996-05-01', 2, 6, 'Fulltime (Fee A)', '0332792820', '484', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(240, 'CD365', 'cd365@gmail.com', 'F', '1996-07-15', 2, 5, 'Fulltime (Fee A)', '0984479996', '396', '2019-03-31', '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(241, 'CD366', 'cd366@gmail.com', 'F', '2004-08-08', 11, 3, 'Fulltime (Fee A)', '0337877514', '485', NULL, 'Bầu, hỗ trợ nhà hàng', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(242, 'CD367', 'cd367@gmail.com', 'F', NULL, 2, 5, 'Fulltime (Fee A)', '0965037993', '352', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(243, 'CD368', 'cd368@gmail.com', 'F', '1990-02-17', 2, 6, 'Fulltime (Fee A)', '0969566831', '20', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(244, 'CD372', 'cd372@gmail.com', 'F', '2001-09-28', 2, 5, 'Fulltime (Fee A)', '0966378478', '858', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(245, 'CD373', 'cd373@gmail.com', 'M', '1993-08-05', 2, 5, 'Fulltime (Fee A)', '0374069969', '847', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(246, 'CD378', 'cd378@gmail.com', 'M', NULL, 2, 2, 'Fulltime (Fee A)', '0369199188', '721', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(247, 'CD383', 'cd383@gmail.com', 'F', '1988-07-09', 2, 7, 'Parttime (Fee A)', '0989909708', '435', NULL, 'Chuyển part time từ 1.4.2025', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(248, 'CD385', 'cd385@gmail.com', 'M', '1994-03-21', 2, 4, 'Fulltime (Fee A)', '0818142612', '848', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(249, 'CD386', 'cd386@gmail.com', 'M', '1993-06-02', 2, 5, 'Fulltime (Fee A)', '0989146647', '418', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(250, 'CD387', 'cd387@gmail.com', 'F', '1997-04-15', 2, 7, 'Partime (Fee A)', '0986141861', '1', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(251, 'CD388', 'cd388@gmail.com', 'F', '1991-08-26', 2, 7, 'Partime (Fee A)', '0388251629', '270', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(252, 'Nguyễn', 'lamnv@vinades.vn', 'M', '1982-05-04', 1, 2, '', '0868378653', '10029', '2025-05-26', '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(253, 'CD390', 'cd390@gmail.com', 'F', '2002-10-24', 2, 5, 'Fulltime (Fee A)', '0362728421', '443', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(254, 'CD391', 'cd391@gmail.com', 'F', '1992-12-01', 2, 4, 'Fulltime (Fee A)', '', '394', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(255, 'CD392', 'cd392@gmail.com', 'F', '1987-02-07', 2, 6, 'Fulltime (Fee A)', '0971740287', '467', '2019-11-24', '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(256, 'CD393', 'cd393@gmail.com', 'F', '1990-06-21', 2, 4, 'Fulltime (Fee A)', '0987048131', '722', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(257, 'CD395', 'cd395@gmail.com', 'F', '1996-07-06', 2, 6, 'Fulltime (Fee A)', '0986037620', '383', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(258, 'CD398', 'cd398@gmail.com', 'F', '1996-04-21', 2, 3, 'Fulltime (Fee A)', '0941263678', '360', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(259, 'CD399', 'cd399@gmail.com', 'F', NULL, 2, 2, 'Fulltime (Fee A)', '0389050267', '411', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(260, 'CD402', 'cd402@gmail.com', 'F', '1989-11-14', 2, 2, 'Fulltime (Fee A)', '0367657336', '340', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(261, 'CD405', 'cd405@gmail.com', 'F', '1990-01-16', 2, 6, 'Fulltime (Fee A)', '0965953698', '486', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(262, 'CD406', 'cd406@gmail.com', 'F', '1989-02-13', 2, 4, 'Fulltime (Fee A)', '0989905265', '329', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(263, 'CD418', 'cd418@gmail.com', 'M', '1998-01-02', 2, 3, 'Fulltime (Fee A)', '0964217100', '492', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(264, 'CD419', 'cd419@gmail.com', 'M', '2001-02-15', 2, 4, 'Fulltime (Fee A)', '0393331602', '423', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(265, 'CD425', 'cd425@gmail.com', 'M', '1986-10-01', 2, 5, 'Fulltime (Fee A)', '0368166686', '849', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(266, 'CD433', 'cd433@gmail.com', 'M', NULL, 2, 5, 'Fulltime (Fee A)', '0899898688', '458', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(267, 'CD436', 'cd436@gmail.com', 'F', '1996-11-12', 2, 3, 'Fulltime (Fee A)', '0987053206', '723', NULL, 'Thai sản', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(268, 'CD438', 'cd438@gmail.com', 'F', '2000-01-10', 2, 3, 'Fulltime (Fee A)', '0971781190', '358', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(269, 'CD456', 'cd456@gmail.com', 'F', '1996-09-05', 2, 5, 'Fulltime (Fee A)', '0395794566', '436', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(270, 'CD458', 'cd458@gmail.com', 'F', '1991-03-05', 2, 6, 'Fulltime (Fee A)', '0389160385', '339', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(271, 'CD460', 'cd460@gmail.com', 'F', '1992-07-28', 11, 4, 'Fulltime (Fee A)', '0869948882', '455', NULL, 'Chuyển NH từ 1/3/2026', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(272, 'CD462', 'cd462@gmail.com', 'F', '1995-01-22', 2, 3, 'Fulltime (Fee A)', '', '317', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(273, 'CD463', 'cd463@gmail.com', 'F', '1990-11-16', 2, 4, 'Fulltime (Fee A)', '', '410', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(274, 'CD465', 'cd465@gmail.com', 'M', '1985-02-16', 2, 6, 'Fulltime (Fee A)', '0899105016', '850', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(275, 'CD467', 'cd467@gmail.com', 'F', '2001-09-15', 2, 3, 'Fulltime (Fee A)', '0326069353', '328', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(276, 'CD469', 'cd469@gmail.com', 'F', '1995-01-03', 2, 2, 'Fulltime (Fee A)', '0898097088', '464', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(277, 'CD483', 'cd483@gmail.com', 'F', '2000-06-09', 2, 5, 'Fulltime (Fee A)', '0971897029', '395', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(278, 'CD492', 'cd492@gmail.com', 'F', '2004-08-22', 2, 2, 'Fulltime (Fee A)', '0382668164', '446', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(279, 'CD494', 'cd494@gmail.com', 'F', '1992-02-01', 2, 5, 'Fulltime (Fee A)', '03960011750', '319', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(280, 'CD499', 'cd499@gmail.com', 'F', '2001-11-21', 2, 6, 'Fulltime (Fee A)', '0399812335', '851', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(281, 'CD535', 'cd535@gmail.com', 'M', '2001-05-10', 2, 5, 'Fulltime (Fee A)', '0364865928', '489', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(282, 'CD555', 'cd555@gmail.com', 'F', '1996-07-03', 2, 4, 'Fulltime (Fee A)', '0989391780', '390', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(283, 'CD559', 'cd559@gmail.com', 'F', '1997-08-24', 2, 3, 'Fulltime (Fee A)', '0336082559', '363', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(284, 'CD561', 'cd561@gmail.com', 'F', '1992-08-10', 2, 4, 'Fulltime (Fee A)', '0971577860', '414', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(285, 'CD565', 'cd565@gmail.com', 'F', '1995-09-09', 2, 4, 'Fulltime (Fee A)', '0975236191', '380', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(286, 'CD567', 'cd567@gmail.com', 'F', '1995-09-30', 2, 4, 'Fulltime (Fee A)', '0983493823', '460', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(287, 'CD568', 'cd568@gmail.com', 'F', '1991-09-01', 2, 4, 'Fulltime (Fee A)', '0985414837', '332', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(288, 'CD569', 'cd569@gmail.com', 'F', '1991-10-02', 2, 6, 'Fulltime (Fee A)', '', '389', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(289, 'CD585', 'cd585@gmail.com', 'F', '1991-04-02', 2, 7, 'Partime (Fee A)', '', '1017', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23');
INSERT INTO `hrm_employee_profiles` (`user_id`, `employee_code`, `email`, `gender`, `birthday`, `department_id`, `group_id`, `position`, `phone`, `mcc_id`, `starting_date`, `notes`, `work_history`, `add_to_mcc_devices`, `sync_to_mcc`, `mcc_device_ids`, `created_at`, `updated_at`) VALUES
(290, 'CD587', 'cd587@gmail.com', 'F', '1989-09-08', 2, 3, 'Fulltime (Fee A)', '0973959285', '476', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(291, 'CD588', 'cd588@gmail.com', 'F', '1995-08-20', 2, 4, 'Fulltime (Fee A)', '0338290579', '330', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(292, 'CD589', 'cd589@gmail.com', 'F', '2025-05-01', 2, 2, 'Fulltime (Fee A)', '0981766511', '481', '2025-05-19', '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(293, 'test112', 'test@gmail.com', 'M', '2012-02-29', 1, 0, 'Fulltime', '1255145', '', '2025-05-06', 'test222', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 13:08:49'),
(294, 'XD110', 'xd110@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(295, 'XD112', 'xd112@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(296, 'XD113', 'xd113@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(297, 'XD115', 'xd115@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(298, 'XD116', 'xd116@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(299, 'XD118', 'xd118@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(300, 'XD119', 'xd119@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(301, 'XD120', 'xd120@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(302, 'XD121', 'xd121@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(303, 'XD122', 'xd122@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(304, 'XD123', 'xd123@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(305, 'XD125', 'xd125@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(306, 'XD126', 'xd126@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(307, 'XD128', 'xd128@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(308, 'XD129', 'xd129@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(309, 'XD130', 'xd130@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(310, 'XD131', 'xd131@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(311, 'XD132', 'xd132@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(312, 'XD133', 'xd133@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(313, 'XD135', 'xd135@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(314, 'XD136', 'xd136@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(315, 'XD138', 'xd138@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(316, 'XD139', 'xd139@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(317, 'XD150', 'xd150@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(318, 'XD151', 'xd151@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(319, 'XD152', 'xd152@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(320, 'XD153', 'xd153@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(321, 'XD155', 'xd155@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(322, 'XD156', 'xd156@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(323, 'XD158', 'xd158@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(324, 'XD159', 'xd159@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(325, 'XD160', 'xd160@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(326, 'XD161', 'xd161@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(327, 'XD233', 'xd233@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(328, 'XD256', 'xd256@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(329, 'XD259', 'xd259@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(330, 'XD260', 'xd260@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(331, 'XD261', 'xd261@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(332, 'XD262', 'xd262@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(333, 'XD263', 'xd2633@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(334, 'XD265', 'xd265@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(335, 'XD266', 'xd266@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(336, 'XD268', 'xd268@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(337, 'XD269', 'xd269@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(338, 'XD285', 'xd285@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(339, 'XD286', 'xd286@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(340, 'XD320', 'xd320@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(341, 'XD321', 'xd321@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(342, 'XD322', 'xd322@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(343, 'XD323', 'xd323@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(344, 'XD324', 'xd324@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(345, 'XD326', 'xd326@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(346, 'XD329', 'xd329@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(347, 'XD330', 'xd330@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(348, 'XD331', 'xd331@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(349, 'XD355', 'xd355@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(350, 'XD523', 'xd523@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(351, 'XD525', 'xd525@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(352, 'XD526', 'xd526@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(353, 'XD528', 'xd528@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(354, 'XD529', 'xd529@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(355, 'XD530', 'xd530@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(356, 'XD531', 'xd531@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(357, 'XD532', 'xd532@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(358, 'XD533', 'xd533@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(359, 'XD536', 'xd536@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(360, 'XD538', 'xd538@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(361, 'XD539', 'xd539@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(362, 'XD601', 'xd601@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(363, 'XD602', 'xd602@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(364, 'XD603', 'xd603@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(365, 'XD605', 'xd605@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(366, 'XD606', 'xd606@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(367, 'XD652', 'xd652@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(368, 'XD666', 'xd666@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(369, 'XD888', 'xd888@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(370, 'XD999', 'xd999@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(371, 'XD2222', 'xd2222@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(372, 'XD3333', 'xd3333@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(373, 'XD166', 'xd166@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(374, 'XD6888', 'xd6888@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(375, 'XD22222', 'xd22222@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(376, 'XD000', 'xd000@gmail.com', 'F', '1981-05-13', 3, 8, '', '', '', NULL, 'Xe đỏ sếp sử dụng', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(377, 'XD88888', 'xd88888@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(378, 'XD336', 'xd336@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(379, 'XD518', 'xd518@gmail.com', 'F', NULL, 3, 11, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(380, 'XD519', 'xd519@gmail.com', 'F', NULL, 3, 11, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(381, 'XD520', 'xd520@gmail.com', 'F', NULL, 3, 11, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(382, 'XD521', 'xd521@gmail.com', 'F', NULL, 3, 11, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(383, 'XD522', 'xd522@gmail.com', 'F', NULL, 3, 11, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(384, 'XD611', 'xd611@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(385, 'XD013', 'xd013@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(386, 'XD612', 'xd612@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(387, 'XD615', 'xd615@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(388, 'XD629', 'xd629@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(389, 'XD618', 'xd618@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(390, 'XD619', 'xd619@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(391, 'XD620', 'xd620@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(392, 'XD622', 'xd622@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(393, 'XD001', 'xd001@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(394, 'XD002', 'xd002@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(395, 'XD003', 'xd003@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(396, 'XD008', 'xd008@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(397, 'XD010', 'xd010@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(398, 'XD011', 'xd011@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(399, 'XD012', 'xd012@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(400, 'XD015', 'xd015@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(401, 'XD016', 'xd016@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(402, 'XD018', 'xd018@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(403, 'XD019', 'xd019@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(404, 'XD020', 'xd020@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(405, 'XD021', 'xd021@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(406, 'XD022', 'xd022@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(407, 'XD006', 'xd006@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(408, 'XD023', 'xd23@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(409, 'XD025', 'xd025@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(410, 'XD026', 'xd026@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(411, 'XD028', 'xd028@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(412, 'XD029', 'xd029@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(413, 'XD031', 'xd031@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(414, 'XD032', 'xd032@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(415, 'XD034', 'xd034@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(416, 'XD035', 'xd035@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(417, 'XD037', 'xd037@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(418, 'XD038', 'xd038@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(419, 'XD039', 'xd039@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(420, 'XD041', 'xd041@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(421, 'XD046', 'xd046@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(422, 'XD050', 'xd050@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(423, 'XD052', 'xd052@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(424, 'XD055', 'xd055@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(425, 'XD056', 'xd056@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(426, 'XD058', 'xd058@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(427, 'XD059', 'xd059@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(428, 'XD060', 'xd060@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(429, 'XD061', 'xd061@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(430, 'XD062', 'xd062@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(431, 'XD063', 'xd063@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(432, 'XD064', 'xd064@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(433, 'XD065', 'xd065@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(434, 'XD066', 'xd066@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(435, 'XD068', 'xd068@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(436, 'XD069', 'xd069@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(437, 'XD081', 'xd081@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(438, 'XD082', 'xd082@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(439, 'XD083', 'xd083@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(440, 'XD085', 'xd085@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(441, 'XD086', 'xd086@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(442, 'XD087', 'xd087@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(443, 'XD088', 'xd088@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(444, 'XD089', 'xd089@gmail.com', 'F', NULL, 3, 9, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(445, 'XD090', 'xd090@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(446, 'XD091', 'xd091@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(447, 'XD093', 'xd093@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(448, 'XD096', 'xd096@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(449, 'XD098', 'xd098@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(450, 'XD099', 'xd099@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(451, 'XD100', 'xd100@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(452, 'XD102', 'xd102@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(453, 'XD103', 'xd103@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(454, 'XD104', 'xd104@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(455, 'XD105', 'xd105@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(456, 'XD106', 'xd106@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(457, 'XD108', 'xd108@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(458, 'XD109', 'xd109@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(459, 'XD191', 'xd191@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(460, 'XD211', 'xd211@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(461, 'XD218', 'xd218@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(462, 'XD220', 'xd220@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(463, 'XD221', 'xd221@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(464, 'XD223', 'xd223@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(465, 'XD225', 'xd225@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(466, 'XD226', 'xd226@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(467, 'XD228', 'xd228@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(468, 'XD229', 'xd229@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(469, 'XD230', 'xd230@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(470, 'XD231', 'xd231@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(471, 'XD232', 'xd232@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(472, 'XD235', 'xd235@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(473, 'XD005', 'xd005@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(474, 'XD299', 'xd299@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(475, 'XD300', 'xd300@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(476, 'XD302', 'xd302@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(477, 'XD310', 'xd310@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(478, 'XD311', 'xd311@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(479, 'XD333', 'xd333@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(480, 'XD335', 'xd335@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(481, 'XD339', 'xd339@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(482, 'XD359', 'xd359@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(483, 'XD360', 'xd360@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(484, 'XD361', 'xd361@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(485, 'XD362', 'xd362@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(486, 'XD363', 'xd363@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(487, 'XD364', 'xd364@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(488, 'XD365', 'xd365@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(489, 'XD366', 'xd366@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(490, 'XD368', 'xd368@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(491, 'XD398', 'xd398@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(492, 'XD500', 'xd500@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(493, 'XD501', 'xd501@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(494, 'XD502', 'xd502@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(495, 'XD503', 'xd503@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(496, 'XD505', 'xd505@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(497, 'XD506', 'xd506@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(498, 'XD509', 'xd509@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(499, 'XD510', 'xd510@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(500, 'XD512', 'xd512@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(501, 'XD513', 'xd513@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(502, 'XD515', 'xd515@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(503, 'XD516', 'xd516@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(504, 'XD553', 'xd553@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(505, 'XD600', 'xd600@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(506, 'XD9999', 'xd9999@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(507, 'XD092', 'xd092@gmail.com', 'F', NULL, 3, 10, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(508, 'XD192', 'xd192@gmail.com', 'F', NULL, 3, 8, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(509, 'BD_SR888_1', 'sr888_1@gmail.com', 'F', '1978-05-02', 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(510, 'BD_SR888_2', 'sr888_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(511, 'BD_SR525', 'sr525@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(512, 'BD_SR370', 'bd_sr370@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(513, 'BD_GP400', 'bd_gp400@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(514, 'BD_3250_2', 'bd_3250_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(515, 'BD_MG70_STS27', 'bd_mg70_sts27@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(516, 'BD_TR3', 'bd_tr3@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(517, 'BD_LM535E', 'bd_lm535e@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(518, 'BD_LM526', 'lm526@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(519, 'BD_1250', 'bd_1250@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(520, 'BD_1750', 'bd_1750@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(521, 'BD_DS_175', 'bd_ds_175@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(522, 'BD_TE_44912', 'bd_te_44912@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(523, 'BD_TRUCUT', 'bd_trucut@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(524, 'BD_RYAN', 'bd_ryan@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(525, 'BD_MANTAWAY', 'bd_mantaway@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(526, 'BD_648', 'bd_648@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(527, 'BD_846', 'bd_846@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(528, 'METE_R_MATIC_1', 'mete_r_matic_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(529, 'BD_M_4BS_2', 'bd_m_4bs_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(530, 'BD_1200A', 'bd_1200a@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(531, 'BD_XM1', 'bd_xm1@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(532, 'BD_XM2', 'bd_xm2@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(533, 'BD_XM3', 'bd_xm3@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(534, 'BD_XM4', 'bd_xm4@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(535, 'BD_XM5', 'bd_xm5@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(536, 'BD_XM6', 'bd_xm6@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(537, 'BD_XM7', 'bd_xm7@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(538, 'BD_XRP1', 'bd_xrp1@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(539, 'BD_XRP2', 'bd_xrp2@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(540, 'BD_XRP3', 'bd_xrp3@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(541, 'BD_XRP4', 'bd_xrp4@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(542, 'BD_TE44701', 'bd_te44701@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(543, 'BD_500', 'bd_500@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(544, 'BD_365_1', 'bd_365_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(545, 'BD_365_2', 'bd_365_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(546, 'BD_UA004G', 'bd_ua004g@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(547, 'BD_FLEX2120_1', 'bd_flex2120_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(548, 'BD_FLEX2120_2', 'bd_flex2120_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(549, 'BD_FLEX2120_3', 'bd_flex2120@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(550, 'BD_FLEX2120_4', 'bd_flex2120_4@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(551, 'BD_FLEX2120_5', 'bd_flex2120_5@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(552, 'BD_FLEX21_3', 'bd_flex21_3@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(553, 'BD_FLEX21_4', 'bd_flex21_4@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(554, 'BD_FLEX21_5', 'bd_flex21_5@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(555, 'BD_SHIBAURA_1', 'bd_shibaura_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(556, 'BD_SHIBAURA_2', 'bd_shibaura_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(557, 'BD_SHIBAURA_3', 'bd_shibaura_3@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(558, 'BD_SHIBAURA_4', 'bd_shibaura_4@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(559, 'BD_SHIBAURA_5', 'bd_shibaura_5@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(560, 'BD_SHIBAURA_6', 'bd_shibaura_6@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(561, 'BD_SHIBAURA_7', 'bd_shibaura_7@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(562, 'BD_SHIBAURA_8', 'bd_shibaura_8@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(563, 'BD_SHIBAURA_9', 'bd_shibaura_9@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(564, 'BD_TSUCHIYA_1', 'bd_tsuchiya_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(565, 'BD_TSUCHIYA_2', 'bd_tsuchiya_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(566, 'BD_BHX2500', 'bd_bhx2500@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(567, 'BD_EB7660TH_1', 'bd_eb7660th_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(568, 'BD_EB7660TH_2', 'bd_eb7660th_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(569, 'BD_570BTS_1', 'bd_570bts_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(570, 'BD_570BTS_2', 'bd_570bts_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(571, 'BD_570BTS_3', 'bd_570bts_3@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(572, 'BD_570BTS_4', 'bd_570bts_4@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(573, 'BD_570BTS_5', 'bd_570bts_5@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(574, 'BD_570BTS_6', 'bd_570bts_6@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(575, 'BD_TORO', 'bd_toro@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(576, 'BD_CONECO', 'bd_coneco@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(577, 'BD_ALLEN_1', 'bd_allen_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(578, 'BD_ALLEN_2', 'bd_allen_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(579, 'BD_ALLEN_3', 'bd_allen_3@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(580, 'BD_ALLEN_4', 'bd_allen_4@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(581, 'BD_ALLEN_5', 'bd_allen_5@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(582, 'BD_ALLEN_6', 'bd_allen_6@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(583, 'BD_KEENG_1', 'bd_keeng_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(584, 'BD_KEENG_2', 'bd_keeng_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(585, 'BD_KEENG_3', 'bd_keeng_3@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(586, 'BD_KEENG_4', 'bd_keeng_4@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(587, 'BD_KEENG_5', 'bd_keeng_5@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(588, 'BD_KEENG_6', 'bd_keeng_6@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(589, 'BD_KEENG_7', 'bd_keeng_7@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(590, 'BD_KEENG_8', 'bd_keeng_8@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(591, 'BD_KEENG_9', 'bd_keeng_9@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(592, 'BD_KEENG_10', 'bd_keeng_10@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(593, 'BD_KEENG_11', 'bd_keeng_11@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(594, 'BD_KEENG_12', 'bd_keeng_12@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(595, 'BD_KEENG_13', 'bd_keeng_13@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(596, 'BD_KEENG_14', 'bd_keeng_14@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(597, 'BD_KEENG_15', 'bd_keeng_15@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(598, 'BD_KEENG_16', 'bd_keeng_16@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(599, 'BD_KEENG_17', 'bd_keeng_17@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(600, 'BD_KEENG_18', 'bd_keeng_18@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(601, 'BD_88C_16193', 'bd_88c_16193@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(602, 'BD_88C_28785', 'bd_88c_28785@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(603, 'BD_D22F', 'bd_d22f@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(604, 'BD_L5018', 'bd_l5018@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(605, 'BD_CL504', 'bd_cl504@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(606, 'BD_TN55', 'bd_tn55@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(607, 'BD_RX302', 'bd_rx302@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(608, 'BD_LT200', 'bd_lt200@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(609, 'BD_SMZ95', 'bd_smz95@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(610, 'BD_HAN', 'bd_han@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(611, 'BD_MCB350', 'bd_mcb350@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(612, 'BD_MAI - ĐIEN', 'bd_mai@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(613, 'BD_VIT', 'bd_vit@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(614, 'BD_NEN_KHI', 'bd_nen_khi@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(615, 'BD_MAI_GREEN', 'bd_mai_green@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(616, 'BD_THUNG_1', 'bd_thung_01@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(617, 'BD_THUNG_2', 'bd_thung_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(618, 'BD_XMD_1', 'bd_xmd_1@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(619, 'BD_XMD_2', 'bd_xmd_2@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(620, 'BD_XMD_3', 'bd_xmd_3@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(621, 'BC_UR55', 'bc_ur55@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(622, 'BD_LELY', 'bd_lely@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(623, 'BD_BA_BANH', 'bd_ba_banh@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(624, 'BD_LM318', 'bd_lm318@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(625, 'BD_XD_092', 'bd_xd_092@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(626, 'BD_XD_162', 'bd_xd_162@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(627, 'BD_DAU_THOI', 'bd_dau_thoi@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(628, 'BD_BARONESS', 'bd_baroness@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(629, 'BD_EB7001', 'bd_eb7001@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(630, 'BD_XD_618', 'bd_xd_612@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, 'Luận', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(631, 'BD_LM745E', 'bd_lm745e@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(632, 'BD_TM565', 'bd_tm565@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(633, 'TC02', 'ketoan@gmail.com', 'F', '1990-10-20', 12, 28, 'Kế toán trưởng', '', '36', '2016-11-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(634, 'BD_XD_515', 'bd_xd_515@gmail.com', 'M', NULL, 4, 13, '', '', '', NULL, 'Hêu', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(635, 'BD_XD_620', 'bd_xd_620@gmail.com', 'M', NULL, 4, 13, '', '', '', NULL, 'Chương', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(636, 'BD_XD_622', 'bd_xd_622@gmail.com', 'F', NULL, 4, 13, '', '', '', NULL, 'Thu, Vân', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(637, 'STIHLBR700 (1)', 'stihlbr700@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(638, 'STIHLBR700_5', 'stihlbr700_1@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(639, 'STIHLBR700_3', 'stihlbr700_3@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(640, 'STIHLBR700_4', 'stihlbr700_4@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(641, 'STIHLBR700_2', 'stihlbr700_2@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26');
INSERT INTO `hrm_employee_profiles` (`user_id`, `employee_code`, `email`, `gender`, `birthday`, `department_id`, `group_id`, `position`, `phone`, `mcc_id`, `starting_date`, `notes`, `work_history`, `add_to_mcc_devices`, `sync_to_mcc`, `mcc_device_ids`, `created_at`, `updated_at`) VALUES
(642, 'CD050', 'cd050@gmail.com', 'F', '1987-05-18', 2, 6, 'Fulltime (Fee A)', '0396604438', '23', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(643, 'letan9', 'letan9@gmail.com', 'F', NULL, 1, 0, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:12:08', '2026-12-22 09:12:08'),
(644, 'CD165', 'cd165@gmail.com', 'F', '1990-01-16', 2, 6, 'Fulltime (Fee A)', '0352526460', '447', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(645, 'CD191', 'cd191nghiem@gmail.com', 'F', '2000-05-02', 2, 5, 'Fulltime (Fee A)', '', '100006', '2025-06-15', '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(646, 'CD018', 'cd018diepva@gmail.com', 'M', '1991-07-16', 2, 4, 'Fulltime (Fee A)', '', '356', '2025-06-15', '', NULL, 0, 0, '[]', '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(647, 'STIHL BR350', 'stihlbr350maytho@gmail.com', 'N', NULL, 4, 12, '', '', '', '2025-06-14', 'Máy móc bảo dưỡng', NULL, 0, 0, '[]', '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(648, 'SHIBAURA364', 'shibaura364daukeo@gmail.com', 'N', NULL, 4, 12, '', '', '', '2025-06-15', '', NULL, 0, 0, '[]', '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(649, 'CD281', 'cd281tranth@gmail.com', 'F', '2002-05-24', 2, 5, 'Fulltime (Fee A)', '0328743964', '1008', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(650, 'CD282', 'cd282@gmail.com', 'F', '2002-09-24', 2, 6, 'Fulltime (Fee A)', '0975251786', '1009', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(651, 'CD065', 'cd065phanth@gmail.com', 'F', '2004-04-11', 2, 6, 'Fulltime (Fee A)', '0969700127', '100010', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(652, 'CD291', 'cd291nguyen@gmail.com', 'F', '2003-08-09', 2, 3, 'Fulltime (Fee A)', '', '1015', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(653, 'CD033', 'cd033luongt@gmail.com', 'F', '2004-07-31', 2, 4, 'Fulltime (Fee A)', '', '100007', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(654, 'CD067', 'cd067@gmail.com', 'F', '2004-01-20', 2, 3, 'Fulltime (Fee A)', '0983351002', '100011', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(655, 'CD292', 'cd292tranth@gmail.com', 'F', '2007-09-01', 2, 5, 'Fulltime (Fee A)', '', '1002', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(656, 'CD300', 'cd300tranth@gmail.com', 'F', '2005-01-20', 2, 5, 'Fulltime (Fee A)', '', '1007', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(657, 'CD308', 'cd308nguyen@gmail.com', 'F', '1999-09-06', 2, 6, 'Fulltime (Fee A)', '', '1014', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(658, 'CD315', 'cd315phamth@gmail.com', 'F', '2002-01-25', 2, 2, 'Fulltime (Fee A)', '', '1001', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(659, 'CD070', 'cd070tranth@gmail.com', 'F', '2004-07-13', 2, 3, 'Fulltime (Fee A)', '', '100012', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(660, 'CD326', 'cd326nguyen@gmail.com', 'F', '1999-07-02', 2, 2, 'Fulltime (Fee A)', '', '100025', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(661, 'CD329', 'cd329phungt@gmail.com', 'F', '2006-09-13', 2, 3, 'Fulltime (Fee A)', '', '1013', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(662, 'CD333', 'cd333vuthit@gmail.com', 'M', '1994-10-18', 2, 6, 'Fulltime &#40;Fee A&#41;', '0329942568', '100020', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(663, 'CD073', 'cd073luongd@gmail.com', 'M', '1998-04-15', 2, 3, 'Fulltime (Fee A)', '', '100013', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(664, 'CD162', 'cd162@gmail.com', 'F', '2002-01-01', 2, 2, 'Fulltime (Fee A)', '', '100022', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(665, 'CD186', 'cd078ngothi@gmail.com', 'F', '1994-09-19', 2, 4, 'Fulltime (Fee A)', '', '100014', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(666, 'CD079', 'cd079luongv@gmail.com', 'M', '1997-12-05', 2, 6, 'Fulltime (Fee A)', '', '100015', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(667, 'CD080', 'cd080levant@gmail.com', 'M', '2002-12-15', 2, 2, 'Fulltime (Fee A)', '', '100016', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(668, 'CD083', 'cd083@gmail.com', 'M', '1997-02-06', 2, 5, 'Fulltime (Fee A)', '', '100017', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(669, 'CD087', 'cd087nguyen@gmail.com', 'M', '2001-07-31', 2, 4, 'Fulltime (Fee A)', '', '100018', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(670, 'CD039', 'cd039@gmail.com', 'M', '2000-11-21', 2, 2, 'Fulltime (Fee A)', '', '100008', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(671, 'CD110', 'cd110@gmail.com', 'M', '1992-03-19', 2, 2, 'Fulltime (Fee A)', '', '100019', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(672, 'CD116', 'cd116nguyen@gmail.com', 'M', '2006-07-12', 2, 4, 'Fulltime (Fee A)', '', '100021', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(673, 'CD171', 'cd171nguyen@gmail.com', 'F', '2007-04-26', 2, 3, 'Fulltime (Fee A)', '', '1010', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(674, 'CD174', 'cd174tieuth@gmail.com', 'F', '2002-10-05', 2, 5, 'Fulltime (Fee A)', '', '1005', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(675, 'CD175', 'cd175phothi@gmail.com', 'F', '2002-04-08', 2, 2, 'New (Fee A)', '', '1011', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(676, 'CD177', 'cd177lythih@gmail.com', 'F', '2002-11-12', 2, 6, 'Fulltime (Fee A)', '', '1004', '2025-07-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(677, 'BD_MAI_GUONG', 'bd_mai_guongmaymai@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(678, 'BD_BAN_OC', 'bd_ban_ocsungba@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(679, 'BD_MAI_PIN', 'bd_mai_pinmaymai@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(680, 'BD_KHOAN_BAN', 'bd_khoan_banmaykho@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(681, 'B01', 'b01luuvan@gmail.com', 'M', NULL, 5, 14, 'Bếp trưởng', '', '623', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(682, 'B02', 'b02lamvan@gmail.com', 'M', NULL, 5, 14, 'Bếp phó', '', '167', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(683, 'B03', 'b03duongt@gmail.com', 'F', NULL, 5, 14, 'Phụ bếp', '', '79', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(684, 'B04', 'b04duongt@gmail.com', 'F', NULL, 5, 14, 'Phụ bếp', '', '267', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(685, 'B05', 'b05diepth@gmail.com', 'F', NULL, 5, 14, 'Phụ bếp', '', '729', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(686, 'B06', 'b06lamduc@gmail.com', 'M', NULL, 5, 14, 'Đầu bếp', '', '266', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(687, 'B07', 'b07lamvan@gmail.com', 'M', NULL, 5, 14, 'Đầu bếp', '', '251', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(688, 'B08', 'b08dothit@gmail.com', 'F', NULL, 5, 14, 'Phụ bếp', '', '265', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(689, 'B09', 'b09quachv@gmail.com', 'M', NULL, 5, 14, 'Phụ bếp', '', '271', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(690, 'B10', 'b10lamtha@gmail.com', 'M', NULL, 5, 14, 'Đầu bếp', '', '170', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(691, 'B11', 'b11phothi@gmail.com', 'F', NULL, 5, 14, 'Phụ bếp', '', '624', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(692, 'B12', 'b12vuvana@gmail.com', 'M', NULL, 5, 14, 'Đầu bếp', '', '276', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(693, 'B13', 'b13luuthi@gmail.com', 'F', NULL, 5, 14, 'Phụ bếp', '', '625', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(694, 'BD01', 'bd01nguyen@gmail.com', 'M', NULL, 6, 0, 'Trưởng bộ phận', '', '626', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:12:09', '2026-12-22 09:12:09'),
(695, 'BD02', 'bd02dovanc@gmail.com', 'M', NULL, 6, 0, 'Phó bộ phận', '', '732', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:12:09', '2026-12-22 09:12:09'),
(696, 'BD03', 'bd03chuvan@gmail.com', 'M', NULL, 6, 0, 'Phó bộ phận', '', '733', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:12:09', '2026-12-22 09:12:09'),
(697, 'BD04', 'bd04kieuva@gmail.com', 'M', NULL, 6, 18, 'Tổ trưởng sửa chữa', '', '734', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(698, 'KD09', 'kd09dangmi@gmail.com', 'M', NULL, 7, 21, 'Nhân viên IT', '', '612', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(699, 'BD07', 'bd07diepqu@gmail.com', 'M', NULL, 6, 17, 'Tổ trưởng điện nước', '', '737', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(700, 'BD08', 'bd08trandi@gmail.com', 'M', NULL, 6, 17, 'Tổ phó điện nước', '', '738', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(701, 'BD10', 'bd10nguyen@gmail.com', 'F', NULL, 6, 17, 'Nhân viên điện nước', '', '627', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(702, 'BD11', 'bd11levanb@gmail.com', 'M', NULL, 6, 17, 'Nhân viên điện nước', '', '740', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(703, 'BD12', 'bd12levanb@gmail.com', 'M', NULL, 6, 17, 'Nhân viên điện nước', '', '741', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(704, 'BD13', 'bd13khieut@gmail.com', 'F', NULL, 6, 17, 'Nhân viên điện nước', '', '742', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(705, 'BD16', 'bd16tranth@gmail.com', 'F', NULL, 6, 17, 'Nhân viên điện nước', '', '743', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(706, 'BD18', 'bd18duongt@gmail.com', 'F', NULL, 6, 0, 'Phó bộ phận', '', '744', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:12:09', '2026-12-22 09:12:09'),
(707, 'BD19', 'bd19buivan@gmail.com', 'M', NULL, 6, 15, 'Tổ trưởng lái máy', '', '745', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(708, 'BD20', 'bd20luuthi@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '746', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(709, 'BD21', 'bd21nguyen@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '747', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(710, 'BD22', 'bd22luuvan@gmail.com', 'M', NULL, 6, 15, 'Nhân viên lái máy', '', '748', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(711, 'BD23', 'bd23luuvan@gmail.com', 'M', NULL, 6, 15, 'Nhân viên lái máy', '', '749', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(712, 'BD24', 'bd24truong@gmail.com', 'M', NULL, 6, 16, 'Nhân viên hóa chất', '', '631', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(713, 'BD25', 'bd25bangth@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '750', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(714, 'BD26', 'bd26nguyen@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '751', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(715, 'BD27', 'bd27lythil@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '752', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(716, 'BD29', 'bd29tranva@gmail.com', 'M', NULL, 6, 15, 'Nhân viên lái xe', '', '632', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(717, 'BD31', 'bd31nguyen@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '755', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(718, 'BD32', 'bd32chuthi@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '633', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(719, 'BD33', 'bd33diepva@gmail.com', 'M', NULL, 6, 15, 'Nhân viên lái máy', '', '634', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(720, 'BD35', 'bd35nguyen@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '636', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(721, 'BD37', 'bd37caoxua@gmail.com', 'M', '1976-06-04', 6, 15, 'Nhân viên lái máy', '', '638', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(722, 'BD40', 'bd40luuthi@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '641', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(723, 'BD42', 'bd42ngothi@gmail.com', 'F', NULL, 6, 19, 'Lao động phổ thông', '', '756', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(724, 'BD43', 'bd43nguyen@gmail.com', 'F', NULL, 6, 15, 'Lao động phổ thông', '', '757', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(725, 'BD44', 'bd44lamvan@gmail.com', 'M', NULL, 6, 15, 'Lao động phổ thông', '', '758', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(726, 'BD45', 'bd45duongv@gmail.com', 'M', NULL, 6, 16, 'Tổ trưởng hóa chất', '', '759', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(727, 'BD46', 'bd46caovan@gmail.com', 'M', NULL, 6, 16, 'Nhân viên hóa chất', '', '760', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(728, 'BD47', 'bd47phovan@gmail.com', 'M', NULL, 6, 16, 'Nhân viên hóa chất', '', '761', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(729, 'BD48', 'bd48duongv@gmail.com', 'F', NULL, 6, 16, 'Nhân viên hóa chất', '', '762', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(730, 'BD49', 'bd49diepha@gmail.com', 'M', NULL, 6, 16, 'Nhân viên hóa chất', '', '763', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(731, 'BD51', 'bd51tranva@gmail.com', 'F', NULL, 6, 19, 'Tổ trưởng trồng cỏ', '', '764', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(732, 'BD52', 'bd52diepth@gmail.com', 'F', NULL, 6, 19, 'Nhân viên trồng cỏ', '', '765', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(733, 'BD53', 'bd53nguyen@gmail.com', 'F', NULL, 6, 19, 'Nhân viên trồng cỏ', '', '766', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(734, 'BD54', 'bd54lathib@gmail.com', 'F', NULL, 6, 19, 'Nhân viên trồng cỏ', '', '767', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(735, 'BD56', 'bd56truong@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '769', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(736, 'BD57', 'bd57nguyen@gmail.com', 'F', NULL, 6, 19, 'Nhân viên trồng cỏ', '', '770', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(737, 'BD58', 'bd58nguyen@gmail.com', 'F', NULL, 6, 19, 'Nhân viên trồng cỏ', '', '644', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(738, 'BD59', 'bd59nguyen@gmail.com', 'F', NULL, 6, 19, 'Nhân viên trồng cỏ', '', '771', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(739, 'BD61', 'bd61chuvan@gmail.com', 'M', NULL, 6, 20, 'Tổ trưởng cảnh quan', '', '772', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(740, 'BD63', 'bd63nguyen@gmail.com', 'F', NULL, 6, 20, 'Nhân viên cảnh quan', '', '774', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(741, 'BD66', 'bd66duongt@gmail.com', 'F', NULL, 6, 20, 'Nhân viên cảnh quan', '', '776', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(742, 'BD67', 'bd67tathis@gmail.com', 'F', NULL, 6, 20, 'Nhân viên cảnh quan', '', '777', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(743, 'BD68', 'bd68lamthi@gmail.com', 'F', NULL, 6, 20, 'Nhân viên cảnh quan', '', '778', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(744, 'BD69', 'bd69chuthi@gmail.com', 'F', NULL, 6, 20, 'Nhân viên cảnh quan', '', '779', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(745, 'BD70', 'bd70duongt@gmail.com', 'F', NULL, 6, 17, 'Nhân viên điện nước', '', '647', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(746, 'BD72', 'bd72nguyen@gmail.com', 'M', NULL, 6, 20, 'Nhân viên lái xe', '', '781', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(747, 'BD73', 'bd73truong@gmail.com', 'F', NULL, 6, 20, 'Nhân viên cảnh quan', '', '648', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(748, 'BD75', 'bd75luuthi@gmail.com', 'F', NULL, 6, 20, 'Nhân viên cảnh quan', '', '650', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(749, 'BD76', 'bd76phothi@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '731', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(750, 'BD79', 'bd79tranng@gmail.com', 'M', NULL, 6, 17, 'Nhân viên lái máy', '', '794', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(751, 'BD80', 'bd80dothih@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '797', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(752, 'BD81', 'bd81nguyen@gmail.com', 'M', NULL, 6, 18, 'Nhân viên sửa chữa', '', '834', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(753, 'BD82', 'bd82nguyen@gmail.com', 'M', NULL, 6, 15, 'Nhân viên lái máy', '', '860', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(754, 'BD83', 'bd83nguyen@gmail.com', 'M', NULL, 6, 18, 'Nhân viên sửa chữa', '', '876', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(755, 'BD84', 'bd84tranva@gmail.com', 'M', NULL, 6, 15, 'Nhân viên lái máy', '', '881', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(756, 'BD85', 'bd85lathit@gmail.com', 'F', NULL, 6, 15, 'Nhân viên lái máy', '', '883', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(757, 'BT01', 'bt01duongv@gmail.com', 'M', NULL, 8, 22, 'Trưởng bộ phận', '', '117', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(758, 'BT02', 'bt02hoangd@gmail.com', 'M', NULL, 8, 22, 'Tổ trưởng', '', '2', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(759, 'BT04', 'bt04nguyen@gmail.com', 'M', '1988-08-14', 8, 22, 'Nhân viên', '', '326', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(760, 'BT05', 'bt05nguyen@gmail.com', 'M', NULL, 8, 22, 'Nhân viên XLBT', '', '5', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(761, 'BT06', 'bt06lucvan@gmail.com', 'M', NULL, 8, 22, 'Nhân viên XLBT', '', '349', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(762, 'BT07', 'bt07duongh@gmail.com', 'M', NULL, 8, 22, 'Nhân viên XLBT', '', '333', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(763, 'CS01', 'cs01luuthi@gmail.com', 'F', NULL, 9, 24, 'Trưởng bộ phận', '', '868', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(764, 'CS02', 'cs02phanth@gmail.com', 'F', NULL, 9, 24, 'Phó bộ phận', '', '54', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(765, 'CS04', 'cs04duongt@gmail.com', 'F', NULL, 9, 24, 'Nhân viên lễ tân', '', '59', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(766, 'CS06', 'cs06nguyen@gmail.com', 'F', NULL, 9, 24, 'Nhân viên lễ tân', '', '262', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(767, 'CS07', 'cs07nghiem@gmail.com', 'F', NULL, 9, 24, 'Nhân viên lễ tân', '', '273', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(768, 'CS08', 'cs08tranth@gmail.com', 'F', NULL, 9, 24, 'Nhân viên lễ tân', '', '617', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(769, 'CS09', 'cs09nguyen@gmail.com', 'F', NULL, 9, 23, 'Nhân viên locker', '', '212', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(770, 'CS10', 'cs10duongt@gmail.com', 'F', NULL, 9, 23, 'Nhân viên locker', '', '618', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(771, 'CS11', 'cs11diepth@gmail.com', 'F', NULL, 9, 24, 'Nhân viên lễ tân', '', '832', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(772, 'CS12', 'cs12lethim@gmail.com', 'F', NULL, 9, 23, 'Nhân viên vệ sinh', '', '65', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(773, 'CS13', 'cs13duongt@gmail.com', 'F', NULL, 9, 23, 'Nhân viên vệ sinh', '', '264', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(774, 'CS14', 'cs14luuvan@gmail.com', 'M', NULL, 9, 23, 'Nhân viên locker', '', '833', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(775, 'CS17', 'cs17luuvan@gmail.com', 'M', NULL, 9, 23, 'Tổ trưởng', '', '261', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(776, 'CS19', 'cs19dangth@gmail.com', 'F', NULL, 9, 23, 'Nhân viên vệ sinh', '', '620', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(777, 'CS22', 'cs22lesyti@gmail.com', 'M', NULL, 9, 23, 'Nhân viên locker', '', '496', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(778, 'CS23', 'cs23lamthi@gmail.com', 'F', NULL, 9, 23, 'Nhân viên vệ sinh', '', '877', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(779, 'DH02', 'dh02lesynh@gmail.com', 'M', NULL, 10, 25, 'Trưởng bộ phận', '', '613', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(780, 'DH03', 'dh03nguyen@gmail.com', 'M', NULL, 10, 25, 'Tổ trưởng', '', '109', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(781, 'DH04', 'dh04dangva@gmail.com', 'M', NULL, 10, 25, 'Phó bộ phận', '', '108', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(782, 'DH05', 'dh05luutri@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '154', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(783, 'DH06', 'dh06tranng@gmail.com', 'M', NULL, 10, 25, 'Nhân viên nhập liệu', '', '6', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(784, 'DH07', 'dh07tranth@gmail.com', 'F', NULL, 10, 25, 'Nhân viên nhập liệu', '', '110', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(785, 'DH08', 'dh08nguyen@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '131', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(786, 'DH09', 'dh09todinh@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '187', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(787, 'DH10', 'dh10letron@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '208', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(788, 'DH11', 'dh11lengoc@gmail.com', 'M', NULL, 10, 25, 'Tổ trưởng', '', '52', NULL, 'Bổ nhiệm chức danh tổ trưởng từ 1/10/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(789, 'DH12', 'dh12lucvan@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '165', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(790, 'DH14', 'dh14nguyen@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '477', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(791, 'DH15', 'dh15dangva@gmail.com', 'M', NULL, 10, 26, 'Nhân viên xe điện', '', '107', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(792, 'DH17', 'dh17dangva@gmail.com', 'M', NULL, 10, 26, 'Nhân viên sửa chữa', '', '493', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(793, 'DH18', 'dh18phoduc@gmail.com', 'M', NULL, 10, 26, 'Tổ trưởng', '', '494', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(794, 'DH19', 'dh19diepqu@gmail.com', 'M', NULL, 10, 25, 'Nhân viên đón túi', '', '429', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(795, 'DH21', 'dh21vuquan@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '29', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(796, 'DH22', 'dh22nguyen@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '491', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(797, 'DH25', 'dh25nguyen@gmail.com', 'M', NULL, 10, 26, 'Nhân viên sửa chữa', '', '615', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(798, 'DH26', 'dh26laiquo@gmail.com', 'M', NULL, 10, 25, 'Nhân viên đón túi', '', '616', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(799, 'DH28', 'dh28nguyen@gmail.com', 'M', NULL, 10, 26, 'Nhân viên xe điện', '', '788', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(800, 'DH29', 'dh29hoangt@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '878', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(801, 'DH30', 'dh30truong@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '879', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(802, 'DH31', 'dh31tranva@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '880', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(803, 'KD02', 'kd02nguyen@gmail.com', 'F', NULL, 7, 21, 'PGĐ Kinh doanh', '', '237', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(804, 'KD03', 'kd03nguyen@gmail.com', 'F', NULL, 7, 21, 'PGĐ Kinh doanh', '', '236', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(805, 'KD04', 'kd04khongt@gmail.com', 'F', NULL, 7, 21, 'Nhân viên Proshop', '', '211', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(806, 'KD05', 'kd05nongth@gmail.com', 'F', NULL, 7, 21, 'Nhân viên Proshop', '', '610', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(807, 'KD06', 'kd06nguyen@gmail.com', 'F', NULL, 7, 21, 'Nhân viên khách sạn', '', '244', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(808, 'KD07', 'kd07tothil@gmail.com', 'F', NULL, 7, 21, 'Nhân viên khách sạn', '', '861', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(809, 'KD08', 'kd08laihun@gmail.com', 'M', '1982-12-09', 12, 28, 'Nhân viên lái xe', '', '200', '2022-03-23', 'Điều chuyển từ Kinh doanh sang TC-TC từ 10/2024', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(810, 'NH01', 'nh01duongt@gmail.com', 'F', NULL, 11, 27, 'Trưởng bộ phận', '', '621', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(811, 'NH02', 'nh02lamthi@gmail.com', 'F', NULL, 11, 27, 'Phó bộ phận', '', '201', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(812, 'NH04', 'nh04phothi@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '164', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(813, 'NH05', 'nh05nguyen@gmail.com', 'F', NULL, 11, 27, 'Tổ trưởng', '', '140', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(814, 'NH06', 'nh06nongth@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '272', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(815, 'NH07', 'nh07phothi@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '91', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(816, 'NH08', 'nh08lamthe@gmail.com', 'M', NULL, 11, 27, 'Tổ trưởng', '', '785', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(817, 'NH10', 'nh10tranth@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '199', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(818, 'NH11', 'nh11hoangt@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '192', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(819, 'NH13', 'nh13lythip@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '277', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(820, 'NH15', 'nh15nguyen@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '274', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(821, 'NH16', 'nh16dangth@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '278', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(822, 'NH18', 'nh18phamth@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '786', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(823, 'NH19', 'nh19nguyen@gmail.com', 'F', '1998-02-15', 11, 27, 'Nhân viên nhà hàng', '', '787', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(824, 'NH20', 'nh20nguyen@gmail.com', 'F', NULL, 11, 27, 'Tổ trưởng', '', '796', NULL, 'Bổ nhiệm chức danh tổ trưởng từ 1/10/2025', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(825, 'TC01', 'tc01phanki@gmail.com', 'F', '1987-08-30', 12, 28, 'Trưởng phòng', '', '239', '2016-11-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(826, 'TC04', 'tc04tranth@gmail.com', 'F', '1990-02-11', 12, 28, 'Kế toán', '', '227', '2018-04-30', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(827, 'TC05', 'tc05tongth@gmail.com', 'F', '1981-07-26', 12, 28, 'Phó phòng', '', '216', '2022-08-25', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(828, 'TC06', 'tc06nguyen@gmail.com', 'F', '1993-05-13', 12, 28, 'Thủ quỹ', '', '217', '2016-11-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(829, 'TC07', 'tc07tranth@gmail.com', 'F', '1994-03-19', 12, 28, 'Nhân viên vật tư', '', '228', '2022-02-09', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(830, 'TC08', 'tc08diepva@gmail.com', 'M', NULL, 12, 28, 'Nhân viên vật tư', '', '119', '2016-11-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(831, 'TC09', 'tc09lethit@gmail.com', 'F', '1984-10-13', 12, 28, 'Thủ kho', '', '608', '2016-11-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(832, 'TC10', 'tc10nguyen@gmail.com', 'F', '1984-12-19', 12, 28, 'Thủ kho', '', '726', '2016-11-06', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(833, 'DH32', 'dh32lesyta@gmail.com', 'M', NULL, 10, 26, 'Nhân viên xe điện', '', '874', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(834, 'DH33', 'dh33duongd@gmail.com', 'M', NULL, 10, 26, 'Nhân viên xe điện', '', '875', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(835, 'DH35', 'dh35dotrun@gmail.com', 'M', NULL, 10, 25, 'Nhân viên điều hành gôn', '', '863', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(836, 'CDM1', 'cdm1dinhth@gmail.com', 'F', '1987-12-21', 2, 0, 'Quản lý', '0989181363', '58', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:12:09', '2026-12-22 09:12:09'),
(837, 'CDM2', 'cdm2lethih@gmail.com', 'F', '1987-05-31', 2, 0, 'Quản lý', '0981198608', '651', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:12:09', '2026-12-22 09:12:09'),
(838, 'NH21', 'nh21tranth@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '100001', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(839, 'NH22', 'nh22ngongo@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '886', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(840, 'NH23', 'nh23nguyen@gmail.com', 'F', NULL, 11, 27, 'Nhân viên nhà hàng', '', '887', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(841, 'BT08', 'bt08nguyen@gmail.com', 'M', NULL, 8, 22, 'Nhân viên XLBT', '', '888', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(842, 'B15', 'b15lamvan@gmail.com', 'M', NULL, 5, 14, 'Đầu bếp', '', '891', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(843, 'CS15', 'cs15tienth@gmail.com', 'F', NULL, 9, 23, 'Nhân viên giặt là', '', '100002', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(844, 'CS24', 'cs24nguyen@gmail.com', 'F', NULL, 9, 23, 'Nhân viên giặt là', '', '100003', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(845, 'MAYKEENG19', 'maykeeng19maykee@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(846, 'MAYKEENG20', 'maykeengmaykee@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(847, 'MAYKEENG21', 'maykeeng21maykee@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(848, 'MAYKEENG22', 'maykeeng22maykee@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(849, 'MAYKEENG23', 'maykeeng23maykee@gmail.com', 'F', NULL, 4, 12, '', '', '', NULL, '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(850, 'CD198', 'cd198damthi@gmail.com', 'F', '1996-07-25', 2, 4, 'New (Fee B)', '', '100027', '2025-11-30', '', NULL, 0, 0, '[]', '2026-12-22 09:11:30', '2026-12-22 09:11:30');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_employee_records`
--

DROP TABLE IF EXISTS `hrm_employee_records`;
CREATE TABLE `hrm_employee_records` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL DEFAULT 0,
  `category_id` int(11) NOT NULL DEFAULT 0,
  `title` varchar(500) NOT NULL DEFAULT '',
  `content` text DEFAULT NULL,
  `note` text DEFAULT NULL,
  `record_time` int(11) NOT NULL DEFAULT 0,
  `status` tinyint(4) NOT NULL DEFAULT 0,
  `created_by` int(11) NOT NULL DEFAULT 0,
  `approved_by` int(11) NOT NULL DEFAULT 0,
  `addtime` int(11) NOT NULL DEFAULT 0,
  `updatetime` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_face`
--

DROP TABLE IF EXISTS `hrm_face`;
CREATE TABLE `hrm_face` (
  `id` int(10) UNSIGNED NOT NULL,
  `userid` int(11) NOT NULL DEFAULT 0,
  `userid_for` int(11) NOT NULL DEFAULT 0,
  `start_time` int(11) NOT NULL DEFAULT 0,
  `end_time` int(11) NOT NULL DEFAULT 0,
  `recognition_rate` float NOT NULL DEFAULT 0,
  `img_start` varchar(255) NOT NULL DEFAULT '',
  `img_end` varchar(255) NOT NULL DEFAULT '',
  `status` int(11) NOT NULL DEFAULT 0,
  `location` varchar(255) NOT NULL DEFAULT '',
  `address` varchar(255) NOT NULL DEFAULT '',
  `ip` varchar(30) NOT NULL DEFAULT '',
  `checkout_ip` varchar(30) NOT NULL DEFAULT '',
  `checkout_recognition_rate` float NOT NULL DEFAULT 0,
  `checkout_latitude` varchar(20) NOT NULL DEFAULT '',
  `checkout_longitude` varchar(20) NOT NULL DEFAULT '',
  `checkout_address` varchar(255) NOT NULL DEFAULT '',
  `note` varchar(255) NOT NULL DEFAULT '',
  `id_classification_checkin` int(11) NOT NULL DEFAULT 0,
  `id_classification_checkout` int(11) NOT NULL DEFAULT 0,
  `id_device_checkin` int(11) NOT NULL DEFAULT 0,
  `id_device_checkout` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_face`
--

INSERT INTO `hrm_face` (`id`, `userid`, `userid_for`, `start_time`, `end_time`, `recognition_rate`, `img_start`, `img_end`, `status`, `location`, `address`, `ip`, `checkout_ip`, `checkout_recognition_rate`, `checkout_latitude`, `checkout_longitude`, `checkout_address`, `note`, `id_classification_checkin`, `id_classification_checkout`, `id_device_checkin`, `id_device_checkout`) VALUES
(1, 2, 2, 1797907268, 1797907313, 0, '', '', 2, '21.186079055599,106.15658771244064', '21.18608, 106.15659', '127.0.0.1', '127.0.0.1', 0, '21.186079055599', '106.15658771244064', '21.18608, 106.15659', '', 0, 0, 0, 0),
(2, 2, 2, 1797907322, 1797907327, 0, '', '', 2, '21.186079055599,106.15658771244064', '21.18608, 106.15659', '127.0.0.1', '127.0.0.1', 0, '21.186079055599', '106.15658771244064', '21.18608, 106.15659', '', 0, 0, 0, 0),
(3, 2, 2, 1797907328, 1797907796, 0, '', '', 2, '21.186079055599,106.15658771244064', '21.18608, 106.15659', '127.0.0.1', '127.0.0.1', 0, '21.186052490339065', '106.15659081523074', '21.18605, 106.15659', '', 0, 0, 0, 0),
(4, 2, 2, 1797907801, 1797908271, 0, '', '', 2, '21.186052490339065,106.15659081523074', '21.18605, 106.15659', '127.0.0.1', '127.0.0.1', 0, '21.18605325912929', '106.1565900738973', '21.18605, 106.15659', '', 0, 0, 0, 0),
(5, 2, 2, 1797908274, 1797908926, 0, '', '', 2, '21.18605325912929,106.1565900738973', '21.18605, 106.15659', '127.0.0.1', '127.0.0.1', 0, '21.186152458231955', '106.15658059759394', '21.18615, 106.15658', '', 0, 0, 0, 0),
(6, 2, 2, 1797909372, 1797909736, 0, '', '', 2, '21.186174030273996,106.15658018550047', '21.18617, 106.15658', '127.0.0.1', '127.0.0.1', 0, '21.186106482654328', '106.1565860351361', '21.18611, 106.15659', '', 0, 0, 0, 0),
(7, 2, 2, 1797909856, 1797909862, 0, '', '', 2, '21.186097346497675,106.15658733792088', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '127.0.0.1', 0, '21.186097346497675', '106.15658733792088', 'Nhân Hòa, Bắc Ninh', '', 0, 0, 0, 0),
(8, 2, 2, 1797921704, 1797948929, 0, '', '', 2, '21.186152458231955,106.15658059759394', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '127.0.0.1', 0, '21.186187215450644', '106.15657841212447', 'Nhân Hòa, Bắc Ninh', '', 0, 0, 0, 0),
(9, 2, 2, 1797948934, 1797948942, 0, '', '', 2, '21.186187215450644,106.15657841212447', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '127.0.0.1', 0, '21.186187215450644', '106.15657841212447', 'Nhân Hòa, Bắc Ninh', '', 0, 0, 0, 0),
(10, 2, 2, 1797948943, 1797992063, 0, '', '', 2, '21.186187215450644,106.15657841212447', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '127.0.0.1', 0, '', '', '', '', 0, 0, 0, 0),
(11, 2, 2, 1797992064, 1798034945, 0, '', '', 2, '21.186097883941994,106.15658680047657', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '127.0.0.1', 0, '21.186112763342507', '106.15658539371293', 'Nhân Hòa, Bắc Ninh', '', 0, 0, 0, 0),
(12, 2, 2, 1798034953, 1798037964, 0, '', '/uploads/checkin/2/2026-12-23/checkout_1798037964230_e4f92f8e06fc.jpg', 2, '21.186112763342507,106.15658539371293', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '127.0.0.1', 0, '21.186052490339065', '106.15659081523074', 'Nhân Hòa, Bắc Ninh', '', 0, 0, 0, 0),
(13, 2, 2, 1798037979, 1798038181, 0, '/uploads/checkin/2/2026-12-23/checkin_1798037979336_f6b3db3b66f4.jpg', '/uploads/checkin/2/2026-12-23/checkout_1798038181154_bc5fc3f1c587.jpg', 2, '21.186052490339065,106.15659081523074', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '127.0.0.1', 0, '21.186038964138554', '106.15659784013447', 'Nhân Hòa, Bắc Ninh', '', 0, 0, 0, 0),
(14, 2, 2, 1798165207, 1798256425, 0, '/uploads/checkin/2/2026-12-25/checkin_1798165207430_a31510fb2430.jpg', '', 2, '21.186137966044985,106.1565819337', 'Nhân Hòa, Bắc Ninh', '127.0.0.1', '', 0, '', '', '', '', 0, 0, 0, 0);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_group`
--

DROP TABLE IF EXISTS `hrm_group`;
CREATE TABLE `hrm_group` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `id_department` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_group`
--

INSERT INTO `hrm_group` (`id`, `title`, `id_department`) VALUES
(2, 'Tổ 1', 2),
(3, 'Tổ 2', 2),
(4, 'Tổ 3', 2),
(5, 'Tổ 4', 2),
(6, 'Tổ 5', 2),
(7, 'Tổ 6', 2),
(8, 'Clubs Car', 3),
(9, 'Ezigo', 3),
(10, 'Yamaha', 3),
(11, 'yamaha tàu', 3),
(12, 'Máy móc', 4),
(13, 'Xe', 4),
(14, 'Bếp', 5),
(15, 'Tổ lái máy', 6),
(16, 'Tổ hóa chất', 6),
(17, 'Tổ điện nước', 6),
(18, 'Tổ Sửa Chữa', 6),
(19, 'Tổ trồng cỏ', 6),
(20, 'Tổ cảnh quan', 6),
(21, 'Kinh Doanh', 7),
(22, 'Xây lắp BTKT', 8),
(23, 'Locker - vệ sinh', 9),
(24, 'Lễ tân', 9),
(25, 'Tổ điều hành', 10),
(26, 'Tổ xe điện', 10),
(27, 'Nhà hàng', 11),
(28, 'Tổ chức - Tài Chính', 12);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_history_checkin`
--

DROP TABLE IF EXISTS `hrm_history_checkin`;
CREATE TABLE `hrm_history_checkin` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL DEFAULT 0,
  `id_checkin` int(11) NOT NULL DEFAULT 0,
  `addtime` int(11) NOT NULL DEFAULT 0,
  `tag` varchar(50) NOT NULL DEFAULT '',
  `symbol` varchar(50) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_leave_request`
--

DROP TABLE IF EXISTS `hrm_leave_request`;
CREATE TABLE `hrm_leave_request` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL DEFAULT 0,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `leave_type` tinyint(4) NOT NULL DEFAULT 1,
  `session` tinyint(4) NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL DEFAULT '',
  `status` tinyint(4) NOT NULL DEFAULT 0,
  `addtime` int(11) NOT NULL DEFAULT 0,
  `updatetime` int(11) NOT NULL DEFAULT 0,
  `admin_userid` int(11) NOT NULL DEFAULT 0,
  `admin_note` text DEFAULT NULL,
  `history` longtext DEFAULT NULL,
  `id_classification` int(11) NOT NULL DEFAULT 0,
  `total_days` smallint(5) UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_menus`
--

DROP TABLE IF EXISTS `hrm_menus`;
CREATE TABLE `hrm_menus` (
  `id` int(10) UNSIGNED NOT NULL,
  `parent_id` int(10) UNSIGNED DEFAULT NULL,
  `menu_key` varchar(100) NOT NULL,
  `label` varchar(120) NOT NULL,
  `route` varchar(190) NOT NULL DEFAULT '#',
  `icon_key` varchar(50) NOT NULL DEFAULT 'grid',
  `permission` varchar(50) NOT NULL DEFAULT 'all',
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_visible` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_menus`
--

INSERT INTO `hrm_menus` (`id`, `parent_id`, `menu_key`, `label`, `route`, `icon_key`, `permission`, `sort_order`, `is_visible`, `created_at`, `updated_at`) VALUES
(1, NULL, 'overview', 'Tổng quan', '#home', 'grid', 'admin', 10, 1, '2026-12-19 03:45:58', '2026-12-22 02:03:35'),
(4, NULL, 'leave', 'Quản lý nghỉ phép', '/leave', 'calendar', 'admin', 40, 1, '2026-12-19 03:45:58', '2026-12-22 14:11:11'),
(6, NULL, 'reports', 'Báo cáo', '#reports', 'chart', 'admin', 60, 0, '2026-12-19 03:45:58', '2026-12-22 08:27:58'),
(7, NULL, 'settings', 'Cài đặt', '#settings', 'settings', 'admin', 70, 1, '2026-12-19 03:45:58', '2026-12-19 03:45:58'),
(8, 7, 'settings-general', 'Cấu hình chung', '#settings-general', 'settings', 'admin', 10, 1, '2026-12-19 05:03:22', '2026-12-19 06:10:53'),
(9, 7, 'settings-menu', 'Giao diện menu', '#settings-menu', 'grid', 'admin', 15, 1, '2026-12-19 05:03:22', '2026-12-19 06:10:53'),
(10, 7, 'menu-management', 'Quản lý menu', '#menu-management', 'grid', 'admin', 20, 1, '2026-12-19 05:03:22', '2026-12-19 06:10:53'),
(11, NULL, 'employee-management', 'Quản lý nhân viên', '/employees/manage', 'users', 'admin', 25, 1, '2026-12-20 04:57:28', '2026-12-20 04:57:28'),
(13, NULL, 'account-management', 'Quản lý tài khoản', '/accounts', 'users', 'admin', 65, 1, '2026-12-20 06:45:34', '2026-12-20 06:45:34'),
(14, NULL, 'checkin', 'Chấm công', '/home', 'clock', 'employee', 10, 1, '2026-12-22 00:44:38', '2026-12-22 00:44:38'),
(16, NULL, 'leave-request', 'Nghỉ phép', '/leave', 'users', 'employee', 30, 1, '2026-12-22 00:44:38', '2026-12-22 00:45:35'),
(17, NULL, 'work-schedule', 'Lịch làm việc', '/work-schedule', 'calendar', 'admin', 35, 1, '2026-12-22 04:02:36', '2026-12-22 06:56:19'),
(18, NULL, 'checkin-admin', 'Quản lý chấm công', '/checkin-admin', 'checkin', 'admin', 32, 1, '2026-12-22 07:42:47', '2026-12-22 07:42:47'),
(19, NULL, 'group-management', 'Quản lý tổ nhóm', '/groups/manage', 'users', 'admin', 27, 1, '2026-12-22 13:00:03', '2026-12-22 13:00:03'),
(20, NULL, 'department-management', 'Quản lý phòng ban', '/departments/manage', 'users', 'admin', 26, 1, '2026-12-22 13:15:28', '2026-12-22 13:15:28'),
(21, NULL, 'classification-management', 'Quản lý phân loại', '/classifications/manage', 'clock', 'admin', 28, 1, '2026-12-22 13:39:19', '2026-12-22 13:39:19'),
(22, NULL, 'timesheet', 'Bảng chấm công', '/timesheet', 'calendar', 'all', 35, 1, '2026-12-23 14:18:37', '2026-12-23 14:18:37'),
(23, NULL, 'employee-records', 'Khen thưởng - kỷ luật', '/employee-records', 'chart', 'admin', 65, 1, '2026-12-25 14:47:16', '2026-12-25 14:47:16'),
(24, NULL, 'tag-mcc', 'Quản lý booking caddy', '/tag-mcc', 'clock', 'admin', 38, 1, '2026-12-26 02:21:36', '2026-12-26 02:21:36'),
(25, NULL, 'device-management', 'Quản lý thiết bị MCC', '/devices', 'clock', 'admin', 39, 1, '2026-12-26 03:03:45', '2026-12-26 03:03:45'),
(26, NULL, 'zkteco-control', 'Điều khiển máy ZKTeco', '/devices/zk-control', 'clock', 'admin', 40, 1, '2026-12-26 03:11:50', '2026-12-26 03:11:50');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_person`
--

DROP TABLE IF EXISTS `hrm_person`;
CREATE TABLE `hrm_person` (
  `id` int(10) UNSIGNED NOT NULL,
  `foder_img` varchar(255) NOT NULL DEFAULT '',
  `foder_backup` varchar(255) NOT NULL DEFAULT '',
  `addtime` int(11) NOT NULL DEFAULT 0,
  `fullname` varchar(255) NOT NULL DEFAULT '',
  `birthday` varchar(20) NOT NULL DEFAULT '',
  `num_img` int(11) NOT NULL DEFAULT 0,
  `status` int(11) NOT NULL DEFAULT 0,
  `updatetime` int(11) NOT NULL DEFAULT 0,
  `userid` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_record_categories`
--

DROP TABLE IF EXISTS `hrm_record_categories`;
CREATE TABLE `hrm_record_categories` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `description` text DEFAULT NULL,
  `color` varchar(30) NOT NULL DEFAULT '',
  `icon` varchar(100) NOT NULL DEFAULT '',
  `weight` int(11) NOT NULL DEFAULT 0,
  `status` tinyint(4) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_record_categories`
--

INSERT INTO `hrm_record_categories` (`id`, `title`, `description`, `color`, `icon`, `weight`, `status`) VALUES
(1, 'Khen thưởng', 'Quyết định khen thưởng nhân viên', '#16a34a', 'award', 10, 1),
(2, 'Kỷ luật', 'Quyết định kỷ luật nhân viên', '#dc2626', 'warning', 20, 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_roles`
--

DROP TABLE IF EXISTS `hrm_roles`;
CREATE TABLE `hrm_roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `role_key` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_roles`
--

INSERT INTO `hrm_roles` (`id`, `role_key`, `name`, `created_at`) VALUES
(1, 'admin', 'Quản trị viên', '2026-12-19 02:51:30'),
(2, 'employee', 'Nhân viên', '2026-12-19 02:51:30');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_settings`
--

DROP TABLE IF EXISTS `hrm_settings`;
CREATE TABLE `hrm_settings` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_settings`
--

INSERT INTO `hrm_settings` (`id`, `user_id`, `setting_key`, `setting_value`, `description`, `updated_at`) VALUES
(1, 1, 'menu_orientation', 'horizontal', 'Menu display direction', '2026-12-25 15:21:52'),
(5, 2, 'menu_orientation', 'vertical', 'Menu layout: vertical or horizontal', '2026-12-19 04:53:43');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_symbol`
--

DROP TABLE IF EXISTS `hrm_symbol`;
CREATE TABLE `hrm_symbol` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL DEFAULT '',
  `note` varchar(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_users`
--

DROP TABLE IF EXISTS `hrm_users`;
CREATE TABLE `hrm_users` (
  `id` int(10) UNSIGNED NOT NULL,
  `username` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(190) NOT NULL,
  `role_id` int(10) UNSIGNED NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hrm_users`
--

INSERT INTO `hrm_users` (`id`, `username`, `password_hash`, `full_name`, `role_id`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'admin', '$2y$12$jCmLHF.EKFF7CFms8WIO5.EQrIXvNo8w24l6v7VOsATVwpb3aEUZ6', 'Quản trị viên HRM', 1, 1, '2026-12-19 02:51:31', '2026-12-20 09:07:30'),
(2, 'nhanvien', '$2y$12$jCmLHF.EKFF7CFms8WIO5.EQrIXvNo8w24l6v7VOsATVwpb3aEUZ6', 'Nguyễn An', 2, 1, '2026-12-19 02:51:31', '2026-12-20 07:37:04'),
(3, 'CD001', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Thanh Dung', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(4, 'CD002', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thành', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(5, 'CD003', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị An', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(6, 'CD005', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Thanh Thúy', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(7, 'CD006', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Mỹ Linh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(8, 'CD007', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Lý', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(9, 'CD008', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Lan Hương', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(10, 'CD012', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Kim Thu', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(11, 'CD015', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Hồng Ly', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(12, 'CD016', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Hoài', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(13, 'CD019', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hồng', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(14, 'CD020', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Phương', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(15, 'CD023', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Thu Thảo', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(16, 'CD025', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Thúy', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(17, 'CD026', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Hằng', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(18, 'CD027', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Hải', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(19, 'CD028', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Hồ', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(20, 'CD029', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Xuân', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(21, 'CD030', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Hà', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(22, 'CD031', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lý Thị Bẩy', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(23, 'CD032', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Thanh Hương', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(24, 'CD034', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thảo', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(25, 'CD036', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Tính', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(26, 'CD038', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hòa', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(27, 'CD040', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Hoa', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(28, 'CD042', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đinh Thị Tâm', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(29, 'CD043', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Lụa', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(30, 'CD045', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Huyền', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(31, 'CD046', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Bá Oanh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(32, 'CD047', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đào Thị Nguyệt', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(33, 'CD048', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bùi Thị Ngọc Loan', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(34, 'CD051', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Mai', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(35, 'CD052', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Tiến Dũng', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(36, 'CD055', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phùng Thị Thu Huyền', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(37, 'CD056', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lý Thị Mói', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(38, 'CD057', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Điệp', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(39, 'CD059', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Vi', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(40, 'CD060', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Minh Nguyệt', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(41, 'CD061', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Thanh Huyền', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(42, 'CD062', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Hà', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(43, 'CD063', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Hương', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(44, 'CD064', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hương', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(45, 'CD066', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thu Giang', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(46, 'CD068', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Diệu Linh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(47, 'CD069', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Quỳnh Trang', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(48, 'CD071', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Quàng Thị Thin', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(49, 'CD072', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê  Hồng Thắm', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(50, 'CD074', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Yến', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(51, 'CD075', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trịnh Thị Thu Thảo', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(52, 'CD076', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Phượng', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(53, 'CD081', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Nga', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(54, 'CD082', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bùi Thị Hải', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(55, 'CD084', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hiền', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(56, 'CD085', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Vân', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(57, 'CD086', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Bẩy', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(58, 'CD088', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Ngọc', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(59, 'CD089', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Nguyệt', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(60, 'CD090', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hương', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(61, 'CD092', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Minh Hà', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(62, 'CD094', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Diễm Hương', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(63, 'CD095', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Dinh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(64, 'CD096', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Kiều', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(65, 'CD097', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Xinh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(66, 'CD098', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bằng Thị Sự', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(67, 'CD099', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Kim Ngân', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(68, 'CD102', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Mói', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(69, 'CD104', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'TrầnThị Hạnh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(70, 'CD105', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Loan', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(71, 'CD106', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị Chinh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(72, 'CD107', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thủy', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(73, 'CD109', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Ngọc Liên', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(74, 'CD112', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Thị Thu Anh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(75, 'CD115', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Mừng', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(76, 'CD117', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Kiều', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(77, 'CD118', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hoa', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(78, 'CD119', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Sáu', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(79, 'CD120', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Mai', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(80, 'CD121', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Thoa', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(81, 'CD123', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Thanh', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(82, 'CD124', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Ngọc Hà', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(83, 'CD125', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị Hợi', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(84, 'CD126', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hiển', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(85, 'CD127', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Trang', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(86, 'CD128', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Hoa', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(87, 'CD133', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Cao Thị Hường', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(88, 'CD134', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Khuyên', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(89, 'CD135', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phùng Thị Hải', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(90, 'CD136', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Thân Thị Huy', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(91, 'CD137', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Tình', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(92, 'CD138', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Thị Thúy', 2, 1, '2026-12-22 09:11:21', '2026-12-22 09:11:21'),
(93, 'CD139', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Hà Thương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(94, 'CD140', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Dung', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(95, 'CD141', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Bích', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(96, 'CD143', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Mai', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(97, 'CD144', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Diệu Thơm', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(98, 'CD145', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lại Thị Ngọc Hà', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(99, 'CD147', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Vân', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(100, 'CD151', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Mơ', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(101, 'CD154', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Thị Thu', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(102, 'CD155', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Anh Tuấn', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(103, 'CD156', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Chu Thị Thúy Nga', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(104, 'CD157', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bùi Ngọc Thanh', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(105, 'CD159', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Phượng', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(106, 'CD160', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Thủy', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(107, 'CD163', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Chu Thị Thanh Hảo', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(108, 'CD164', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thanh', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(109, 'CD166', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Thị Vân Anh', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(110, 'CD167', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Mơ', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(111, 'CD169', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị Nhị', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(112, 'CD170', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Hồng Phong', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(113, 'CD172', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thư', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(114, 'CD173', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Hằng', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(115, 'CD178', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Nga', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(116, 'CD179', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Lan', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(117, 'CD180', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Long', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(118, 'CD181', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Thị Thanh Huyền', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(119, 'CD182', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đàm Thị Gái', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(120, 'CD183', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Doãn Thị Thúy', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(121, 'CD184', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hường', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(122, 'CD185', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nông Thị Biên', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(123, 'CD187', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Lê', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(124, 'CD189', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(125, 'CD190', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị Yến', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(126, 'CD192', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hoàn', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(127, 'CD193', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trịnh Khánh Duyên', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(128, 'CD194', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thi', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(129, 'CD196', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Trang', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(130, 'CD199', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Hoàng Mai', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(131, 'CD201', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lương Thị Lan', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(132, 'CD202', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Phương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(133, 'CD203', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Dư', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(134, 'CD205', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Kiều Thị Thanh Hương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(135, 'CD206', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trịnh Lê Hương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(136, 'CD208', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bằng Thị Thủy', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(137, 'CD210', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Huy Quang', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(138, 'CD212', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Thúy Vân', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(139, 'CD214', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Vân', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(140, 'CD215', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Lan Anh', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(141, 'CD216', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Luyến', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(142, 'CD217', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Truyền', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(143, 'CD218', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hợi', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(144, 'CD219', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Anh Tú', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(145, 'CD221', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Khánh', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(146, 'CD222', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Thanh', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(147, 'CD223', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Kim Dung', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(148, 'CD224', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Phượng', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(149, 'CD225', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Thị Thanh Nhàn', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(150, 'CD228', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lý Thị Nhàn', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(151, 'CD230', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Thị Thức', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(152, 'CD231', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phùng Thị Thủy', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(153, 'CD232', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Thuỳ Dương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(154, 'CD234', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Quang Đàm', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(155, 'CD235', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Thu Thảo', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(156, 'CD236', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Tình', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(157, 'CD239', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Quang Trường', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(158, 'CD240', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hoa', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(159, 'CD242', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Văn Hùng', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(160, 'CD243', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Thọ', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(161, 'CD245', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lại Thị Hoa', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(162, 'CD246', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hồng', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(163, 'CD248', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Trung', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(164, 'CD251', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Trang', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(165, 'CD252', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Văn Công', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(166, 'CD255', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Văn Nghìn', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(167, 'CD468', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Thị Mai', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(168, 'CD257', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lục Văn Hòa', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(169, 'huutuank23tin', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Hữu Tuấn', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(170, 'CD258', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Lệ Thu', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(171, 'CD259', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thanh Hiệu', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(172, 'CD260', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Hoa', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(173, 'CD261', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Văn Bình', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(174, 'CD262', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Mỹ', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(175, 'CD264', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Chu Văn Vượng', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(176, 'CD265', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Tư', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(177, 'CD266', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Loan', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(178, 'CD267', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Đình Nhâm', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(179, 'CD268', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Quốc Bảo', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(180, 'CD269', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Bẩy', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(181, 'CD271', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Văn Bình', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(182, 'CD273', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Xuân', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(183, 'CD275', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Hải Yến', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(184, 'CD276', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thuý', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(185, 'CD277', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Ngoan', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(186, 'CD278', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Cao Thị Mùa', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(187, 'CD279', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(188, 'CD280', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Huệ', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(189, 'CD283', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Anh Khuyên', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(190, 'CD284', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vương Thị Ngọc', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(191, 'CD285', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Bích Phương', 2, 1, '2026-12-22 09:11:22', '2026-12-22 09:11:22'),
(192, 'CD286', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bùi Thị Yến', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(193, 'CD287', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Như', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(194, 'CD288', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thanh Nga', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(195, 'CD289', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị Viền', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(196, 'CD290', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Thành Long', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(197, 'CD293', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Ánh Dương', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(198, 'CD294', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đàm Thị Thu Thảo', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(199, 'CD295', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Phương Nhung', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(200, 'CD296', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Nhung', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(201, 'CD298', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Lương', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(202, 'CD299', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Cẩm Thạch', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(203, 'CD303', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'La Thúy Hoa Nụ', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(204, 'CD305', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bùi Thị Viết', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(205, 'CD307', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Tâm', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(206, 'CD309', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Loan', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(207, 'CD310', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Hữu Cảnh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(208, 'CD311', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Vân', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(209, 'CD312', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Thúy', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(210, 'CD313', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Sáu', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(211, 'CD316', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Dung', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(212, 'CD317', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Tình', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(213, 'CD318', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Quang Sơn', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(214, 'CD320', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bùi Thị Toán', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(215, 'CD321', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Kiều Thị Hương', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(216, 'CD322', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Thu Thảo', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(217, 'CD327', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hồng', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(218, 'CD328', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Thúy Hằng', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(219, 'CD330', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Ngọc Oanh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(220, 'CD331', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Dỏng', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(221, 'CD332', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Hai', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(222, 'CD334', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Kim Dung', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(223, 'CD335', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Thị Kim Ngân', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(224, 'CD336', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Thu Hiền', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(225, 'CD337', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Mai Hương', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(226, 'CD338', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tiêu Thị Thu Hương', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(227, 'CD340', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Kim Tuyến', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(228, 'CD341', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dư Thị Vân', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(229, 'CD345', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lương Thị Cam', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(230, 'CD347', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đinh Thị Thúy', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(231, 'CD351', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Thùy Linh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(232, 'CD355', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Lan Anh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(233, 'CD356', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Bình', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(234, 'CD358', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'La Thị Hậu', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(235, 'CD359', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Long', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(236, 'CD360', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Mạnh Cường', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(237, 'CD361', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Yến', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(238, 'CD363', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lương Thị Lụa', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(239, 'CD364', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Quỳnh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(240, 'CD365', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Vân Anh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(241, 'CD366', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Kim Anh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(242, 'CD367', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thảo', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(243, 'CD368', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Trang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(244, 'CD372', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Lê Hồng Ngọc', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(245, 'CD373', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tạ Văn Quý', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(246, 'CD378', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lục Văn Xuân', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(247, 'CD383', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Cúc', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(248, 'CD385', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Văn Hùng', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(249, 'CD386', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bằng Văn Trung', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(250, 'CD387', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Trang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(251, 'CD388', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hải Yến', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(252, 'lambnck99', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Văn Lâm', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(253, 'CD390', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hải Minh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(254, 'CD391', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hạnh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(255, 'CD392', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Mão', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(256, 'CD393', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thúy Nga', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(257, 'CD395', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Giang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(258, 'CD398', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hưởng', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(259, 'CD399', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Sỹ Hào', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(260, 'CD402', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lương Thị Mỹ Trang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(261, 'CD405', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Nhỡ', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(262, 'CD406', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Anh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(263, 'CD418', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Đình Khiêm', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(264, 'CD419', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Trọng Khang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(265, 'CD425', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phùng Quang Kiển', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(266, 'CD433', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Văn Khánh Duy', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(267, 'CD436', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Thủy', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(268, 'CD438', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Huyền Trang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(269, 'CD456', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Sáu', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(270, 'CD458', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Út', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(271, 'CD460', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Cao Thùy Linh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(272, 'CD462', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Nguyệt Anh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(273, 'CD463', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Kiều Thị Sinh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(274, 'CD465', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Hồng Quân', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(275, 'CD467', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Từ Thị Nguyệt', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(276, 'CD469', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Thị Ngọc Anh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(277, 'CD483', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Nhã', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(278, 'CD492', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Diệu Linh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(279, 'CD494', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thu Trang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(280, 'CD499', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Kim Thi', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(281, 'CD535', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Đình Thức', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(282, 'CD555', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Vân Anh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(283, 'CD559', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thùy Linh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(284, 'CD561', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Oanh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(285, 'CD565', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị  Thương', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(286, 'CD567', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nông Thị Bông', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(287, 'CD568', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hải Hà', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(288, 'CD569', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hạ Thị Giang', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(289, 'CD585', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Thị Thảo', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(290, 'CD587', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Định', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(291, 'CD588', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị Ngần', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(292, 'CD589', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bạch Thị Ánh', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(293, 'TEST112', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'test', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(294, 'XD110', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 110', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(295, 'XD112', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 112', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(296, 'XD113', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 113', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(297, 'XD115', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 115', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(298, 'XD116', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 116', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(299, 'XD118', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 118', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(300, 'XD119', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 119', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(301, 'XD120', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 120', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(302, 'XD121', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 121', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(303, 'XD122', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 122', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(304, 'XD123', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 123', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(305, 'XD125', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 125', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(306, 'XD126', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 126', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(307, 'XD128', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 128', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(308, 'XD129', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 129', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(309, 'XD130', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 130', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(310, 'XD131', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 131', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(311, 'XD132', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 132', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(312, 'XD133', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 133', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(313, 'XD135', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 135', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(314, 'XD136', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 136', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(315, 'XD138', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 138', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(316, 'XD139', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 139', 2, 1, '2026-12-22 09:11:23', '2026-12-22 09:11:23'),
(317, 'XD150', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 150', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(318, 'XD151', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 151', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(319, 'XD152', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 152', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(320, 'XD153', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 153', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(321, 'XD155', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 155', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(322, 'XD156', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 156', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(323, 'XD158', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 158', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(324, 'XD159', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 159', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(325, 'XD160', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 160', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(326, 'XD161', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 161', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(327, 'XD233', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 233', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(328, 'XD256', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 256', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(329, 'XD259', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 259', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(330, 'XD260', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 260', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(331, 'XD261', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 261', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(332, 'XD262', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 262', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(333, 'XD2633', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 263', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(334, 'XD265', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 265', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(335, 'XD266', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 266', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(336, 'XD268', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 268', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(337, 'XD269', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 269', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(338, 'XD285', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 285', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(339, 'XD286', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 286', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(340, 'XD320', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 320', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(341, 'XD321', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 321', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(342, 'XD322', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 322', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(343, 'XD323', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 323', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(344, 'XD324', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 324', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(345, 'XD326', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 326', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(346, 'XD329', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 329', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(347, 'XD330', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 330', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(348, 'XD331', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 331', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(349, 'XD355', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 355', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(350, 'XD523', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 523', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(351, 'XD525', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 525', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(352, 'XD526', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 526', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(353, 'XD528', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 528', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(354, 'XD529', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 529', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(355, 'XD530', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 530', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(356, 'XD531', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 531', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(357, 'XD532', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 532', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(358, 'XD533', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 533', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(359, 'XD536', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 536', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(360, 'XD538', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 538', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(361, 'XD539', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 539', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(362, 'XD601', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 601', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(363, 'XD602', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 602', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(364, 'XD603', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 603', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(365, 'XD605', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 605', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(366, 'XD606', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 606', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(367, 'XD652', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 652', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(368, 'XD666', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 666', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24');
INSERT INTO `hrm_users` (`id`, `username`, `password_hash`, `full_name`, `role_id`, `is_active`, `created_at`, `updated_at`) VALUES
(369, 'XD888', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 888', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(370, 'XD999', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 999', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(371, 'XD2222', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 2222', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(372, 'XD3333', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 3333', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(373, 'XD166', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 166', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(374, 'XD6888', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 6888', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(375, 'XD22222', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 22222', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(376, 'xedien', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 000', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(377, 'XD88888', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 88888', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(378, 'XD336', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 336', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(379, 'XD518', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 518', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(380, 'XD519', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 519', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(381, 'XD520', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 520', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(382, 'XD521', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 521', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(383, 'XD522', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 522', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(384, 'XD611', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 611', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(385, 'XD013', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 013', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(386, 'XD612', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 612', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(387, 'XD615', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 615', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(388, 'XD629', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 629', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(389, 'XD618', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 618', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(390, 'XD619', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 619', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(391, 'XD620', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 620', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(392, 'XD622', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 622', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(393, 'XD001', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 001', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(394, 'XD002', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 002', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(395, 'XD003', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 003', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(396, 'XD008', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 008', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(397, 'XD010', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 010', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(398, 'XD011', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 011', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(399, 'XD012', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 012', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(400, 'XD015', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 015', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(401, 'XD016', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 016', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(402, 'XD018', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 018', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(403, 'XD019', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 019', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(404, 'XD020', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 020', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(405, 'XD021', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 021', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(406, 'XD022', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 022', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(407, 'XD006', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 006', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(408, 'XD23', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 023', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(409, 'XD025', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 025', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(410, 'XD026', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 026', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(411, 'XD028', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 028', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(412, 'XD029', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 029', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(413, 'XD031', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 031', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(414, 'XD032', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 032', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(415, 'XD034', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 034', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(416, 'XD035', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 035', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(417, 'XD037', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 037', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(418, 'XD038', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 038', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(419, 'XD039', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 039', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(420, 'XD041', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 041', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(421, 'XD046', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 046', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(422, 'XD050', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 050', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(423, 'XD052', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 052', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(424, 'XD055', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 055', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(425, 'XD056', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 056', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(426, 'XD058', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 058', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(427, 'XD059', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 059', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(428, 'XD060', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 060', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(429, 'XD061', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 061', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(430, 'XD062', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 062', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(431, 'XD063', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 063', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(432, 'XD064', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 064', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(433, 'XD065', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 065', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(434, 'XD066', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 066', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(435, 'XD068', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 068', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(436, 'XD069', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 069', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(437, 'XD081', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 081', 2, 1, '2026-12-22 09:11:24', '2026-12-22 09:11:24'),
(438, 'XD082', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 082', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(439, 'XD083', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 083', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(440, 'XD085', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 085', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(441, 'XD086', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 086', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(442, 'XD087', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 087', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(443, 'XD088', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 088', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(444, 'XD089', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 089', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(445, 'XD090', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 090', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(446, 'XD091', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 091', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(447, 'XD093', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 093', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(448, 'XD096', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 096', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(449, 'XD098', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 098', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(450, 'XD099', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 099', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(451, 'XD100', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 100', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(452, 'XD102', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 102', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(453, 'XD103', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 103', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(454, 'XD104', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 104', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(455, 'XD105', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 105', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(456, 'XD106', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 106', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(457, 'XD108', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 108', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(458, 'XD109', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 109', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(459, 'XD191', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 191', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(460, 'XD211', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 211', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(461, 'XD218', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 218', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(462, 'XD220', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 220', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(463, 'XD221', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 221', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(464, 'XD223', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 223', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(465, 'XD225', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 225', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(466, 'XD226', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 226', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(467, 'XD228', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 228', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(468, 'XD229', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 229', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(469, 'XD230', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 230', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(470, 'XD231', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 231', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(471, 'XD232', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 232', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(472, 'XD235', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 235', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(473, 'XD005', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 005', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(474, 'XD299', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 299', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(475, 'XD300', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 300', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(476, 'XD302', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 302', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(477, 'XD310', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 310', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(478, 'XD311', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 311', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(479, 'XD333', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 333', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(480, 'XD335', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 335', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(481, 'XD339', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 339', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(482, 'XD359', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 359', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(483, 'XD360', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 360', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(484, 'XD361', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 361', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(485, 'XD362', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 362', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(486, 'XD363', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 363', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(487, 'XD364', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 365', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(488, 'XD365', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 365', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(489, 'XD366', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 366', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(490, 'XD368', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 368', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(491, 'XD398', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 398', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(492, 'XD500', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 500', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(493, 'XD501', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 501', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(494, 'XD502', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 502', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(495, 'XD503', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 503', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(496, 'XD505', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 505', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(497, 'XD506', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 506', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(498, 'XD509', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 509', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(499, 'XD510', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 510', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(500, 'XD512', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 512', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(501, 'XD513', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 513', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(502, 'XD515', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 515', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(503, 'XD516', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 516', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(504, 'XD553', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 553', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(505, 'XD600', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 600', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(506, 'XD9999', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 9999', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(507, 'XD092', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 092', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(508, 'XD192', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 192', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(509, 'baoduong', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Fairway', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(510, 'SR888_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Fairway', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(511, 'SR525', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Rough', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(512, 'BD_SR370', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt cổ chíp Fairway', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(513, 'BD_GP400', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Tee', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(514, 'BD_3250_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Tee', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(515, 'BD_MG70_STS27', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt cổ Green', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(516, 'BD_TR3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy Cắt Rough', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(517, 'BD_LM535E', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy Cắt Rough', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(518, 'LM526', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy Cắt Rough', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(519, 'BD_1250', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy phun hoá chất Multi Pro', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(520, 'BD_1750', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy phun hoá chất Multi Pro', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(521, 'BD_DS_175', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy phun hoá chất SPRAYTEK', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(522, 'BD_TE_44912', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy lu Green GREENSPRO 1240 ROLLER', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(523, 'BD_TRUCUT', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy bấm mép Green', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(524, 'BD_RYAN', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt cỏ tấm', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(525, 'BD_MANTAWAY', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy xới cỏ', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(526, 'BD_648', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy đục Green', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(527, 'BD_846', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy đục Fairway', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(528, 'METE_R_MATIC_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy rắc cát', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(529, 'BD_M_4BS_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy rắc cát Special', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(530, 'BD_1200A', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cào băng cơ', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(531, 'BD_XM1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy &#40;1&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(532, 'BD_XM2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy &#40;2&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(533, 'BD_XM3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy &#40;3&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(534, 'BD_XM4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy &#40;4&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(535, 'BD_XM5', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy &#40;5&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(536, 'BD_XM6', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy 88-H1-24551', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(537, 'BD_XM7', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy 88K-4839', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(538, 'BD_XRP1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe rắc phân đẩy tay &#40;1&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(539, 'BD_XRP2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe rắc phân đẩy tay &#40;2&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(540, 'BD_XRP3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe rắc phân đẩy tay &#40;3&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(541, 'BD_XRP4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe rắc phân đẩy tay &#40;4&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(542, 'BD_TE44701', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Thiết bị rắc cát PROPASS 200', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(543, 'BD_500', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Thùng hút + xới Suppe 500', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(544, 'BD_365_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cưa 365 &#40;1&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(545, 'BD_365_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cưa 365 &#40;2&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(546, 'BD_UA004G', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cưa Makita UA004G', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(547, 'BD_FLEX2120_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green &#40;Greensmaster - Flex2120&#41; &#40;1&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(548, 'BD_FLEX2120_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green (Greensmaster - Flex2120) (2)', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(549, 'BD_FLEX2120', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green (Greensmaster - Flex2120) (3)', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(550, 'BD_FLEX2120_4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green &#40;Greensmaster - Flex2120&#41; &#40;4&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(551, 'BD_FLEX2120_5', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green &#40;Greensmaster - Flex2120&#41; &#40;5&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(552, 'BD_FLEX21_3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green &#40;Greensmaster - Flex21&#41; &#40;3&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(553, 'BD_FLEX21_4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green &#40;Greensmaster - Flex21&#41; &#40;4&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(554, 'BD_FLEX21_5', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green &#40;Greensmaster - Flex21&#41; &#40;5&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(555, 'BD_SHIBAURA_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;1&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(556, 'BD_SHIBAURA_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;2&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(557, 'BD_SHIBAURA_3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;3&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(558, 'BD_SHIBAURA_4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;4&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(559, 'BD_SHIBAURA_5', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;5&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(560, 'BD_SHIBAURA_6', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;6&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(561, 'BD_SHIBAURA_7', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;7&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(562, 'BD_SHIBAURA_8', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;8&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(563, 'BD_SHIBAURA_9', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Green Shibaura &#40;9&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(564, 'BD_TSUCHIYA_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt cổ green TSUCHIYA &#40;1&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(565, 'BD_TSUCHIYA_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt cổ green TSUCHIYA &#40;2&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(566, 'BD_BHX2500', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi cầm tay BHX 2500', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(567, 'BD_EB7660TH_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Makita EB7660TH &#40;1&#41;', 2, 1, '2026-12-22 09:11:25', '2026-12-22 09:11:25'),
(568, 'BD_EB7660TH_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Makita EB7660TH &#40;2&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(569, 'BD_570BTS_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Husqvarna 570BTS &#40;1&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(570, 'BD_570BTS_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Husqvarna 570BTS &#40;2&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(571, 'BD_570BTS_3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Husqvarna 570BTS &#40;3&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(572, 'BD_570BTS_4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Husqvarna 570BTS &#40;4&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(573, 'BD_570BTS_5', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Husqvarna 570BTS &#40;5&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(574, 'BD_570BTS_6', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai Husqvarna 570BTS &#40;6&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(575, 'BD_TORO', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đầu thổi Toro', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(576, 'BD_CONECO', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đầu thổi CONECO', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(577, 'BD_ALLEN_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt băng cơ Allen &#40;1&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(578, 'BD_ALLEN_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt băng cơ Allen &#40;2&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(579, 'BD_ALLEN_3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt băng cơ Allen &#40;3&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(580, 'BD_ALLEN_4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt băng cơ Allen &#40;4&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(581, 'BD_ALLEN_5', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt băng cơ Allen &#40;5&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(582, 'BD_ALLEN_6', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt băng cơ Allen &#40;6&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(583, 'BD_KEENG_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;1&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(584, 'BD_KEENG_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;2&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(585, 'BD_KEENG_3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;3&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(586, 'BD_KEENG_4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;4&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(587, 'BD_KEENG_5', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;5&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(588, 'BD_KEENG_6', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;6&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(589, 'BD_KEENG_7', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;7&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(590, 'BD_KEENG_8', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;8&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(591, 'BD_KEENG_9', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;9&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(592, 'BD_KEENG_10', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;10&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(593, 'BD_KEENG_11', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;11&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(594, 'BD_KEENG_12', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;12&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(595, 'BD_KEENG_13', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;13&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(596, 'BD_KEENG_14', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;14&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(597, 'BD_KEENG_15', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;15&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(598, 'BD_KEENG_16', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;16&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(599, 'BD_KEENG_17', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;17&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(600, 'BD_KEENG_18', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;18&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(601, 'BD_88C_16193', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe ô tô Hoa Mai 88C - 16193', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(602, 'BD_88C_28785', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe ô tô Hoa Mai 88C-28785', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(603, 'BD_D22F', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đầu kéo Kubota D22F', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(604, 'BD_L5018', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy Kubta xúc lật L5018', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(605, 'BD_CL504', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe đầu kéo CL504', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(606, 'BD_TN55', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe NEW HOLLAND TN55', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(607, 'BD_RX302', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy xúc RX302', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(608, 'BD_LT200', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đầu kéo SNAPPER LT200', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(609, 'BD_SMZ95', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đầu kéo Kubota SMZ95', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(610, 'BD_HAN', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy hàn', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(611, 'BD_MCB350', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt bàn 350', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(612, 'BD_MAI-ĐIEN', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy mài điện cầm tay', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(613, 'BD_VIT', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Súng bắn vít', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(614, 'BD_NEN_KHI', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy nén khí', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(615, 'BD_MAI_GREEN', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy mài Green', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(616, 'BD_THUNG_01', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Thùng chở máy', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(617, 'BD_THUNG_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Thùng kéo của đầu kéo CL504', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(618, 'BD_XMD_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy điện &#40;1&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(619, 'BD_XMD_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy điện &#40;2&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(620, 'BD_XMD_3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe máy điện &#40;3&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(621, 'BC_UR55', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy xúc UR55', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(622, 'BD_LELY', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Thùng rắc phân Lely', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(623, 'BD_BA_BANH', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe 3 bánh', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(624, 'BD_LM318', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Rough LM318', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(625, 'BD_XD_092', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 092 - Yamaha', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(626, 'BD_XD_162', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện162 - Clubs Car', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(627, 'BD_DAU_THOI', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đầu thổi &#40;3&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(628, 'BD_BARONESS', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cào băng cơ BARONESS', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(629, 'BD_EB7001', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai EB7001 &#40;1&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(630, 'BD_XD_612', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 618 - Ezigo', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(631, 'BD_LM745E', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Rough LM745E', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(632, 'BD_TM565', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy cắt Rough TM565', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(633, 'TC02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tạ Thị Hà', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(634, 'BD_XD_515', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 515 - Ezigo', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(635, 'BD_XD_620', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 620- Ezigo', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(636, 'BD_XD_622', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Xe điện 622 - Ezigo', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(637, 'STIHLBR700', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai STIHL BR 700 (1)', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(638, 'STIHLBR700_1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai STIHL BR 700 (5)', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(639, 'STIHLBR700_3', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai STIHL BR 700 &#40;3&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(640, 'STIHLBR700_4', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai STIHL BR 700 &#40;4&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(641, 'STIHLBR700_2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai STIHL BR 700 &#40;2&#41;', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(642, 'CD050', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Thanh', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(643, 'letan9', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lễ Tân 9', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(644, 'CD165', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Mai Thị Thanh Huyền', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(645, 'CD191', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nghiêm Thị Tuyết Giang', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(646, 'CD018', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Văn Nam', 2, 1, '2026-12-22 09:11:26', '2026-12-22 09:11:26'),
(647, 'stihlbr350', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy thổi đeo vai STIHL BR350', 2, 1, '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(648, 'shibaura364', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đầu kéo SHIBAURA364', 2, 1, '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(649, 'CD281', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Hương Giang', 2, 1, '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(650, 'CD282', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đào Ngọc Trâm', 2, 1, '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(651, 'CD065', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Thị Thanh Thảo', 2, 1, '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(652, 'CD291', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Ngọc Hiền', 2, 1, '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(653, 'CD033', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lương Thị Lệ Giang', 2, 1, '2026-12-22 09:11:27', '2026-12-22 09:11:27'),
(654, 'CD067', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Chinh', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(655, 'CD292', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Kim Dung', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(656, 'CD300', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thuỳ Dương', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(657, 'CD308', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Mỹ', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(658, 'CD315', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị NHã Phương', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(659, 'CD070', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Linh', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(660, 'CD326', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thanh Thuỷ', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(661, 'CD329', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phùng Thanh Huyền', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(662, 'CD333', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Tuấn Quỳnh', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(663, 'CD073', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lương Dự Tính', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(664, 'CD162', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đinh Thị Thuỳ Trang', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(665, 'CD186', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Hằng', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(666, 'CD079', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lương Văn Trà', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(667, 'CD080', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Văn Thái', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(668, 'CD083', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Quốc Việt', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(669, 'CD087', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Thuỷ', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(670, 'CD039', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đinh Văn Hướng', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(671, 'CD110', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đinh Văn Lực', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(672, 'CD116', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Quảng', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(673, 'CD171', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thu Hiền', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(674, 'CD174', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tiêu Thị Kim Ngân', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(675, 'CD175', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Loan', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(676, 'CD177', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lý Thị Huyền', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(677, 'BD_MAI_GUONG', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy mài guồng xoắn ly tâm', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(678, 'BD_BAN_OC', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Súng bắn ốc', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(679, 'BD_MAI_PIN', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy mài pin cầm tay', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(680, 'BD_KHOAN_BAN', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy khoan bàn', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(681, 'B01', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Văn Hiếu', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(682, 'B02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Văn Long', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(683, 'B03', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Mói', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(684, 'B04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Nhung', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(685, 'B05', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Thị Cháo', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(686, 'B06', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Đức Mạnh', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(687, 'B07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Văn Hải', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(688, 'B08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Thực', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(689, 'B09', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Quách Văn Thường', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(690, 'B10', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thanh Chầm', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(691, 'B11', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Tám', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(692, 'B12', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Văn An', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(693, 'B13', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Loan', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(694, 'BD01', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Hêu', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(695, 'BD02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Văn Chương', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(696, 'BD03', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Chu Văn Sáu', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(697, 'BD04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Kiều Văn Thực', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(698, 'KD09', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Minh Hải', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(699, 'BD07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Quốc Hợi', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(700, 'BD08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Đình Hồng', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(701, 'BD10', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hải A', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(702, 'BD11', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Văn Bảo', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(703, 'BD12', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Văn Bình', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(704, 'BD13', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Khiếu Thị Ánh', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(705, 'BD16', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Mói', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(706, 'BD18', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Luận', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(707, 'BD19', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bùi Văn Sách', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(708, 'BD20', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Cúc', 2, 1, '2026-12-22 09:11:28', '2026-12-22 09:11:28'),
(709, 'BD21', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Vân', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(710, 'BD22', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Văn Ba', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(711, 'BD23', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Văn Bình', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(712, 'BD24', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Văn Châu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(713, 'BD25', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Bằng Thị Sáu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(714, 'BD26', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Sáu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(715, 'BD27', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lý Thị Luận', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(716, 'BD29', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Văn Sáu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(717, 'BD31', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Lan', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(718, 'BD32', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Chu Thị Hai', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(719, 'BD33', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Văn Ba', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(720, 'BD35', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thương Huyền', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29');
INSERT INTO `hrm_users` (`id`, `username`, `password_hash`, `full_name`, `role_id`, `is_active`, `created_at`, `updated_at`) VALUES
(721, 'BD37', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Cao Xuân Hà', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(722, 'BD40', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Mói', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(723, 'BD42', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Thị Sinh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(724, 'BD43', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Yến', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(725, 'BD44', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Văn Tài', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(726, 'BD45', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Văn Tùng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(727, 'BD46', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Cao Văn Mạnh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(728, 'BD47', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Văn Hậu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(729, 'BD48', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Văn Khang', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(730, 'BD49', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Hà Năm', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(731, 'BD51', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Văn Thanh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(732, 'BD52', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Thị Vòng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(733, 'BD53', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Ghi', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(734, 'BD54', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'La Thị Ba', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(735, 'BD56', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Hằng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(736, 'BD57', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Tửu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(737, 'BD58', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Niên', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(738, 'BD59', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Phương', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(739, 'BD61', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Chu Văn Năm', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(740, 'BD63', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thúy Hà', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(741, 'BD66', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Lan', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(742, 'BD67', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tạ Thị Sáu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(743, 'BD68', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Nhung', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(744, 'BD69', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Chu Thị Vòng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(745, 'BD70', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Mói', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(746, 'BD72', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Khánh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(747, 'BD73', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Thị Ba', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(748, 'BD75', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Mười', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(749, 'BD76', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Xuân', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(750, 'BD79', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Ngọc Anh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(751, 'BD80', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Thị Hoa', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(752, 'BD81', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Tĩnh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(753, 'BD82', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thế Hùng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(754, 'BD83', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Khắc Lợi', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(755, 'BD84', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Văn Đức', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(756, 'BD85', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'La Thị Tư', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(757, 'BT01', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Vĩ Đại', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(758, 'BT02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Đức Hiển', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(759, 'BT04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Hùng &#40;A&#41;', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(760, 'BT05', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Hùng  (B)', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(761, 'BT06', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lục Văn Dũng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(762, 'BT07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Hải Châu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(763, 'CS01', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Thị Hoa', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(764, 'CS02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Thị Ngọc Mai', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(765, 'CS04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thùy Linh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(766, 'CS06', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hồng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(767, 'CS07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nghiêm Thị Tuyết Hương', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(768, 'CS08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Ngọc Huyền', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(769, 'CS09', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Thủy', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(770, 'CS10', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Hiền', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(771, 'CS11', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Thị Thu Hường', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(772, 'CS12', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Mừng', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(773, 'CS13', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Trần', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(774, 'CS14', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Văn Hảo', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(775, 'CS17', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Văn Hợp', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(776, 'CS19', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Hậu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(777, 'CS22', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Sỹ Tiến', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(778, 'CS23', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Thanh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(779, 'DH02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Sỹ Nhật', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(780, 'DH03', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thành Luân', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(781, 'DH04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Văn Thanh', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(782, 'DH05', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lưu Trí Hiếu', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(783, 'DH06', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Ngọc Quang', 2, 1, '2026-12-22 09:11:29', '2026-12-22 09:11:29'),
(784, 'DH07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Minh Thanh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(785, 'DH08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Thảo', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(786, 'DH09', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tô Đình Khải', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(787, 'DH10', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Trọng Quyết', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(788, 'DH11', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Ngọc Diện', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(789, 'DH12', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lục Văn Thủy', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(790, 'DH14', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Phượng Động', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(791, 'DH15', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Văn Bốn', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(792, 'DH17', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Văn Lợi', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(793, 'DH18', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Đức Nuôi', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(794, 'DH19', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Quốc Hưng', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(795, 'DH21', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Vũ Quang Âu', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(796, 'DH22', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Trường Giang', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(797, 'DH25', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Tiến Hưng', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(798, 'DH26', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lại Quốc Đạt', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(799, 'DH28', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Huy Du', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(800, 'DH29', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Tiến Thường', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(801, 'DH30', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trương Quang Trường', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(802, 'DH31', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Văn Thái', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(803, 'KD02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Ngọc Huyền', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(804, 'KD03', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Kim Oanh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(805, 'KD04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Khổng Thị Yến', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(806, 'KD05', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nông Thị Lan', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(807, 'KD06', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hà', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(808, 'KD07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tô Thị Linh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(809, 'KD08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lại Hùng Dũng', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(810, 'NH01', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Thị Hương', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(811, 'NH02', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thị Liên', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(812, 'NH04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Huyền Trang', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(813, 'NH05', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Ngọc Bích', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(814, 'NH06', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nông Thị Thanh Loan', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(815, 'NH07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phó Thị Sang', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(816, 'NH08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Thế Mạnh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(817, 'NH10', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Phương Thanh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(818, 'NH11', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Hoàng Thị Hiền', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(819, 'NH13', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lý Thị Phượng', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(820, 'NH15', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Lưu Ly', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(821, 'NH16', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đặng Thị Hạnh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(822, 'NH18', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phạm Thị Thu Hằng', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(823, 'NH19', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Hồng Ngọc', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(824, 'NH20', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Hằng', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(825, 'TC01', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Phan Kim Nhung', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(826, 'TC04', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Bình', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(827, 'TC05', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tống Thị Thảo', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(828, 'TC06', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thị Ngọc Mai', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(829, 'TC07', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Linh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(830, 'TC08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Diệp Văn Bảo', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(831, 'TC09', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Thanh Vân', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(832, 'TC10', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Lệ Thu', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(833, 'DH32', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Sỹ Tâm', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(834, 'DH33', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Dương Đức Thuận', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(835, 'DH35', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đỗ Trung Kiên', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(836, 'CDM1', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đinh Thị Trang', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(837, 'CDM2', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lê Thị Hồng Dân', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(838, 'NH21', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Trần Thị Tuyết', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(839, 'NH22', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Ngô Ngọc Ánh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(840, 'NH23', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Thu Quỳnh', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(841, 'BT08', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Văn Yên', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(842, 'B15', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Lâm Văn Thành', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(843, 'CS15', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Tiên Thị Nhung', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(844, 'CS24', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Nguyễn Ngọc Lan', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(845, 'MAYKEENG19', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;19&#41;', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(846, 'MAYKEENG20', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai (20)', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(847, 'MAYKEENG21', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;21&#41;', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(848, 'MAYKEENG22', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;22&#41;', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(849, 'MAYKEENG23', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Máy keeng cỏ đeo vai &#40;23&#41;', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30'),
(850, 'CD198', '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX', 'Đàm Thị Việt', 2, 1, '2026-12-22 09:11:30', '2026-12-22 09:11:30');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_work_report`
--

DROP TABLE IF EXISTS `hrm_work_report`;
CREATE TABLE `hrm_work_report` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL DEFAULT 0,
  `addtime` int(11) NOT NULL DEFAULT 0,
  `updattime` int(11) NOT NULL DEFAULT 0,
  `title` varchar(500) NOT NULL DEFAULT '',
  `content` text DEFAULT NULL,
  `note` text DEFAULT NULL,
  `link` varchar(255) NOT NULL DEFAULT '',
  `status` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_work_schedule`
--

DROP TABLE IF EXISTS `hrm_work_schedule`;
CREATE TABLE `hrm_work_schedule` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `addtime` int(11) NOT NULL DEFAULT 0,
  `finishtime` int(11) NOT NULL DEFAULT 0,
  `workday` varchar(255) NOT NULL DEFAULT '',
  `day_off` varchar(255) NOT NULL DEFAULT '',
  `total_work` int(11) NOT NULL DEFAULT 0,
  `morning_addtime` varchar(10) NOT NULL DEFAULT '',
  `morning_endtime` varchar(10) NOT NULL DEFAULT '',
  `afternoon_addtime` varchar(10) NOT NULL DEFAULT '',
  `afternoon_endtime` varchar(10) NOT NULL DEFAULT '',
  `morning_work_time` varchar(10) NOT NULL DEFAULT '',
  `afternoon_work_time` varchar(10) NOT NULL DEFAULT '',
  `month` int(11) NOT NULL DEFAULT 0,
  `year` int(11) NOT NULL DEFAULT 0,
  `shift_type` varchar(20) NOT NULL DEFAULT 'HC' COMMENT 'HC | ca1 | ca2 | dem',
  `apply_days` varchar(20) NOT NULL DEFAULT 'mon-fri' COMMENT 'mon-fri | mon-sat | custom',
  `late_allow_min` tinyint(4) NOT NULL DEFAULT 15 COMMENT 'Phút cho phép trễ',
  `break_min` smallint(6) NOT NULL DEFAULT 60 COMMENT 'Phút nghỉ giữa ca',
  `work_coeff` decimal(3,1) NOT NULL DEFAULT 1.0 COMMENT 'Hệ số công chuẩn (1.0 / 0.5)',
  `ot_mode` varchar(10) NOT NULL DEFAULT 'manual' COMMENT 'auto | manual',
  `overnight` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 = ca qua ngày hôm sau'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hrm_work_schedule_day_off`
--

DROP TABLE IF EXISTS `hrm_work_schedule_day_off`;
CREATE TABLE `hrm_work_schedule_day_off` (
  `id` int(11) NOT NULL,
  `schedule_id` int(11) NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL DEFAULT '',
  `day` date DEFAULT NULL,
  `month` int(11) NOT NULL DEFAULT 0,
  `year` int(11) NOT NULL DEFAULT 0,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `note` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc cho view `hrm_checkout_summary`
--
DROP TABLE IF EXISTS `hrm_checkout_summary`;

DROP VIEW IF EXISTS `hrm_checkout_summary`;
CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `hrm_checkout_summary`  AS SELECT `f`.`userid` AS `userid`, cast(from_unixtime(`f`.`start_time`) as date) AS `checkin_date`, count(`f`.`id`) AS `total_checkin_checkout`, min(`f`.`start_time`) AS `first_checkin_time`, max(`f`.`end_time`) AS `last_checkout_time` FROM `hrm_face` AS `f` WHERE `f`.`end_time` > 0 AND `f`.`status` = 2 GROUP BY `f`.`userid`, cast(from_unixtime(`f`.`start_time`) as date) ;

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `hrm_api_attendance_devices`
--
ALTER TABLE `hrm_api_attendance_devices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_device_endpoint` (`device_ip`,`device_port`),
  ADD KEY `idx_device_active` (`is_active`);

--
-- Chỉ mục cho bảng `hrm_api_attendance_sessions`
--
ALTER TABLE `hrm_api_attendance_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_session_user_date` (`user_id`,`session_date`),
  ADD KEY `idx_session_api_date` (`userid_api`,`session_date`),
  ADD KEY `idx_session_device` (`device_id`);

--
-- Chỉ mục cho bảng `hrm_api_mcc_data`
--
ALTER TABLE `hrm_api_mcc_data`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_mcc_user_time` (`user_id`,`timestamp`),
  ADD KEY `idx_mcc_api_user_time` (`userid_api`,`timestamp`),
  ADD KEY `idx_mcc_device_time` (`device_id`,`timestamp`),
  ADD KEY `idx_mcc_sync_status` (`sync_status`);

--
-- Chỉ mục cho bảng `hrm_classification`
--
ALTER TABLE `hrm_classification`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_department` (`id_department`),
  ADD KEY `idx_department_title` (`id_department`,`title`);

--
-- Chỉ mục cho bảng `hrm_classification_mcc`
--
ALTER TABLE `hrm_classification_mcc`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_department` (`id_department`),
  ADD KEY `idx_group` (`id_group`),
  ADD KEY `idx_department_group` (`id_department`,`id_group`),
  ADD KEY `idx_target_type` (`target_type`);

--
-- Chỉ mục cho bảng `hrm_config`
--
ALTER TABLE `hrm_config`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_config_name` (`name`);

--
-- Chỉ mục cho bảng `hrm_daily_stats`
--
ALTER TABLE `hrm_daily_stats`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `idx_date_dept_group` (`date`,`department_id`,`group_id`);

--
-- Chỉ mục cho bảng `hrm_day_off`
--
ALTER TABLE `hrm_day_off`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_day_off_date` (`year`,`month`,`day`);

--
-- Chỉ mục cho bảng `hrm_day_off_request`
--
ALTER TABLE `hrm_day_off_request`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`),
  ADD KEY `day_month_year` (`day`,`month`,`year`),
  ADD KEY `status` (`status`),
  ADD KEY `leave_request_id` (`leave_request_id`);

--
-- Chỉ mục cho bảng `hrm_department`
--
ALTER TABLE `hrm_department`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `hrm_display_calendar`
--
ALTER TABLE `hrm_display_calendar`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`),
  ADD KEY `calendar_type` (`calendar_type`);

--
-- Chỉ mục cho bảng `hrm_employee_profiles`
--
ALTER TABLE `hrm_employee_profiles`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `uniq_employee_code` (`employee_code`),
  ADD UNIQUE KEY `uniq_employee_email` (`email`),
  ADD KEY `idx_employee_department_group` (`department_id`,`group_id`),
  ADD KEY `idx_employee_mcc_id` (`mcc_id`);

--
-- Chỉ mục cho bảng `hrm_employee_records`
--
ALTER TABLE `hrm_employee_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_record_user_time` (`userid`,`record_time`),
  ADD KEY `idx_record_category` (`category_id`),
  ADD KEY `idx_record_status` (`status`);

--
-- Chỉ mục cho bảng `hrm_face`
--
ALTER TABLE `hrm_face`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid_for` (`userid_for`),
  ADD KEY `idx_userid_starttime` (`userid`,`start_time`),
  ADD KEY `idx_starttime_endtime_status` (`start_time`,`end_time`,`status`),
  ADD KEY `idx_userid_date_status` (`userid`,`start_time`,`status`),
  ADD KEY `idx_endtime_status` (`end_time`,`status`),
  ADD KEY `idx_classification_checkin` (`id_classification_checkin`),
  ADD KEY `idx_classification_checkout` (`id_classification_checkout`);

--
-- Chỉ mục cho bảng `hrm_group`
--
ALTER TABLE `hrm_group`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_department` (`id_department`);

--
-- Chỉ mục cho bảng `hrm_history_checkin`
--
ALTER TABLE `hrm_history_checkin`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`),
  ADD KEY `id_checkin` (`id_checkin`);

--
-- Chỉ mục cho bảng `hrm_leave_request`
--
ALTER TABLE `hrm_leave_request`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_leave_user` (`userid`),
  ADD KEY `idx_leave_status_date` (`status`,`start_date`,`end_date`),
  ADD KEY `idx_leave_classification` (`id_classification`);

--
-- Chỉ mục cho bảng `hrm_menus`
--
ALTER TABLE `hrm_menus`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_hrm_menu_key` (`menu_key`),
  ADD KEY `idx_hrm_menu_parent_order` (`parent_id`,`sort_order`);

--
-- Chỉ mục cho bảng `hrm_person`
--
ALTER TABLE `hrm_person`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_person_userid` (`userid`);

--
-- Chỉ mục cho bảng `hrm_record_categories`
--
ALTER TABLE `hrm_record_categories`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `hrm_roles`
--
ALTER TABLE `hrm_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_hrm_role_key` (`role_key`);

--
-- Chỉ mục cho bảng `hrm_settings`
--
ALTER TABLE `hrm_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_hrm_user_setting` (`user_id`,`setting_key`);

--
-- Chỉ mục cho bảng `hrm_symbol`
--
ALTER TABLE `hrm_symbol`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `hrm_users`
--
ALTER TABLE `hrm_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_hrm_username` (`username`),
  ADD KEY `idx_hrm_role_id` (`role_id`);

--
-- Chỉ mục cho bảng `hrm_work_report`
--
ALTER TABLE `hrm_work_report`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`);

--
-- Chỉ mục cho bảng `hrm_work_schedule`
--
ALTER TABLE `hrm_work_schedule`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_schedule_month_year` (`year`,`month`);

--
-- Chỉ mục cho bảng `hrm_work_schedule_day_off`
--
ALTER TABLE `hrm_work_schedule_day_off`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_schedule_date` (`schedule_id`,`year`,`month`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `hrm_api_attendance_devices`
--
ALTER TABLE `hrm_api_attendance_devices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `hrm_api_attendance_sessions`
--
ALTER TABLE `hrm_api_attendance_sessions`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_api_mcc_data`
--
ALTER TABLE `hrm_api_mcc_data`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_classification`
--
ALTER TABLE `hrm_classification`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=86;

--
-- AUTO_INCREMENT cho bảng `hrm_classification_mcc`
--
ALTER TABLE `hrm_classification_mcc`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_config`
--
ALTER TABLE `hrm_config`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_daily_stats`
--
ALTER TABLE `hrm_daily_stats`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_day_off`
--
ALTER TABLE `hrm_day_off`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `hrm_day_off_request`
--
ALTER TABLE `hrm_day_off_request`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `hrm_department`
--
ALTER TABLE `hrm_department`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `hrm_display_calendar`
--
ALTER TABLE `hrm_display_calendar`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_employee_records`
--
ALTER TABLE `hrm_employee_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_face`
--
ALTER TABLE `hrm_face`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT cho bảng `hrm_group`
--
ALTER TABLE `hrm_group`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT cho bảng `hrm_history_checkin`
--
ALTER TABLE `hrm_history_checkin`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_leave_request`
--
ALTER TABLE `hrm_leave_request`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `hrm_menus`
--
ALTER TABLE `hrm_menus`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT cho bảng `hrm_person`
--
ALTER TABLE `hrm_person`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_record_categories`
--
ALTER TABLE `hrm_record_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `hrm_roles`
--
ALTER TABLE `hrm_roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `hrm_settings`
--
ALTER TABLE `hrm_settings`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT cho bảng `hrm_symbol`
--
ALTER TABLE `hrm_symbol`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_users`
--
ALTER TABLE `hrm_users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=851;

--
-- AUTO_INCREMENT cho bảng `hrm_work_report`
--
ALTER TABLE `hrm_work_report`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_work_schedule`
--
ALTER TABLE `hrm_work_schedule`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `hrm_work_schedule_day_off`
--
ALTER TABLE `hrm_work_schedule_day_off`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `hrm_employee_profiles`
--
ALTER TABLE `hrm_employee_profiles`
  ADD CONSTRAINT `fk_employee_profile_user` FOREIGN KEY (`user_id`) REFERENCES `hrm_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `hrm_menus`
--
ALTER TABLE `hrm_menus`
  ADD CONSTRAINT `fk_hrm_menu_parent` FOREIGN KEY (`parent_id`) REFERENCES `hrm_menus` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `hrm_users`
--
ALTER TABLE `hrm_users`
  ADD CONSTRAINT `fk_hrm_users_role` FOREIGN KEY (`role_id`) REFERENCES `hrm_roles` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
