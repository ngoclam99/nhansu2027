'use strict';

const ExcelJS = require('exceljs');

function filtersFromUrl(url) {
  return {
    departmentId: Number(url.searchParams.get('department')) || 0,
    groupId: Number(url.searchParams.get('group')) || 0,
    status: url.searchParams.get('status') === '0' ? 0 : 1
  };
}

function periodFromUrl(url) {
  const now = new Date();
  return {
    month: Number(url.searchParams.get('month')) || now.getMonth() + 1,
    year: Number(url.searchParams.get('year')) || now.getFullYear()
  };
}

function validPeriod(month, year) {
  const currentYear = new Date().getFullYear();
  return Number.isInteger(month) && month >= 1 && month <= 12
    && Number.isInteger(year) && year >= currentYear - 5 && year <= currentYear + 1;
}

function buildWorkbook(data, month, year) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'HRM Quản lý nhân sự';
  const sheet = workbook.addWorksheet(`Tháng ${month}-${year}`, { views: [{ state: 'frozen', xSplit: 2, ySplit: 4 }] });
  const symbolNames = [...new Set(data.symbols.filter(item => item.used !== false).map(item => item.symbol))];
  const columns = [
    { header: 'STT', key: 'index', width: 7 },
    { header: 'Họ và tên', key: 'name', width: 26 },
    { header: 'Phòng ban', key: 'department', width: 20 },
    { header: 'Tổ/Nhóm', key: 'group', width: 18 },
    { header: 'Chức vụ', key: 'position', width: 18 },
    ...data.calendarDays.map(day => ({ header: `${day.weekday}\n${day.day}`, key: `day_${day.day}`, width: 7 })),
    { header: 'Số ngày làm', key: 'workingDays', width: 13 },
    { header: 'Giờ làm TB', key: 'averageHours', width: 12 },
    ...symbolNames.map(symbol => ({ header: symbol, key: `symbol_${symbol}`, width: 9 }))
  ];
  sheet.columns = columns;
  const lastColumn = sheet.getColumn(columns.length).letter;
  sheet.insertRow(1, [`BẢNG CHẤM CÔNG THÁNG ${month} NĂM ${year}`]);
  sheet.mergeCells(`A1:${lastColumn}1`);
  sheet.getCell('A1').font = { bold: true, size: 16 };
  sheet.getCell('A1').alignment = { horizontal: 'center' };
  sheet.insertRow(2, []);
  data.employees.forEach((employee, index) => {
    const row = { index: index + 1, name: employee.fullName, department: employee.department, group: employee.group, position: employee.position, workingDays: employee.totalWorkingDays, averageHours: employee.averageHours };
    employee.days.forEach(day => { row[`day_${day.day}`] = day.symbol || (day.workingHours ? `${day.workingHours}h` : (day.isWeekend ? '-' : '')); });
    symbolNames.forEach(symbol => { row[`symbol_${symbol}`] = employee.symbols[symbol] || ''; });
    sheet.addRow(row);
  });
  const headerRow = sheet.getRow(3);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF245C91' } };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber < 3) return;
    row.eachCell(cell => { cell.border = { top: { style: 'thin', color: { argb: 'FFD5DCE5' } }, left: { style: 'thin', color: { argb: 'FFD5DCE5' } }, bottom: { style: 'thin', color: { argb: 'FFD5DCE5' } }, right: { style: 'thin', color: { argb: 'FFD5DCE5' } } }; cell.alignment = { vertical: 'middle', horizontal: cell.col === 2 ? 'left' : 'center', wrapText: true }; });
  });
  return workbook;
}

async function handleTimesheet({ model, readSession, sendJson, url, req, res }) {
  const user = readSession(req);
  if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });

  if (req.method === 'GET' && url.pathname === '/api/timesheet/options') {
    return sendJson(res, 200, { ok: true, ...(await model.getOptions(user)), role: user.role });
  }

  const { month, year } = periodFromUrl(url);
  if (!validPeriod(month, year)) return sendJson(res, 400, { ok: false, message: 'Tháng hoặc năm không hợp lệ.' });

  if (req.method === 'GET' && url.pathname === '/api/timesheet/export') {
    const data = await model.getMatrixData(user, year, month, filtersFromUrl(url));
    const workbook = buildWorkbook(data, month, year);
    const buffer = await workbook.xlsx.writeBuffer();
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="bang_cham_cong_${month}_${year}.xlsx"`,
      'Content-Length': buffer.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    return res.end(buffer);
  }

  if (req.method === 'GET' && url.pathname === '/api/timesheet') {
    const data = await model.getMatrixData(user, year, month, filtersFromUrl(url));
    return sendJson(res, 200, { ok: true, month, year, role: user.role, ...data });
  }

  if (req.method === 'GET' && url.pathname === '/api/timesheet/day') {
    const detail = await model.getDayDetail(user, Number(url.searchParams.get('user_id')), String(url.searchParams.get('date') || ''));
    if (!detail) return sendJson(res, 400, { ok: false, message: 'Ngày chấm công không hợp lệ.' });
    return sendJson(res, 200, { ok: true, ...detail });
  }

  return sendJson(res, 404, { ok: false, message: 'Không tìm thấy API bảng chấm công.' });
}

module.exports = { handleTimesheet };
