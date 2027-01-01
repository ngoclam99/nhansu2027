'use strict';

const ExcelJS = require('exceljs');

async function handleEmployeePayroll({ model, timesheetModel, workScheduleModel, readSession, readBody, sendJson, url, req, res }) {
  const user = readSession(req);
  if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });
  const pathname = url.pathname;
  if (pathname === '/api/employee-payroll/mine' && req.method === 'GET') {
    if (user.role !== 'employee') return sendJson(res, 403, { ok: false, message: 'Chỉ nhân viên được xem bảng lương cá nhân.' });
    const now = new Date();
    const month = Number(url.searchParams.get('month') || now.getMonth() + 1);
    const year = Number(url.searchParams.get('year') || now.getFullYear());
    if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 1900 || year > 2100) return sendJson(res, 400, { ok: false, message: 'Tháng hoặc năm không hợp lệ.' });
    const [matrix, calendar, record] = await Promise.all([timesheetModel.getMatrixData(user, year, month), workScheduleModel.getCalendar(year, month), model.personalSalary(Number(user.id))]);
    const employee = matrix.employees.find(item => Number(item.id) === Number(user.id));
    const rawSalary = record?.basic_salary ?? record?.monthly_salary;
    const salary = rawSalary == null ? null : Number(rawSalary);
    const workingDays = employee?.totalWorkingDays || 0;
    const standardDays = Number(calendar.stats.workDays) || 0;
    const details = record?.details ? (typeof record.details === 'string' ? JSON.parse(record.details) : record.details) : null;
    return sendJson(res, 200, { ok: true, month, year, salary, grade: record?.grade || '', details, workingDays, standardDays, calculatedSalary: salary !== null && standardDays > 0 ? Math.round(salary * workingDays / standardDays) : null });
  }
  if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền xem bảng lương.' });
  if (req.method === 'GET' && pathname === '/api/employee-payroll/grade-template') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Cấp bậc');
    sheet.addRow(['STT', 'Họ và tên 名字', 'Mã thẻ 卡号', 'Ngày vào', 'Giới tính', '工序', 'Lương cơ bản 基本工资', 'trách nhiệm 责任', 'kỹ thuật 技术', 'trợ cấp tiếng 翻译', 'chức vụ/vị trí 职位', 'độc hại 毒害', 'đi lại 油费', 'Thưởng sản xuất 生产奖金', 'ghi chú 备注', 'Số lượng con nhỏ dưới 6 tuổi', 'Thưởng hàng tháng', 'Thưởng đặc biệt', 'Bù lương']);
    sheet.columns.forEach(column => { column.width = 24; });
    sheet.getRow(1).font = { bold: true };
    const buffer = await workbook.xlsx.writeBuffer();
    res.writeHead(200, { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="mau-cap-bac.xlsx"', 'Content-Length': buffer.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.end(buffer);
  }
  if (req.method === 'POST' && pathname === '/api/employee-payroll/grade-import') {
    const body = await readBody(req, 3_000_000);
    const encoded = String(body.file || '');
    if (!/\.xlsx$/i.test(String(body.name || '')) || !encoded || encoded.length > 2_800_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return sendJson(res, 400, { ok: false, message: 'Chọn tệp Excel .xlsx tối đa 2 MB.' });
    const buffer = Buffer.from(encoded, 'base64');
    if (buffer.length > 2 * 1024 * 1024 || buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) return sendJson(res, 400, { ok: false, message: 'Tệp Excel không hợp lệ hoặc vượt quá 2 MB.' });
    const workbook = new ExcelJS.Workbook();
    try { await workbook.xlsx.load(buffer); } catch { return sendJson(res, 400, { ok: false, message: 'Không đọc được tệp Excel. Vui lòng dùng tệp .xlsx hợp lệ.' }); }
    const sheet = workbook.worksheets[0];
    const headerRow = sheet && Array.from({ length: Math.min(sheet.rowCount, 20) }, (_, i) => sheet.getRow(i + 1)).find(row => row.getCell(3).text.trim().startsWith('Mã thẻ') && row.getCell(7).text.trim().startsWith('Lương cơ bản'));
    if (headerRow) {
      if (sheet.rowCount > 1020) return sendJson(res, 400, { ok: false, message: 'Tệp có quá nhiều dòng.' });
      const fields = ['responsibility', 'technical', 'language', 'position', 'hazard', 'travel', 'productionBonus', 'note', 'youngChildren', 'monthlyBonus', 'specialBonus', 'salaryAdjustment'];
      const items = []; const codes = new Set();
      for (let index = headerRow.number + 1; index <= sheet.rowCount; index++) {
        const row = sheet.getRow(index); const rawCode = row.getCell(3).value;
        if (row.getCell(3).isMerged && row.getCell(3).master.col !== 3) continue;
        if (rawCode == null && typeof row.getCell(7).value !== 'number') continue;
        const code = String(rawCode ?? '').trim(); const salary = row.getCell(7).value;
        if (!code || code.length > 100 || codes.has(code) || typeof salary !== 'number' || !Number.isFinite(salary) || salary < 0 || salary > 9999999999999) return sendJson(res, 400, { ok: false, message: `Dòng ${index}: mã thẻ trùng hoặc lương cơ bản không hợp lệ.` });
        const details = {};
        for (let i = 0; i < fields.length; i++) {
          const rawValue = row.getCell(i + 8).value;
          const value = rawValue && typeof rawValue === 'object' && Object.hasOwn(rawValue, 'formula') ? rawValue.result : rawValue;
          if (fields[i] === 'note') {
            if (value !== null && typeof value !== 'string') return sendJson(res, 400, { ok: false, message: `Dòng ${index}: ghi chú không hợp lệ.` });
            details[fields[i]] = value || '';
          } else {
            if (value !== null && (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 9999999999999)) return sendJson(res, 400, { ok: false, message: `Dòng ${index}: khoản tiền hoặc số con không hợp lệ.` });
            details[fields[i]] = value;
          }
        }
        codes.add(code); items.push({ code, salary, details });
      }
      if (!items.length) return sendJson(res, 400, { ok: false, message: 'Tệp chưa có dữ liệu nhân viên.' });
      return sendJson(res, 200, { ok: true, type: 'employees', ...await model.importEmployeeSalaries(items) });
    }
    if (!sheet || sheet.rowCount > 1001 || sheet.getCell('A1').text.trim() !== 'Tên cấp bậc' || sheet.getCell('B1').text.trim() !== 'Lương tháng (đồng)') return sendJson(res, 400, { ok: false, message: 'Tệp cần đúng tiêu đề mẫu và tối đa 1.000 dòng dữ liệu.' });
    const grades = [];
    for (let index = 2; index <= sheet.rowCount; index++) {
      const row = sheet.getRow(index); const titleValue = row.getCell(1).value; const salaryValue = row.getCell(2).value;
      if (titleValue == null && salaryValue == null) continue;
      const title = typeof titleValue === 'string' ? titleValue.trim() : '';
      const salary = typeof salaryValue === 'number' ? salaryValue : typeof salaryValue === 'string' && /^\d+(?:\.\d{1,2})?$/.test(salaryValue.trim()) ? Number(salaryValue.trim()) : NaN;
      if (!title || title.length > 150 || !Number.isFinite(salary) || salary < 0 || salary > 9999999999999 || Math.abs(Math.round(salary * 100) - salary * 100) > 0.01) return sendJson(res, 400, { ok: false, message: `Dòng ${index}: tên cấp bậc hoặc lương tháng không hợp lệ. Lương phải là số không âm.` });
      grades.push({ title, salary });
    }
    if (!grades.length) return sendJson(res, 400, { ok: false, message: 'Tệp chưa có dữ liệu cấp bậc.' });
    const result = await model.importGrades(grades);
    return sendJson(res, 200, { ok: true, ...result });
  }
  if (req.method === 'GET' && pathname === '/api/employee-payroll') {
    const now = new Date();
    const month = Number(url.searchParams.get('month') || now.getMonth() + 1);
    const year = Number(url.searchParams.get('year') || now.getFullYear());
    if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 1900 || year > 2100) return sendJson(res, 400, { ok: false, message: 'Tháng hoặc năm không hợp lệ.' });
    const filters = { departmentId: Number(url.searchParams.get('department')) || 0, groupId: Number(url.searchParams.get('group')) || 0, status: url.searchParams.get('status') === '0' ? 0 : 1 };
    const [matrix, calendar, assignments, grades, salaries] = await Promise.all([
      timesheetModel.getMatrixData(user, year, month, filters), workScheduleModel.getCalendar(year, month), model.assignments(), model.listGrades(), model.employeeSalaries()
    ]);
    const assigned = new Map(assignments.map(item => [Number(item.user_id), item]));
    const salaryByUser = new Map(salaries.map(item => [Number(item.user_id), item]));
    const standardDays = calendar.stats.workDays;
    const employees = matrix.employees.map(employee => {
      const grade = assigned.get(employee.id);
      const imported = salaryByUser.get(employee.id);
      const salary = imported ? Number(imported.basic_salary) : grade ? Number(grade.monthly_salary) : null;
      const details = imported ? (typeof imported.details === 'string' ? JSON.parse(imported.details) : imported.details) : null;
      return { id: employee.id, fullName: employee.fullName, employeeCode: employee.employeeCode, department: employee.department, group: employee.group, workingDays: employee.totalWorkingDays, attendanceDays: employee.attendanceDays, fullDays: Number(employee.symbols.X || 0), gradeId: grade ? Number(grade.grade_id) : null, grade: grade?.title || '', salary, details, calculatedSalary: salary !== null && standardDays > 0 ? Math.round(salary * employee.totalWorkingDays / standardDays) : null };
    });
    return sendJson(res, 200, { ok: true, month, year, standardDays, employees, grades });
  }
  if (req.method === 'POST' && pathname === '/api/employee-payroll/grade') {
    const body = await readBody(req);
    const id = Number(body.id || 0); const title = String(body.title || '').trim(); const salary = Number(body.monthly_salary);
    if (!Number.isInteger(id) || id < 0 || !title || title.length > 150 || !Number.isFinite(salary) || salary < 0 || salary > 9999999999999) return sendJson(res, 400, { ok: false, message: 'Tên cấp bậc hoặc mức lương không hợp lệ.' });
    if (!await model.saveGrade(id, title, salary)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy cấp bậc.' });
    return sendJson(res, 200, { ok: true });
  }
  if (req.method === 'POST' && pathname === '/api/employee-payroll/assign') {
    const body = await readBody(req); const userId = Number(body.user_id); const gradeId = Number(body.grade_id || 0);
    if (!Number.isInteger(userId) || userId < 1 || !Number.isInteger(gradeId) || gradeId < 0) return sendJson(res, 400, { ok: false, message: 'Nhân viên hoặc cấp bậc không hợp lệ.' });
    if (!await model.assign(userId, gradeId)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên hoặc cấp bậc.' });
    return sendJson(res, 200, { ok: true });
  }
  return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác bảng lương.' });
}

module.exports = { handleEmployeePayroll };
