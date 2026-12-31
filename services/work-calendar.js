'use strict';

// Mốc thứ Bảy làm việc, dùng UTC để chu kỳ không phụ thuộc giờ mùa hè.
const anchor = Date.UTC(2027, 0, 2);

function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function isWorkDay(date, config, overrides = {}) {
  const dow = date.getDay();
  const mode = config?.apply_days || 'mon-fri';
  if (mode === 'alternate' || mode === 'monthly') {
    if (dow === 0 || dow === 6) {
      const key = dateKey(date);
      if (Object.prototype.hasOwnProperty.call(overrides, key)) return Boolean(Number(overrides[key]));
      if (dow === 0) return false;
      const weeks = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - anchor) / 604800000);
      return ((weeks % 2) + 2) % 2 === 0;
    }
    return true;
  }
  if (mode === 'mon-sat') return dow >= 1 && dow <= 6;
  if (mode === 'custom') {
    try { return JSON.parse(config.custom_days || '[]').map(Number).includes(dow); } catch { return false; }
  }
  return dow >= 1 && dow <= 5;
}

async function getOverrides(executor, year, month) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const next = new Date(Date.UTC(year, month, 1));
  const end = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-01`;
  const [rows] = await executor.execute("SELECT DATE_FORMAT(work_date, '%Y-%m-%d') AS work_date, is_working FROM hrm_work_calendar_override WHERE work_date >= ? AND work_date < ?", [start, end]);
  return Object.fromEntries(rows.map(row => [row.work_date, Number(row.is_working)]));
}

module.exports = { dateKey, isWorkDay, getOverrides };
