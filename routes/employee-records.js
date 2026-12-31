'use strict';

const ExcelJS = require('exceljs');

function normalize(body, id, adminId) {
    const date = String(body.record_date || '');
    return {
        id, adminId, userId: Number(body.userid), categoryId: Number(body.category_id),
        title: String(body.title || '').trim(), content: String(body.content || '').trim(),
        note: String(body.note || '').trim(),
        recordTime: /^\d{4}-\d{2}-\d{2}$/.test(date) ? Math.floor(new Date(`${date}T12:00:00`).getTime() / 1000) : 0
    };
}

function validate(record) {
    if (!record.userId || !record.categoryId || !record.title || !record.content || !record.recordTime) return 'Vui lòng nhập đầy đủ nhân viên, phân loại, nội dung, hình thức xử lý và ngày quyết định.';
    if (record.title.length > 500) return 'Nội dung quyết định không được vượt quá 500 ký tự.';
    if (record.note.length > 2000) return 'Ghi chú không được vượt quá 2.000 ký tự.';
    return '';
}

async function handleEmployeeRecords({ model, notifications, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý khen thưởng - kỷ luật.' });
    const pathname = url.pathname;
    const match = pathname.match(/^\/api\/admin\/employee-records\/(\d+)$/);
    if (req.method === 'GET' && pathname === '/api/admin/employee-records/export') {
        const filters = Object.fromEntries(url.searchParams.entries());
        filters.export = '1';
        filters.page = '1';
        const result = await model.list(filters);
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Khen thưởng - kỷ luật');
        worksheet.columns = [
            { header: 'STT', key: 'index', width: 8 },
            { header: 'Nhân viên', key: 'employee', width: 28 },
            { header: 'Mã nhân viên', key: 'code', width: 16 },
            { header: 'Phòng ban', key: 'department', width: 24 },
            { header: 'Phân loại', key: 'category', width: 18 },
            { header: 'Nội dung', key: 'title', width: 40 },
            { header: 'Hình thức xử lý', key: 'content', width: 40 },
            { header: 'Ghi chú', key: 'note', width: 30 },
            { header: 'Ngày quyết định', key: 'date', width: 18 },
            { header: 'Người tạo', key: 'creator', width: 24 }
        ];
        result.records.forEach((row, index) => worksheet.addRow({
            index: index + 1,
            employee: row.employee?.full_name || '',
            code: row.employee_code,
            department: row.department,
            category: row.category?.title || '',
            title: row.title,
            content: row.content,
            note: row.note,
            date: new Date(Number(row.record_time) * 1000),
            creator: row.creator?.full_name || row.creator?.username || ''
        }));
        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
        worksheet.getColumn('date').numFmt = 'dd/mm/yyyy';
        worksheet.views = [{ state: 'frozen', ySplit: 1 }];
        const output = await workbook.xlsx.writeBuffer();
        res.writeHead(200, {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': 'attachment; filename="khen-thuong-ky-luat.xlsx"',
            'Cache-Control': 'no-store'
        });
        return res.end(Buffer.from(output));
    }
    if (req.method === 'GET' && pathname === '/api/admin/employee-records') {
        const filters = Object.fromEntries(url.searchParams.entries());
        const [result, lookups] = await Promise.all([model.list(filters), model.lookups()]);
        return sendJson(res, 200, { ok: true, ...result, ...lookups });
    }
    if (req.method === 'POST' && pathname === '/api/admin/employee-records') {
        const record = normalize(await readBody(req), 0, Number(user.id));
        const error = validate(record);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (!await model.employeeExists(record.userId) || !await model.categoryExists(record.categoryId)) return sendJson(res, 400, { ok: false, message: 'Nhân viên hoặc phân loại không hợp lệ.' });
        const result = await model.create(record);
        notifications.notify([record.userId]);
        return sendJson(res, 201, { ok: true, id: result.insertId });
    }
    if (req.method === 'PUT' && match) {
        const id = Number(match[1]);
        const previous=await model.find(id);
        if (!previous) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy quyết định.' });
        const record = normalize(await readBody(req), id, Number(user.id));
        const error = validate(record);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (!await model.employeeExists(record.userId) || !await model.categoryExists(record.categoryId)) return sendJson(res, 400, { ok: false, message: 'Nhân viên hoặc phân loại không hợp lệ.' });
        await model.update(record);
        notifications.notify([previous.userid,record.userId]);
        return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'DELETE' && match) {
        const previous=await model.find(Number(match[1]));
        if (!previous) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy quyết định.' });
        await model.delete(Number(match[1]),Number(user.id));
        notifications.notify([previous.userid]);
        return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác.' });
}

module.exports = { handleEmployeeRecords };
