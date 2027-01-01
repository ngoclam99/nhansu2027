'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

async function handleEmployeeProfile({ model, recordsModel, notifications, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền xem hồ sơ nhân viên.' });
    const match = url.pathname.match(/^\/api\/admin\/employee-profiles\/(\d+)(\/avatar|\/images(?:\/\d+)?)?$/);
    if (!match) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy hồ sơ.' });
    const userId = Number(match[1]);
    if (match[2]?.startsWith('/images')) {
        if (!await model.find(userId)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
        const imageId = Number(match[2].split('/')[2] || 0);
        if (req.method === 'GET' && imageId) {
            const image = await model.findImage(userId, imageId);
            if (!image) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy ảnh.' });
            res.writeHead(200, { 'Content-Type': image.mime, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" });
            return res.end(image.bytes);
        }
        if (req.method !== 'POST' || imageId) return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
        const body = await readBody(req, 7_500_000);
        const data = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(body.data || ''));
        if (!data) return sendJson(res, 400, { ok: false, message: 'Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.' });
        const bytes = Buffer.from(data[2], 'base64');
        const valid = data[1] === 'png' ? bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) : data[1] === 'jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
        if (!valid || bytes.length > 5 * 1024 * 1024) return sendJson(res, 400, { ok: false, message: 'Ảnh không hợp lệ hoặc vượt quá 5 MB.' });
        const id = await model.addImage(userId, `image/${data[1]}`, bytes);
        return sendJson(res, 201, { ok: true, url: `/api/admin/employee-profiles/${userId}/images/${id}` });
    }
    if (match[2] === '/avatar') {
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
        if (!await model.find(userId)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
        const body = await readBody(req, 2_900_000);
        const encoded = String(body.file || '');
        if (!encoded || encoded.length > 2_800_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return sendJson(res, 400, { ok: false, message: 'Ảnh không hợp lệ hoặc vượt quá 2 MB.' });
        const bytes = Buffer.from(encoded, 'base64');
        if (!bytes.length || bytes.length > 2 * 1024 * 1024) return sendJson(res, 400, { ok: false, message: 'Ảnh không hợp lệ hoặc vượt quá 2 MB.' });
        let extension = '';
        if (bytes.length >= 12 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) extension = 'png';
        else if (bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) extension = 'jpg';
        else if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') extension = 'webp';
        if (!extension) return sendJson(res, 400, { ok: false, message: 'Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.' });
        const filename = `${crypto.randomBytes(20).toString('hex')}.${extension}`;
        const directory = path.join(__dirname, '..', 'public', 'uploads', 'avatars');
        await fs.mkdir(directory, { recursive: true });
        await fs.writeFile(path.join(directory, filename), bytes, { flag: 'wx' });
        const avatarUrl = `/uploads/avatars/${filename}`;
        if (!await model.updateAvatar(userId, avatarUrl)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy hồ sơ nhân viên.' });
        return sendJson(res, 200, { ok: true, avatar_url: avatarUrl });
    }
    if (req.method === 'GET') {
        const employee = await model.find(userId);
        if (!employee) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
        const [records, lookups] = await Promise.all([
            recordsModel.list({ userid: userId, limit: 100, page: 1 }),
            recordsModel.lookups()
        ]);
        return sendJson(res, 200, { ok: true, employee, records: records.records, categories: lookups.categories });
    }
    if (req.method === 'PUT') {
        if (!await model.find(userId)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
        const body = await readBody(req, 100_000);
        const workHistory = String(body.work_history || '').trim();
        if (workHistory.length > 20000) return sendJson(res, 400, { ok: false, message: 'Quá trình làm việc không được vượt quá 20.000 ký tự.' });
        const result=await model.updateWorkHistory(userId, workHistory, Number(user.id));
        if(result.changedRows)notifications.notify([userId]);
        return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
}

module.exports = { handleEmployeeProfile };
