'use strict';

const ExcelJS = require('exceljs');

async function handleEmployeePayroll({ model, timesheetModel, workScheduleModel, readSession, readBody, sendJson, url, req, res }) {
  const user = readSession(req);
  if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });
  if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền xem bảng lương.' });
  const pathname = url.pathname;
  if (req.method === 'GET' && pathname === '/api/employee-payroll/grade-template') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Cấp bậc');
    sheet.columns = [{ header: 'Tên cấp bậc', key: 'title', width: 35 }, { header: 'Lương tháng (đồng)', key: 'salary', width: 25 }];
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
    const [matrix, calendar, assignments, grades] = await Promise.all([
      timesheetModel.getMatrixData(user, year, month, filters), workScheduleModel.getCalendar(year, month), model.assignments(), model.listGrades()
    ]);
    const assigned = new Map(assignments.map(item => [Number(item.user_id), item]));
    const standardDays = calendar.stats.workDays;
    const employees = matrix.employees.map(employee => {
      const grade = assigned.get(employee.id);
      const salary = grade ? Number(grade.monthly_salary) : null;
      return { id: employee.id, fullName: employee.fullName, employeeCode: employee.employeeCode, department: employee.department, group: employee.group, workingDays: employee.totalWorkingDays, attendanceDays: employee.attendanceDays, fullDays: Number(employee.symbols.X || 0), gradeId: grade ? Number(grade.grade_id) : null, grade: grade?.title || '', salary, calculatedSalary: salary !== null && standardDays > 0 ? Math.round(salary * employee.totalWorkingDays / standardDays) : null };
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
