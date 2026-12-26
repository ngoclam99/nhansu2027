'use strict';

const dns = require('node:dns').promises;
const net = require('node:net');

const deviceTypes = new Set(['ZKTeco', 'Hikvision', 'Dahua', 'Suprema']);

function cleanHost(value) {
    let host = String(value || '').trim().toLowerCase();
    host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split('/')[0].split('?')[0].split('#')[0];
    if (host.startsWith('[') && host.includes(']')) return host.slice(1, host.indexOf(']'));
    return host.replace(/:\d+$/, '');
}

function validHost(host) {
    if (!host || host.length > 253) return false;
    if (net.isIP(host)) return true;
    return host.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

function normalize(body, id = 0) {
    return {
        id,
        deviceName: String(body.device_name || '').trim(),
        deviceIp: cleanHost(body.device_ip),
        resolvedIp: String(body.resolved_ip || '').trim(),
        devicePort: Number(body.device_port) || 4370,
        devicePassword: String(body.device_password || ''),
        deviceType: deviceTypes.has(body.device_type) ? body.device_type : 'ZKTeco',
        isActive: body.is_active === false ? 0 : 1,
        syncEnabled: body.sync_enabled === false ? 0 : 1,
        getUser: body.get_user ? 1 : 0,
        notes: String(body.notes || '').trim()
    };
}

function validate(device) {
    if (!device.deviceName || device.deviceName.length > 255) return 'Tên thiết bị không hợp lệ.';
    if (!validHost(device.deviceIp)) return 'Địa chỉ IP hoặc domain không hợp lệ.';
    if (!Number.isInteger(device.devicePort) || device.devicePort < 1 || device.devicePort > 65535) return 'Port cần nằm trong khoảng 1 đến 65535.';
    if (device.devicePassword.length > 100) return 'Mật khẩu thiết bị không được vượt quá 100 ký tự.';
    if (device.notes.length > 5000) return 'Ghi chú không được vượt quá 5.000 ký tự.';
    return '';
}

async function resolveHost(host) {
    if (net.isIP(host)) return host;
    const result = await dns.lookup(host, { family: 4 });
    return result.address;
}

function testTcp(host, port, timeout = 3000) {
    return new Promise(resolve => {
        const socket = net.createConnection({ host, port });
        let complete = false;
        const finish = connected => {
            if (complete) return;
            complete = true;
            socket.destroy();
            resolve(connected);
        };
        socket.setTimeout(timeout);
        socket.once('connect', () => finish(true));
        socket.once('timeout', () => finish(false));
        socket.once('error', () => finish(false));
    });
}

async function handleDeviceManagement({ model, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý thiết bị MCC.' });
    const pathname = url.pathname;
    const match = pathname.match(/^\/api\/admin\/devices\/(\d+)$/);
    const testMatch = pathname.match(/^\/api\/admin\/devices\/(\d+)\/test$/);

    if (req.method === 'GET' && pathname === '/api/admin/devices') {
        return sendJson(res, 200, { ok: true, devices: await model.list() });
    }
    if (req.method === 'POST' && pathname === '/api/admin/devices/resolve') {
        const host = cleanHost((await readBody(req)).host);
        if (!validHost(host)) return sendJson(res, 400, { ok: false, message: 'IP hoặc domain không hợp lệ.' });
        try {
            return sendJson(res, 200, { ok: true, host, ip: await resolveHost(host) });
        } catch {
            return sendJson(res, 422, { ok: false, message: 'Không thể phân giải domain này.' });
        }
    }
    if (req.method === 'POST' && testMatch) {
        const id = Number(testMatch[1]);
        const device = await model.find(id);
        if (!device) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thiết bị.' });
        let host = device.resolved_ip || device.device_ip;
        try { host = await resolveHost(host); } catch { /* Kết quả kiểm tra sẽ là mất kết nối. */ }
        const connected = validHost(host) && await testTcp(host, Number(device.device_port));
        await model.updateConnection(id, connected);
        return sendJson(res, 200, { ok: true, connected, ip: host });
    }
    if (req.method === 'GET' && match) {
        const device = await model.find(Number(match[1]));
        return device ? sendJson(res, 200, { ok: true, device }) : sendJson(res, 404, { ok: false, message: 'Không tìm thấy thiết bị.' });
    }
    if (req.method === 'POST' && pathname === '/api/admin/devices') {
        const device = normalize(await readBody(req));
        const error = validate(device);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (await model.duplicateExists(device)) return sendJson(res, 409, { ok: false, message: 'IP/domain và port này đã được sử dụng.' });
        try { device.resolvedIp = await resolveHost(device.deviceIp); } catch { device.resolvedIp = ''; }
        const result = await model.create(device);
        return sendJson(res, 201, { ok: true, id: result.insertId });
    }
    if (req.method === 'PUT' && match) {
        const id = Number(match[1]);
        if (!await model.find(id)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thiết bị.' });
        const device = normalize(await readBody(req), id);
        const error = validate(device);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (await model.duplicateExists(device)) return sendJson(res, 409, { ok: false, message: 'IP/domain và port này đã được sử dụng.' });
        try { device.resolvedIp = await resolveHost(device.deviceIp); } catch { device.resolvedIp = ''; }
        await model.update(device);
        return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'DELETE' && match) {
        const id = Number(match[1]);
        if (!await model.find(id)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thiết bị.' });
        const usage = await model.countUsage(id);
        if (usage) return sendJson(res, 409, { ok: false, message: `Thiết bị đang được gắn với ${usage} nhân viên. Hãy bỏ liên kết trước khi xóa.` });
        await model.delete(id);
        return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác thiết bị.' });
}

module.exports = { handleDeviceManagement };
