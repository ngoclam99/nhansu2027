'use strict';

const ZKLib = require('node-zklib');
const { COMMANDS } = require('node-zklib/constants');

module.exports = function createZktecoService() {
    const busyDevices = new Set();

    function publicError(error) {
        const message = String(error?.message || error || 'Lỗi không xác định.');
        if (/timeout|timed out/i.test(message)) return 'Thiết bị không phản hồi trong thời gian cho phép.';
        if (/ECONNREFUSED/i.test(message)) return 'Thiết bị từ chối kết nối.';
        if (/EHOSTUNREACH|ENETUNREACH/i.test(message)) return 'Không thể truy cập mạng của thiết bị.';
        return message.slice(0, 300);
    }

    async function withDevice(device, callback) {
        const id = Number(device.id);
        if (busyDevices.has(id)) {
            const error = new Error('Thiết bị đang thực hiện một tác vụ khác. Vui lòng thử lại sau.');
            error.statusCode = 409;
            throw error;
        }
        busyDevices.add(id);
        const host = String(device.resolved_ip || device.device_ip);
        const zk = new ZKLib(host, Number(device.device_port), 10000, 4000);
        let connected = false;
        try {
            await zk.createSocket();
            connected = true;
            return await callback(zk, { host, connectionType: zk.connectionType || 'unknown' });
        } catch (error) {
            const wrapped = new Error(publicError(error));
            wrapped.statusCode = error.statusCode || 502;
            throw wrapped;
        } finally {
            if (connected) {
                try { await zk.disconnect(); } catch { /* Socket đã đóng hoặc thiết bị ngắt trước. */ }
            }
            busyDevices.delete(id);
        }
    }

    function normalizeResult(result) {
        return {
            data: Array.isArray(result) ? result : (Array.isArray(result?.data) ? result.data : []),
            error: result?.err ? String(result.err) : ''
        };
    }

    function deviceTimeBuffer(date) {
        const encoded = (((((date.getFullYear() - 2000) * 12 + date.getMonth()) * 31
            + date.getDate() - 1) * 24 + date.getHours()) * 60 + date.getMinutes()) * 60
            + date.getSeconds();
        if (!Number.isInteger(encoded) || encoded < 0 || encoded > 0xFFFFFFFF) {
            throw new Error('Thời gian hiện tại nằm ngoài phạm vi thiết bị ZKTeco hỗ trợ.');
        }
        const buffer = Buffer.alloc(4);
        buffer.writeUInt32LE(encoded, 0);
        return buffer;
    }

    function localDateTime(date) {
        const pad = value => String(value).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} `
            + `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }

    return {
        async getInfo(device) {
            return withDevice(device, async (zk, connection) => ({
                connection,
                info: await zk.getInfo(),
                socket: {
                    connected: true,
                    type: connection.connectionType,
                    tcp: Boolean(zk.zklibTcp?.socket),
                    udp: Boolean(zk.zklibUdp?.socket)
                }
            }));
        },
        async getUsers(device) {
            return withDevice(device, async (zk, connection) => ({ connection, ...normalizeResult(await zk.getUsers()) }));
        },
        async getAttendances(device) {
            return withDevice(device, async (zk, connection) => ({ connection, ...normalizeResult(await zk.getAttendances()) }));
        },
        async disable(device) {
            return withDevice(device, async zk => { await zk.disableDevice(); return { success: true }; });
        },
        async enable(device) {
            return withDevice(device, async zk => { await zk.enableDevice(); return { success: true }; });
        },
        async clearAttendance(device) {
            return withDevice(device, async zk => { await zk.clearAttendanceLog(); return { success: true }; });
        },
        async syncTime(device) {
            return withDevice(device, async zk => {
                const now = new Date();
                let disabled = false;
                try {
                    await zk.disableDevice();
                    disabled = true;
                    await zk.executeCmd(COMMANDS.CMD_SET_TIME, deviceTimeBuffer(now));
                } finally {
                    if (disabled) await zk.enableDevice();
                }
                return { success: true, deviceTime: localDateTime(now) };
            });
        }
    };
};
