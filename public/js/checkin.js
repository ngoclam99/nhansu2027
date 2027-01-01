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
  const historyMore = $('ci-history-more');
  const classificationField = $('ci-classification-field');
  const classificationLabel = $('ci-classification-label');
  const classificationSelect = $('ci-classification');
  const cameraModal = $('ci-camera-modal');
  const cameraCard = cameraModal?.querySelector('.ci-camera-card');
  const cameraTitle = $('ci-camera-title');
  const cameraVideo = $('ci-camera-video');
  const cameraPreview = $('ci-camera-preview');
  const cameraCanvas = $('ci-camera-canvas');
  const cameraMessage = $('ci-camera-message');
  const cameraCapture = $('ci-camera-capture');
  const cameraRetake = $('ci-camera-retake');
  const cameraConfirm = $('ci-camera-confirm');
  const cameraCancel = $('ci-camera-cancel');
  const cameraClose = $('ci-camera-close');

  if (!timeEl) return; // Không phải trang checkin

  // ── State ─────────────────────────────────────────────────────
  let checkedIn = false;
  let checkinTimestamp = 0;
  let durationInterval = null;
  let geoPosition = null;
  let geoAddress = '';
  let geoError = null;
  let clockInterval = null;
  let attendanceContext = null;
  let historyRecords = [];
  let visibleHistoryCount = 5;
  let cameraStream = null;
  let capturedImage = '';
  let cameraResolver = null;
  let cameraTrigger = null;
  let departmentsLoading = false;

  const departmentsBlock = document.querySelector('.ci-departments');
  const sidebar = document.querySelector('.ci-sidebar');
  const historyCard = document.querySelector('.ci-history-card');
  const desktopLayout = window.matchMedia('(min-width: 761px)');
  function positionDepartments() {
    if (!departmentsBlock || !sidebar || !historyCard) return;
    if (desktopLayout.matches) sidebar.append(departmentsBlock);
    else historyCard.before(departmentsBlock);
  }
  positionDepartments();
  desktopLayout.addEventListener('change', positionDepartments);

  async function loadDepartmentCounts() {
    const list = $('ci-departments-list');
    if (!list || departmentsLoading) return;
    departmentsLoading = true;
    try {
      const response = await fetch('/api/checkin/departments', { cache: 'no-store' });
      if (!response.ok) throw new Error('Không tải được thống kê phòng ban.');
      const data = await response.json();
      if (!data.ok || !Array.isArray(data.departments)) throw new Error('Không tải được thống kê phòng ban.');
      const scrollTop = list.scrollTop;
      list.replaceChildren();
      if (!data.departments.length) { list.textContent = 'Hiện không có nhân viên đang làm việc.'; return; }
      data.departments.forEach(department => {
        const section = document.createElement('section');
        section.className = 'ci-department-group';
        const header = document.createElement('div');
        header.className = 'ci-department-group-heading';
        const name = document.createElement('h3');
        name.textContent = department.title;
        const count = document.createElement('strong');
        const employees = Array.isArray(department.employees) ? department.employees : [];
        count.textContent = `${employees.length} người`;
        header.append(name, count);
        const people = document.createElement('ul');
        people.className = 'ci-department-people';
        employees.forEach(employee => {
          const person = document.createElement('li');
          const indicator = document.createElement('span');
          indicator.className = 'ci-department-online';
          indicator.setAttribute('aria-hidden', 'true');
          const label = document.createElement('span');
          label.textContent = employee.username ? `${employee.full_name} (${employee.username})` : employee.full_name;
          person.append(indicator, label);
          people.append(person);
        });
        section.append(header, people);
        list.append(section);
      });
      list.scrollTop = scrollTop;
    } catch {
      list.textContent = 'Không tải được thống kê phòng ban.';
    } finally {
      departmentsLoading = false;
    }
  }

  loadDepartmentCounts();
  window.setInterval(() => { if (!document.hidden) loadDepartmentCounts(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadDepartmentCounts(); });

  function stopCamera() {
    cameraStream?.getTracks().forEach(track => track.stop());
    cameraStream = null;
    if (cameraVideo) cameraVideo.srcObject = null;
  }

  function resetCameraPreview() {
    capturedImage = '';
    cameraVideo?.classList.remove('hidden');
    cameraPreview?.classList.add('hidden');
    cameraCapture?.classList.remove('hidden');
    cameraRetake?.classList.add('hidden');
    cameraConfirm?.classList.add('hidden');
    cameraMessage?.classList.remove('is-error');
    if (cameraMessage) cameraMessage.textContent = 'Đặt khuôn mặt trong khung hình và chụp ảnh rõ nét.';
  }

  function closeCamera(result = '') {
    stopCamera();
    cameraModal?.classList.add('hidden');
    const resolve = cameraResolver;
    cameraResolver = null;
    resolve?.(result);
    cameraTrigger?.focus();
    cameraTrigger = null;
  }

  async function startCamera() {
    resetCameraPreview();
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Trình duyệt không hỗ trợ chụp ảnh bằng camera.');
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false
    });
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play();
  }

  function requestAttendancePhoto(isCheckout) {
    cameraTrigger = document.activeElement;
    cameraTitle.textContent = isCheckout ? 'Chụp ảnh check-out' : 'Chụp ảnh check-in';
    cameraModal.classList.remove('hidden');
    cameraCard.focus();
    return new Promise(resolve => {
      cameraResolver = resolve;
      startCamera().catch(error => {
        cameraMessage.textContent = error.message || 'Không thể mở camera.';
        cameraMessage.classList.add('is-error');
        cameraCapture.classList.add('hidden');
      });
    });
  }

  cameraCapture?.addEventListener('click', () => {
    const sourceWidth = cameraVideo.videoWidth;
    const sourceHeight = cameraVideo.videoHeight;
    if (!sourceWidth || !sourceHeight) return;
    const maxWidth = 960;
    const scale = Math.min(1, maxWidth / sourceWidth);
    cameraCanvas.width = Math.round(sourceWidth * scale);
    cameraCanvas.height = Math.round(sourceHeight * scale);
    const context = cameraCanvas.getContext('2d');
    context.translate(cameraCanvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(cameraVideo, 0, 0, cameraCanvas.width, cameraCanvas.height);
    capturedImage = cameraCanvas.toDataURL('image/jpeg', 0.78);
    cameraPreview.src = capturedImage;
    cameraVideo.classList.add('hidden');
    cameraPreview.classList.remove('hidden');
    cameraCapture.classList.add('hidden');
    cameraRetake.classList.remove('hidden');
    cameraConfirm.classList.remove('hidden');
    cameraMessage.textContent = 'Kiểm tra ảnh trước khi xác nhận chấm công.';
  });
  cameraRetake?.addEventListener('click', resetCameraPreview);
  cameraConfirm?.addEventListener('click', () => capturedImage && closeCamera(capturedImage));
  cameraCancel?.addEventListener('click', () => closeCamera(''));
  cameraClose?.addEventListener('click', () => closeCamera(''));
  cameraModal?.addEventListener('click', event => { if (event.target === cameraModal) closeCamera(''); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !cameraModal?.classList.contains('hidden')) closeCamera('');
  });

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

  function renderAttendanceContext(context) {
    attendanceContext = context || null;
    const classifications = context?.classifications || [];
    classificationField.hidden = classifications.length === 0;
    classificationLabel.textContent = checkedIn ? 'Phân loại checkout' : 'Phân loại checkin';
    classificationSelect.replaceChildren(new Option('-- Chọn phân loại --', ''));
    classifications.forEach(item => {
      const detail = [item.id_symbol, item.note_c].filter(Boolean).join(' - ');
      classificationSelect.add(new Option(detail ? `${item.title} (${detail})` : item.title, item.id));
    });
    if (context?.isDayOff) {
      actionHint.textContent = context.message;
    } else if (context && !context.isWorkingTime && !checkedIn) {
      actionHint.textContent = 'Ngoài thời gian làm việc - hệ thống sẽ yêu cầu xác nhận.';
    }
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
  function renderHistory(history, reset = true) {
    if (reset) {
      historyRecords = Array.isArray(history) ? history : [];
      visibleHistoryCount = 5;
    }
    historyBody.replaceChildren();
    if (!historyRecords.length) {
      historyMore?.classList.add('hidden');
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 8;
      td.className = 'ci-no-data';
      td.textContent = 'Chưa có dữ liệu chấm công.';
      tr.append(td);
      historyBody.append(tr);
      return;
    }
    historyRecords.slice(0, visibleHistoryCount).forEach(row => {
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
      const checkinImage = renderAttendanceImage(row.img_start, `Ảnh check-in ${dayLabel}`);
      const checkoutImage = renderAttendanceImage(row.img_end, `Ảnh check-out ${dayLabel}`);
      const timeRange = `${start.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})} - ${end ? end.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}) : 'Đang ca'}`;
      const openClass = !end ? ' is-open' : '';

      const tr = document.createElement('tr');
      tr.className = `ci-history-record${openClass}`;
      tr.innerHTML = `
        <td class="ci-mobile-summary" colspan="8">
         <button class="ci-history-toggle" type="button" aria-expanded="${!end}">
          <span class="ci-history-summary-date">${dayLabel}</span>
          <span class="ci-history-summary-time">${timeRange}</span>
          <span class="ci-history-summary-duration">${duration}</span>
          <span class="ci-history-summary-status">${statusHtml}</span>
          <span class="ci-history-chevron" aria-hidden="true">⌄</span>
         </button>
        </td>
        <td class="ci-mobile-detail ci-detail-date" data-label="Ngày"><strong>${dayLabel}</strong></td>
        <td class="ci-mobile-detail" data-label="Giờ vào">${start.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}</td>
        <td class="ci-mobile-detail" data-label="Ảnh vào">${checkinImage}</td>
        <td class="ci-mobile-detail" data-label="Giờ ra">${end ? end.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}) : '--'}</td>
        <td class="ci-mobile-detail" data-label="Ảnh ra">${checkoutImage}</td>
        <td class="ci-mobile-detail" data-label="Thời gian" style="font-variant-numeric:tabular-nums">${duration}</td>
        <td class="ci-mobile-detail" data-label="Địa điểm">${renderAddress(row.address, row.location)}</td>
        <td class="ci-mobile-detail" data-label="Trạng thái">${statusHtml}</td>`;
      historyBody.append(tr);
    });
    historyMore?.classList.toggle('hidden', visibleHistoryCount >= historyRecords.length);
  }
  function escapeHtml(v) { return String(v||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]); }
  function normalizeAttendanceImage(source) {
    const value = String(source || '').trim().replace(/\\/g, '/');
    if (!value || value.split('/').includes('..')) return '';
    if (/^https?:\/\//i.test(value)) return value;
    if (/^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(value)) return value;
    if (/^[a-zA-Z0-9][a-zA-Z0-9_./-]+$/.test(value)) return '/' + value;
    return '';
  }
  function renderAttendanceImage(source, label) {
    const safeSource = normalizeAttendanceImage(source);
    if (!safeSource) return '<span class="ci-photo-empty" aria-label="Không có ảnh">—</span>';
    return `<button class="ci-photo-button" type="button" data-attendance-image="${escapeHtml(safeSource)}" data-attendance-label="${escapeHtml(label)}" aria-label="Xem ${escapeHtml(label)}">`
      + `<img src="${escapeHtml(safeSource)}" alt="" loading="lazy"/></button>`;
  }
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
  historyBody.addEventListener('click', event => {
    const toggle = event.target.closest('.ci-history-toggle');
    if (toggle) {
      const record = toggle.closest('.ci-history-record');
      const willOpen = !record.classList.contains('is-open');
      historyBody.querySelectorAll('.ci-history-record.is-open').forEach(item => {
        if (item === record) return;
        item.classList.remove('is-open');
        item.querySelector('.ci-history-toggle')?.setAttribute('aria-expanded', 'false');
      });
      record.classList.toggle('is-open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
      return;
    }
    const button = event.target.closest('[data-attendance-image]');
    if (!button) return;
    window.Swal?.fire({
      title: button.dataset.attendanceLabel || 'Ảnh chấm công',
      imageUrl: button.dataset.attendanceImage,
      imageAlt: button.dataset.attendanceLabel || 'Ảnh chấm công',
      width: 'min(820px, calc(100vw - 32px))',
      showCloseButton: true,
      confirmButtonText: 'Đóng',
      customClass: { popup: 'ci-photo-popup', image: 'ci-photo-large' }
    });
  });
  historyMore?.addEventListener('click', () => {
    visibleHistoryCount += 5;
    renderHistory(historyRecords, false);
  });

  // ── Load dữ liệu ban đầu ──────────────────────────────────────
  async function loadInitial() {
    try {
      const [statusRes, historyRes] = await Promise.all([
        fetch('/api/checkin/status'),
        fetch('/api/checkin/history')
      ]);
      if (!statusRes.ok) throw new Error('Không tải được trạng thái.');
      const { status, schedule, stats, attendanceContext: context, dailyUsage } = await statusRes.json();
      renderStatus(status.checkedIn, status.record, schedule);
      renderAttendanceContext(context);
      $('ci-daily-usage').textContent = dailyUsage.limit
        ? `${dailyUsage.used}/${dailyUsage.limit} lượt - còn ${dailyUsage.remaining} lượt`
        : `${dailyUsage.used} lượt - không giới hạn`;
      if (!status.checkedIn && dailyUsage.limit && dailyUsage.remaining === 0) {
        actionBtn.disabled = true;
        actionHint.textContent = 'Bạn đã dùng hết lượt check-in hôm nay.';
      }
      renderStats(stats);
      if (historyRes.ok) {
        const { history } = await historyRes.json();
        renderHistory(history);
      }
    } catch (err) {
      actionHint.textContent = 'Lỗi: ' + err.message;
      actionLabel.textContent = 'Checkin – Bắt đầu ca';
      actionBtn.disabled = true;
    }
  }
  loadInitial();

  // ── Nút checkin/checkout ─────────────────────────────────────
  actionBtn.addEventListener('click', async () => {
    actionBtn.disabled = true;
    const wasCheckedIn = checkedIn;
    const endpoint = wasCheckedIn ? '/api/checkin/out' : '/api/checkin/in';

    if (!classificationField.hidden && !classificationSelect.value) {
      window.Swal?.fire({
        icon: 'warning',
        title: 'Chưa chọn phân loại',
        text: `Vui lòng chọn phân loại ${wasCheckedIn ? 'checkout' : 'checkin'}.`,
        confirmButtonText: 'Đã hiểu'
      });
      actionBtn.disabled = false;
      classificationSelect.focus();
      return;
    }

    let confirmedOutsideHours = false;
    if (!wasCheckedIn && attendanceContext?.requireConfirm) {
      const confirmation = await window.Swal?.fire({
        icon: 'warning',
        title: attendanceContext.isDayOff ? 'Checkin vào ngày nghỉ?' : 'Checkin ngoài giờ?',
        text: attendanceContext.message,
        showCancelButton: true,
        confirmButtonText: 'Vẫn checkin',
        cancelButtonText: 'Hủy'
      });
      if (!confirmation?.isConfirmed) {
        actionBtn.disabled = false;
        return;
      }
      confirmedOutsideHours = true;
    }

    if (!geoAddress && !geoError) await requestGeo();
    const imageData = await requestAttendancePhoto(wasCheckedIn);
    if (!imageData) {
      actionBtn.disabled = false;
      return;
    }
    const payload = {};
    payload.image_data = imageData;
    payload.classification_id = Number(classificationSelect?.value) || 0;
    payload.confirm_outside_hours = confirmedOutsideHours;
    if (geoPosition) {
      payload.latitude  = geoPosition.coords.latitude;
      payload.longitude = geoPosition.coords.longitude;
      payload.address   = geoAddress || (geoPosition.coords.latitude.toFixed(5) + ', ' + geoPosition.coords.longitude.toFixed(5));
    }

    try {
      const submit = async () => {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return { response, data: await response.json() };
      };
      let { response: res, data } = await submit();
      if (!wasCheckedIn && data.code === 'CONFIRM_OUTSIDE_HOURS') {
        const confirmation = await window.Swal?.fire({
          icon: 'warning',
          title: 'Xác nhận checkin ngoài giờ',
          text: data.message,
          showCancelButton: true,
          confirmButtonText: 'Vẫn checkin',
          cancelButtonText: 'Hủy'
        });
        if (!confirmation?.isConfirmed) {
          actionBtn.disabled = false;
          return;
        }
        payload.confirm_outside_hours = true;
        ({ response: res, data } = await submit());
      }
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
      loadDepartmentCounts();
      requestGeo();
    } catch (err) {
      window.Swal?.fire({ icon: 'error', title: 'Thao tác thất bại', text: err.message, confirmButtonText: 'Đóng', showCloseButton: true });
      await loadInitial();
    }
  });

})();
