'use strict';

const ExcelJS = require('exceljs');
const crypto = require('node:crypto');

function passwordMatches(provided, expected) {
    if (!expected) return false;
    const providedHash = crypto.createHash('sha256').update(String(provided || ''), 'utf8').digest();
    const expectedHash = crypto.createHash('sha256').update(String(expected), 'utf8').digest();
    return crypto.timingSafeEqual(providedHash, expectedHash);
}

function isZkteco(device) {
    return String(device?.device_type || '').toLowerCase() === 'zkteco';
}

function requireDevice(device, sendJson, res) {
    if (!device) {
        sendJson(res, 404, { ok: false, message: 'Không tìm thấy thiết bị.' });
        return false;
    }
    if (!isZkteco(device)) {
        sendJson(res, 400, { ok: false, message: 'Chức năng này chỉ hỗ trợ thiết bị ZKTeco.' });
        return false;
    }
    if (!Number(device.is_active)) {
        sendJson(res, 409, { ok: false, message: 'Thiết bị đang bị vô hiệu hóa.' });
        return false;
    }
    return true;
}

function worksheetFromRows(workbook, title, rows) {
    const sheet = workbook.addWorksheet(title);
    const keys = [...new Set(rows.flatMap(row => Object.keys(row || {})).filter(key => !['ip'].includes(key)))];
    sheet.columns = keys.map(key => ({ header: key, key, width: Math.min(Math.max(key.length + 4, 14), 34) }));
    rows.forEach(row => sheet.addRow(Object.fromEntries(keys.map(key => [key, row?.[key] ?? '']))));
    if (keys.length) {
        sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
        sheet.views = [{ state: 'frozen', ySplit: 1 }];
        sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: keys.length } };
    }
    return sheet;
}

async function handleZktecoControl({ model, service, realtimeModel, controlPassword, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền điều khiển máy ZKTeco.' });
    const pathname = url.pathname;
    const actionMatch = pathname.match(/^\/api\/admin\/zk-control\/(\d+)\/action$/);
    const exportMatch = pathname.match(/^\/api\/admin\/zk-control\/(\d+)\/export$/);
    const recordsMatch = pathname.match(/^\/api\/admin\/zk-control\/(\d+)\/records$/);

    if (req.method === 'GET' && pathname === '/api/admin/zk-control/devices') {
        const devices = (await model.list()).filter(isZkteco);
        return sendJson(res, 200, { ok: true, devices });
    }
    if (req.method === 'GET' && recordsMatch) {
        const device = await model.findConnection(Number(recordsMatch[1]));
        if (!requireDevice(device, sendJson, res)) return;
        const rows = await realtimeModel.recent(device.id, Number(url.searchParams.get('limit')) || 50);
        return sendJson(res, 200, { ok: true, rows });
    }
    if (req.method === 'GET' && exportMatch) {
        const device = await model.findConnection(Number(exportMatch[1]));
        if (!requireDevice(device, sendJson, res)) return;
        const type = url.searchParams.get('type') === 'users' ? 'users' : 'attendances';
        const result = type === 'users' ? await service.getUsers(device) : await service.getAttendances(device);
        await model.updateConnection(device.id, true);
        const workbook = new ExcelJS.Workbook();
        worksheetFromRows(workbook, type === 'users' ? 'Nguoi dung MCC' : 'Cham cong MCC', result.data);
        const output = await workbook.xlsx.writeBuffer();
        res.writeHead(200, {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="zkteco-${type}-${device.id}.xlsx"`,
            'Cache-Control': 'no-store'
        });
        return res.end(Buffer.from(output));
    }
    if (req.method === 'POST' && actionMatch) {
        const device = await model.findConnection(Number(actionMatch[1]));
        if (!requireDevice(device, sendJson, res)) return;
        const body = await readBody(req);
        const action = String(body.action || '');
        const protectedActions = new Set(['enable', 'disable', 'clear-attendance', 'sync-time']);
        if (protectedActions.has(action)) {
            if (!controlPassword) {
                return sendJson(res, 503, { ok: false, message: 'Chưa cấu hình ZK_CONTROL_PASSWORD trong file .env.' });
            }
            if (!passwordMatches(body.control_password, controlPassword)) {
                return sendJson(res, 403, { ok: false, message: 'Mật khẩu điều khiển thiết bị không chính xác.' });
            }
        }
        try {
            let result;
            if (action === 'info') result = await service.getInfo(device);
            else if (action === 'users') result = await service.getUsers(device);
            else if (action === 'attendances') result = await service.getAttendances(device);
            else if (action === 'enable') result = await service.enable(device);
            else if (action === 'disable' && body.confirm === true) result = await service.disable(device);
            else if (action === 'clear-attendance' && body.confirm_text === 'XOA DU LIEU CHAM CONG') result = await service.clearAttendance(device);
            else if (action === 'sync-time') result = await service.syncTime(device);
            else return sendJson(res, 400, { ok: false, message: 'Lệnh không hợp lệ hoặc chưa được xác nhận đúng.' });
            await model.updateConnection(device.id, true);
            return sendJson(res, 200, { ok: true, action, result });
        } catch (error) {
            await model.updateConnection(device.id, false);
            throw error;
        }
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác ZKTeco.' });
}

module.exports = { handleZktecoControl };
