/* checkin.js — Xử lý trang chấm công nhân viên */
(function initCheckin() {
  'use strict';

  // ── DOM refs ──────────────────────────────────────────────────
  const $ = id => document.getElementById(id);
  const timeEl       = $('ci-time');
  const dateEl       = $('ci-date');
  const statusDot    = $('ci-status-dot');
  const statusLabel  = $('ci-status-label');
  const shiftTime    = $('ci-shift-time');
  const checkinTime  = $('ci-checkin-time');
  const checkoutTime = $('ci-checkout-time');
  const durationRow  = $('ci-duration-row');
  const durationEl   = $('ci-duration');
  const actionBtn    = $('ci-action-btn');
  const actionLabel  = $('ci-action-label');
  const actionHint   = $('ci-action-hint');
  const locationRow  = $('ci-location-row');
  const locationText = $('ci-location-text');
  const historyBody  = $('ci-history-body');
  const statDays     = $('stat-days');
  const statHours    = $('stat-hours');
  const statComplete = $('stat-complete');

  if (!timeEl) return; // Không phải trang checkin

  // ── State ─────────────────────────────────────────────────────
  let checkedIn = false;
  let checkinTimestamp = 0;
  let durationInterval = null;
  let geoPosition = null;
  let geoAddress = '';
  let geoError = null;
  let clockInterval = null;

  // ── Đồng hồ realtime ─────────────────────────────────────────
  const VI_DAYS = ['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  function tickClock() {
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    dateEl.textContent = `${VI_DAYS[now.getDay()]}, ${now.getDate()} tháng ${now.getMonth() + 1}, ${now.getFullYear()}`;
  }
  tickClock();
  clockInterval = setInterval(tickClock, 1000);

  // ── Đếm thời gian làm việc ────────────────────────────────────
  function formatDuration(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }
  function startDurationTick() {
    if (durationInterval) clearInterval(durationInterval);
    durationRow.style.display = '';
    durationInterval = setInterval(() => {
      const elapsed = Math.floor(Date.now() / 1000) - checkinTimestamp;
      durationEl.textContent = formatDuration(Math.max(0, elapsed));
    }, 1000);
  }
  function stopDurationTick() {
    if (durationInterval) { clearInterval(durationInterval); durationInterval = null; }
    durationRow.style.display = 'none';
  }

  // ── Địa lý ───────────────────────────────────────────────────
  function requestGeo() {
    geoAddress = '';
    return new Promise(resolve => {
      if (!navigator.geolocation) { geoError = 'Trình duyệt không hỗ trợ định vị.'; resolve(); return; }
      navigator.geolocation.getCurrentPosition(
        pos => {
          geoPosition = pos;
          const lat = pos.coords.latitude.toFixed(5);
          const lon = pos.coords.longitude.toFixed(5);
          locationRow.style.display = 'flex';
          locationText.textContent = lat + ', ' + lon;
          fetch('/api/geocode?lat=' + lat + '&lon=' + lon)
            .then(r => r.json())
            .then(d => {
              geoAddress = (d.ok && d.address) ? d.address : (lat + ', ' + lon);
              locationText.textContent = geoAddress;
            })
            .catch(() => { geoAddress = lat + ', ' + lon; })
            .finally(() => resolve());
        },
        err => {
          geoError = err.message;
          locationRow.style.display = 'flex';
          locationText.textContent = 'Không lấy được vị trí – ' + err.message;
          resolve();
        },
        { timeout: 8000, maximumAge: 60000 }
      );
    });
  }
  requestGeo();

  // ── Hiển thị trạng thái ───────────────────────────────────────
  function renderStatus(isCheckedIn, record, schedule) {
    checkedIn = isCheckedIn;

    if (isCheckedIn && record) {
      checkinTimestamp = Number(record.start_time);
      statusDot.className = 'ci-status-dot checked-in';
      statusLabel.textContent = 'Đang trong ca';
      checkinTime.textContent = new Date(checkinTimestamp * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      checkoutTime.textContent = '--:--';
      startDurationTick();
      actionBtn.classList.add('checkout-mode');
      actionLabel.textContent = 'Checkout – Kết thúc ca';
      actionHint.textContent = 'Nhấn khi bạn kết thúc ca làm việc.';
    } else if (!isCheckedIn && record && record.end_time > 0) {
      statusDot.className = 'ci-status-dot checked-out';
      statusLabel.textContent = 'Đã kết thúc ca';
      checkinTime.textContent = new Date(Number(record.start_time) * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      checkoutTime.textContent = new Date(Number(record.end_time) * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      stopDurationTick();
      actionBtn.classList.remove('checkout-mode');
      actionLabel.textContent = 'Checkin – Bắt đầu ca mới';
      actionHint.textContent = 'Ca hôm nay đã kết thúc. Có thể checkin ca mới.';
    } else {
      statusDot.className = 'ci-status-dot';
      statusLabel.textContent = 'Chưa vào ca';
      checkinTime.textContent = '--:--';
      checkoutTime.textContent = '--:--';
      stopDurationTick();
      actionBtn.classList.remove('checkout-mode');
      actionLabel.textContent = 'Checkin – Bắt đầu ca';
      actionHint.textContent = 'Nhấn nút khi bạn bắt đầu ca làm việc.';
    }

    // Ca làm việc từ lịch
    if (schedule) {
      const morning = schedule.morning_addtime && schedule.morning_endtime
        ? `${schedule.morning_addtime} – ${schedule.morning_endtime}` : '';
      const afternoon = schedule.afternoon_addtime && schedule.afternoon_endtime
        ? `${schedule.afternoon_addtime} – ${schedule.afternoon_endtime}` : '';
      shiftTime.textContent = [morning, afternoon].filter(Boolean).join(' / ') || '--:-- – --:--';
    }

    actionBtn.disabled = false;
  }

  // ── Render thống kê ──────────────────────────────────────────
  function renderStats(stats) {
    if (!stats) return;
    statDays.textContent = stats.completed || 0;
    const totalH = Math.floor((stats.total_seconds || 0) / 3600);
    const totalM = Math.floor(((stats.total_seconds || 0) % 3600) / 60);
    statHours.textContent = `${totalH}h${totalM > 0 ? ' ' + totalM + 'm' : ''}`;
    statComplete.textContent = stats.completed || 0;
  }

  // ── Render lịch sử ───────────────────────────────────────────
  function renderHistory(history) {
    historyBody.replaceChildren();
    if (!history || !history.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.className = 'ci-no-data';
      td.textContent = 'Chưa có dữ liệu chấm công.';
      tr.append(td);
      historyBody.append(tr);
      return;
    }
    history.forEach(row => {
      const start = new Date(Number(row.start_time) * 1000);
      const end = row.end_time > 0 ? new Date(Number(row.end_time) * 1000) : null;
      const duration = (row.end_time > 0)
        ? formatDuration(Number(row.end_time) - Number(row.start_time))
        : (row.end_time === 0 && row.status !== 2 ? '⏱ Đang chạy' : '--');

      let statusHtml = '';
      if (Number(row.status) === 2 && row.end_time > 0) statusHtml = '<span class="ci-pill ci-pill-done">✓ Hoàn thành</span>';
      else if (row.end_time === 0) statusHtml = '<span class="ci-pill ci-pill-ongoing">↻ Đang ca</span>';
      else statusHtml = '<span class="ci-pill ci-pill-miss">! Thiếu checkout</span>';

      const dayNames = ['CN','T2','T3','T4','T5','T6','T7'];
      const dayLabel = `${dayNames[start.getDay()]} ${start.getDate()}/${start.getMonth()+1}`;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${dayLabel}</strong></td>
        <td>${start.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}</td>
        <td>${end ? end.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}) : '--'}</td>
        <td style="font-variant-numeric:tabular-nums">${duration}</td>
        <td>${renderAddress(row.address, row.location)}</td>
        <td>${statusHtml}</td>`;
      historyBody.append(tr);
    });
  }
  function escapeHtml(v) { return String(v||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]); }
  function renderAddress(address, location) {
    const loc = String(location || '').trim();
    const locParts = loc.split(',');
    const mLat = locParts[0] ? locParts[0].trim() : '';
    const mLon = locParts[1] ? locParts[1].trim() : '';
    const mapUrl = (mLat && mLon) ? 'https://www.google.com/maps?q=' + mLat + ',' + mLon : '';
    const isCoord = /^-?\d+\.\d+,\s*-?\d+\.\d+$/.test(String(address || '').trim());
    const label = (!address || isCoord) ? (mLat && mLon ? mLat + ', ' + mLon : 'Không xác định') : escapeHtml(address);
    const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>';
    if (!mapUrl) return '<span class="ci-addr">' + label + '</span>';
    return '<a class="ci-addr ci-addr-link" href="' + mapUrl + '" target="_blank" rel="noopener" title="Xem trên Google Maps">' + icon + label + '</a>';
  }

  // ── Load dữ liệu ban đầu ──────────────────────────────────────
  async function loadInitial() {
    try {
      const [statusRes, historyRes] = await Promise.all([
        fetch('/api/checkin/status'),
        fetch('/api/checkin/history')
      ]);
      if (!statusRes.ok) throw new Error('Không tải được trạng thái.');
      const { status, schedule, stats } = await statusRes.json();
      renderStatus(status.checkedIn, status.record, schedule);
      renderStats(stats);
      if (historyRes.ok) {
        const { history } = await historyRes.json();
        renderHistory(history);
      }
    } catch (err) {
      actionHint.textContent = 'Lỗi: ' + err.message;
      actionLabel.textContent = 'Checkin – Bắt đầu ca';
      actionBtn.disabled = false;
    }
  }
  loadInitial();

  // ── Nút checkin/checkout ─────────────────────────────────────
  actionBtn.addEventListener('click', async () => {
    actionBtn.disabled = true;
    const wasCheckedIn = checkedIn;
    const endpoint = wasCheckedIn ? '/api/checkin/out' : '/api/checkin/in';

    if (!geoAddress && !geoError) await requestGeo();
    const payload = {};
    if (geoPosition) {
      payload.latitude  = geoPosition.coords.latitude;
      payload.longitude = geoPosition.coords.longitude;
      payload.address   = geoAddress || (geoPosition.coords.latitude.toFixed(5) + ', ' + geoPosition.coords.longitude.toFixed(5));
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Thao tác thất bại.');

      const _now = new Date();
      const _timeStr = _now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const _addr = geoAddress || '';
      const _addrLine = _addr ? `<div style="font-size:12px;color:#6b8fa9;margin-top:6px;line-height:1.4">\uD83D\uDCCD ${_addr}</div>` : '';
      window.Swal?.fire({
        toast: true, position: 'top-end',
        icon: 'success',
        title: wasCheckedIn ? 'Checkout thành công!' : 'Checkin thành công!',
        html: `<span style="font-size:13px;color:#3d5a73">${wasCheckedIn ? 'Kết thúc ca' : 'Bắt đầu ca'} lúc <strong>${_timeStr}</strong></span>${_addrLine}`,
        showConfirmButton: false, timer: 4000, timerProgressBar: true
      });

      // Reload trạng thái + lịch sử
      await loadInitial();
      requestGeo();
    } catch (err) {
      window.Swal?.fire({ icon: 'error', title: 'Thao tác thất bại', text: err.message, confirmButtonText: 'Đóng', showCloseButton: true });
      actionBtn.disabled = false;
    }
  });

})();
