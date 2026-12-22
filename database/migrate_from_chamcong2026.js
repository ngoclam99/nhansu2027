/**
 * migrate_from_chamcong2026.js
 * Chuyển dữ liệu nhân viên + tài khoản từ chamcong2026 sang chamcong2027.
 *
 * Nguồn (chamcong2026):
 *   nv5_vi_checkin_department  → hrm_department
 *   nv5_vi_checkin_group       → hrm_group
 *   nv5_users + nv5_users_info → hrm_users + hrm_employee_profiles
 *
 * Chạy: node database/migrate_from_chamcong2026.js
 * Thêm --dry-run để xem trước không ghi vào DB.
 */

'use strict';

const mysql = require('mysql2/promise');

const SRC_DB = { host: '127.0.0.1', port: 3306, database: 'chamcong2026', user: 'root', password: '' };
const DST_DB = { host: '127.0.0.1', port: 3306, database: 'chamcong2027', user: 'root', password: '' };

const DRY_RUN = process.argv.includes('--dry-run');

function tsToDate(ts) {
  if (!ts || ts <= 0) return null;
  return new Date(Number(ts) * 1000).toISOString().slice(0, 10);
}

function toStr(v) {
  return v == null ? '' : String(v).trim();
}

async function run() {
  const src = await mysql.createPool({ ...SRC_DB, waitForConnections: true, connectionLimit: 3 });
  const dst = await mysql.createPool({ ...DST_DB, waitForConnections: true, connectionLimit: 3 });

  console.log(`\n=== Migration: chamcong2026 → chamcong2027 ${DRY_RUN ? '[DRY RUN]' : ''} ===\n`);

  /* ── 1. Phòng ban ──────────────────────────────────────────────── */
  console.log('1. Migrate hrm_department...');
  const [srcDepts] = await src.execute(
    'SELECT id, title, alias, weight FROM nv5_vi_checkin_department ORDER BY weight, id'
  );
  let deptInserted = 0, deptSkipped = 0;
  // Map: src id → dst id
  const deptIdMap = {};

  for (const dept of srcDepts) {
    // Kiểm tra đã tồn tại theo title (case-insensitive)
    const [exists] = await dst.execute(
      'SELECT id FROM hrm_department WHERE title = ? LIMIT 1',
      [dept.title]
    );
    if (exists.length) {
      deptIdMap[dept.id] = exists[0].id;
      deptSkipped++;
      continue;
    }
    if (!DRY_RUN) {
      const [res] = await dst.execute(
        'INSERT INTO hrm_department (title, alias, addtime, weight) VALUES (?, ?, ?, ?)',
        [dept.title, dept.alias || '', dept.addtime || Math.floor(Date.now()/1000), dept.weight || 0]
      );
      deptIdMap[dept.id] = res.insertId;
    } else {
      deptIdMap[dept.id] = dept.id; // placeholder cho dry-run
    }
    deptInserted++;
  }
  console.log(`   Inserted: ${deptInserted}, Skipped (already exists): ${deptSkipped}`);

  /* ── 2. Nhóm/Tổ ────────────────────────────────────────────────── */
  console.log('2. Migrate hrm_group...');
  const [srcGroups] = await src.execute(
    'SELECT id, title, id_department FROM nv5_vi_checkin_group ORDER BY id_department, id'
  );
  let grpInserted = 0, grpSkipped = 0;
  const groupIdMap = {};

  for (const grp of srcGroups) {
    const mappedDeptId = deptIdMap[grp.id_department] || null;
    const [exists] = await dst.execute(
      'SELECT id FROM hrm_group WHERE title = ? AND id_department = ? LIMIT 1',
      [grp.title, mappedDeptId]
    );
    if (exists.length) {
      groupIdMap[grp.id] = exists[0].id;
      grpSkipped++;
      continue;
    }
    if (!DRY_RUN) {
      const [res] = await dst.execute(
        'INSERT INTO hrm_group (title, id_department) VALUES (?, ?)',
        [grp.title, mappedDeptId]
      );
      groupIdMap[grp.id] = res.insertId;
    } else {
      groupIdMap[grp.id] = grp.id;
    }
    grpInserted++;
  }
  console.log(`   Inserted: ${grpInserted}, Skipped: ${grpSkipped}`);

  /* ── 3. Nhân viên: users + profiles ─────────────────────────────── */
  console.log('3. Migrate hrm_users + hrm_employee_profiles...');

  // Lấy role_id của 'employee'
  const [[empRole]] = await dst.execute(
    "SELECT id FROM hrm_roles WHERE role_key = 'employee' LIMIT 1"
  );
  if (!empRole) throw new Error("Không tìm thấy role 'employee' trong chamcong2027.");
  const employeeRoleId = empRole.id;

  // Lấy toàn bộ nhân viên từ nguồn
  const [srcUsers] = await src.execute(
    `SELECT u.userid, u.username, u.first_name, u.last_name, u.email,
            u.gender, u.birthday, u.active,
            COALESCE(i.department, 0) AS department,
            COALESCE(i.id_group, 0) AS id_group,
            COALESCE(i.position, '') AS position,
            COALESCE(i.phone, '') AS phone,
            COALESCE(i.id_mcc, '') AS id_mcc,
            COALESCE(i.staff_notes, '') AS staff_notes,
            COALESCE(i.starting_date, 0) AS starting_date
     FROM nv5_users u
     LEFT JOIN nv5_users_info i ON i.userid = u.userid
     WHERE u.active IN (1, 2) AND u.userid > 1
     ORDER BY u.userid ASC`
  );

  let usrInserted = 0, usrUpdated = 0, usrSkipped = 0, usrErrors = 0;

  for (const u of srcUsers) {
    try {
      const fullName  = toStr(u.first_name) || toStr(u.username);
      const username  = toStr(u.username);
      // last_name trong NukeViet thường là mã NV
      const empCode   = toStr(u.last_name) || username;
      const email     = toStr(u.email);
      const gender    = ['M','F','N'].includes(u.gender) ? u.gender : 'N';
      const birthday  = tsToDate(u.birthday);
      const isActive  = u.active === 1 ? 1 : 0;
      const deptId    = deptIdMap[u.department] || 0;
      const groupId   = groupIdMap[u.id_group] || 0;
      const position  = toStr(u.position);
      const phone     = toStr(u.phone);
      const mccId     = toStr(u.id_mcc);
      const notes     = toStr(u.staff_notes);
      const startDate = tsToDate(u.starting_date);

      // Kiểm tra username đã tồn tại trong đích chưa
      const [existUser] = await dst.execute(
        'SELECT id FROM hrm_users WHERE username = ? LIMIT 1',
        [username]
      );

      let dstUserId;

      if (existUser.length) {
        dstUserId = existUser[0].id;
        // Cập nhật thông tin cơ bản (không ghi đè password)
        if (!DRY_RUN) {
          await dst.execute(
            'UPDATE hrm_users SET full_name = ?, is_active = ? WHERE id = ?',
            [fullName, isActive, dstUserId]
          );
        }
        usrUpdated++;
      } else {
        // Tạo tài khoản mới — dùng bcrypt placeholder, admin phải reset password
        // password_hash = chuỗi đặc biệt báo "chưa có mật khẩu"
        const placeholderHash = '$2b$12$PLACEHOLDER_MIGRATE_NO_PASSWORD_SET_XXXXX';
        if (!DRY_RUN) {
          const [res] = await dst.execute(
            `INSERT INTO hrm_users (username, full_name, password_hash, role_id, is_active)
             VALUES (?, ?, ?, ?, ?)`,
            [username, fullName, placeholderHash, employeeRoleId, isActive]
          );
          dstUserId = res.insertId;
        } else {
          dstUserId = 0; // placeholder dry-run
        }
        usrInserted++;
      }

      // Upsert hrm_employee_profiles
      if (!DRY_RUN && dstUserId) {
        await dst.execute(
          `INSERT INTO hrm_employee_profiles
             (user_id, employee_code, email, gender, birthday, department_id,
              group_id, position, phone, mcc_id, starting_date, notes,
              add_to_mcc_devices, sync_to_mcc, mcc_device_ids)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, '[]')
           ON DUPLICATE KEY UPDATE
             employee_code = VALUES(employee_code),
             email         = VALUES(email),
             gender        = VALUES(gender),
             birthday      = VALUES(birthday),
             department_id = VALUES(department_id),
             group_id      = VALUES(group_id),
             position      = VALUES(position),
             phone         = VALUES(phone),
             mcc_id        = VALUES(mcc_id),
             starting_date = VALUES(starting_date),
             notes         = VALUES(notes)`,
          [dstUserId, empCode, email, gender, birthday,
           deptId, groupId, position, phone, mccId, startDate, notes]
        );
      }
    } catch (err) {
      console.error(`   ERROR userid=${u.userid} (${u.username}): ${err.message}`);
      usrErrors++;
    }
  }

  console.log(`   Inserted: ${usrInserted}, Updated: ${usrUpdated}, Skipped errors: ${usrErrors}`);
  console.log(`\n=== Xong! ===`);
  console.log(`   hrm_department : +${deptInserted} mới, ${deptSkipped} bỏ qua`);
  console.log(`   hrm_group      : +${grpInserted} mới, ${grpSkipped} bỏ qua`);
  console.log(`   hrm_users      : +${usrInserted} mới, ${usrUpdated} cập nhật, ${usrErrors} lỗi`);
  if (DRY_RUN) console.log('\n[DRY RUN] Không có thay đổi nào được ghi vào DB.');
  console.log('');

  await src.end();
  await dst.end();
}

run().catch(err => {
  console.error('\nMigration FAILED:', err.message);
  process.exit(1);
});
