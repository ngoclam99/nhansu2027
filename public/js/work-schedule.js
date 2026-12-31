/* work-schedule.js v2 */
(function initWS() {
  var G = function(id) { return document.getElementById(id); };
  var yr = new Date().getFullYear(), mo = new Date().getMonth() + 1;
  var dayOffs = [], schedCfg = null, editId = null, calendarDays = [], weekendDays = [];

  /* ── API helper ───────────────────────────────────────── */
  function apiFetch(u, opts) {
    return fetch(u, opts).then(function(r) {
      return r.json().then(function(d) {
        if (!r.ok || !d.ok) throw new Error(d.message || 'err');
        return d;
      });
    });
  }

  /* ── Load tất cả dữ liệu tháng ───────────────────────── */
  function loadAll() {
    var base = '/api/admin/work-schedule';
    Promise.all([
      apiFetch(base + '?year=' + yr + '&month=' + mo),
      apiFetch(base + '/config')
    ]).then(function(res) {
      dayOffs = res[0].dayOffs || [];
      calendarDays = res[0].days || [];
      weekendDays = res[0].weekend || [];
      schedCfg = res[1].config || null;
      updateStats(res[0].stats);
      renderCalendar();
    }).catch(function(e) { console.error('loadAll:', e.message); });
  }

  function updateStats(s) {
    s = s || {};
    var t = G('ws-stat-total'), w = G('ws-stat-work'), o = G('ws-stat-off');
    if (t) t.textContent = s.totalDays || 0;
    if (w) w.textContent = s.workDays  || 0;
    if (o) o.textContent = s.offDays   || 0;
  }

  /* ── Calendar render ──────────────────────────────────── */
  function mkEl(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  function renderCalendar() {
    var grid = G('ws-cal-grid'); if (!grid) return;
    var nav = G('ws-nav-title'); if (nav) nav.textContent = 'Tháng ' + mo + ' / ' + yr;
    var today = new Date();
    var daysInMonth = new Date(yr, mo, 0).getDate();
    var first = new Date(yr, mo - 1, 1);
    var startOff = first.getDay() - 1; if (startOff < 0) startOff = 6;
    var offMap = {}; dayOffs.forEach(function(d) { offMap[Number(d.day)] = d; });
    var cells = [], prevDays = new Date(yr, mo - 1, 0).getDate();
    for (var i = startOff - 1; i >= 0; i--) cells.push({ day: prevDays - i, other: true });
    for (var d = 1; d <= daysInMonth; d++) cells.push({ day: d });
    var rem = (7 - (cells.length % 7)) % 7;
    for (var n = 1; n <= rem; n++) cells.push({ day: n, other: true });
    grid.innerHTML = '';
    cells.forEach(function(cell) {
      var div = mkEl('div', 'ws-cal-day');
      if (cell.other) {
        div.classList.add('other-month');
        div.innerHTML = '<span class=ws-day-num>' + cell.day + '</span>';
        grid.appendChild(div); return;
      }
      var date = new Date(yr, mo - 1, cell.day), dow = date.getDay();
      var isToday = today.getFullYear() === yr && today.getMonth() === mo - 1 && today.getDate() === cell.day;
      if (dow === 0 || dow === 6) div.classList.add('is-sunday');
      if (isToday) div.classList.add('today');
      var ev = '';
      if (offMap[cell.day]) {
        div.classList.add('is-dayoff');
        var off = offMap[cell.day], lbl = (off.title || 'Nghỉ').substring(0, 20);
        ev = '<span class=ws-event-dayoff data-id=' + off.id + '>' + lbl + '</span>';
      } else if (!calendarDays[cell.day - 1]?.working) {
        div.classList.add('is-dayoff'); ev = '<span class=ws-event-dayoff>Nghỉ</span>';
      } else {
        ev = dow === 0 ? '<span class=ws-event-work>Làm việc - ngoài HC</span>' : '<span class=ws-event-work>Làm việc</span>';
      }
      div.innerHTML = '<span class=ws-day-num>' + cell.day + '</span><div class=ws-events>' + ev + '</div><button class=ws-add-btn data-day=' + cell.day + '>+</button>';
      grid.appendChild(div);
    });
    grid.onclick = function(e) {
      var ab = e.target.closest('.ws-add-btn');
      if (ab) { openDayOffModal(Number(ab.dataset.day)); return; }
      var ev2 = e.target.closest('.ws-event-dayoff');
      if (ev2 && ev2.dataset.id) openEditModal(Number(ev2.dataset.id));
    };
  }

  /* ── Overlay helpers ──────────────────────────────────── */
  function showOv(id) { var o = document.getElementById('ws-overlay-' + id); if (o) o.classList.add('open'); }
  function hideOv(id) { var o = document.getElementById('ws-overlay-' + id); if (o) o.classList.remove('open'); }

  /* ── Nav tháng ────────────────────────────────────────── */
  var pb = G('ws-prev'), nb = G('ws-next'), tb = G('ws-today');
  if (pb) pb.onclick = function() { mo--; if (mo < 1) { mo = 12; yr--; } loadAll(); };
  if (nb) nb.onclick = function() { mo++; if (mo > 12) { mo = 1; yr++; } loadAll(); };
  if (tb) tb.onclick = function() { yr = new Date().getFullYear(); mo = new Date().getMonth() + 1; loadAll(); };

  /* ── Custom days picker helpers ──────────────────────── */
  function syncCustomDaysVisibility() {
    var wrap = G('ws-custom-days-wrap');
    if (!wrap) return;
    var checked = document.querySelector('input[name="ws-apply-days"]:checked');
    if (checked && checked.value === 'custom') wrap.classList.add('visible');
    else wrap.classList.remove('visible');
    G('ws-weekend-wrap').hidden = !checked || !['alternate', 'monthly'].includes(checked.value);
  }

  function renderWeekend() {
    G('ws-weekend-title').textContent = 'Chọn ngày cuối tuần - tháng ' + mo + '/' + yr;
    var list = G('ws-weekend-list');
    list.replaceChildren();
    weekendDays.forEach(function(item) {
      var label = document.createElement('label');
      label.className = 'ws-weekend-item';
      var input = document.createElement('input');
      input.type = 'checkbox'; input.checked = item.scheduled; input.dataset.date = item.date;
      var text = document.createElement('span');
      text.textContent = (item.weekday === 6 ? 'T7 ' : 'CN ') + String(item.day).padStart(2, '0') + '/' + String(mo).padStart(2, '0') + (item.holiday ? ' (nghỉ lễ)' : '');
      label.append(input, text); list.append(label);
    });
  }

  function setCustomDows(dows) {
    document.querySelectorAll('.ws-dow-chip').forEach(function(chip) {
      chip.classList.toggle('on', dows.indexOf(Number(chip.dataset.dow)) !== -1);
    });
  }

  function getCustomDows() {
    var result = [];
    document.querySelectorAll('.ws-dow-chip.on').forEach(function(chip) {
      result.push(Number(chip.dataset.dow));
    });
    return result;
  }

  // Toggle chip khi click
  document.querySelectorAll('.ws-dow-chip').forEach(function(chip) {
    chip.onclick = function() { chip.classList.toggle('on'); };
  });

  // Show/hide custom picker khi đổi radio
  document.querySelectorAll('input[name="ws-apply-days"]').forEach(function(r) {
    r.addEventListener('change', function() {
      if (r.checked && r.value === 'alternate') {
        G('ws-morning-in').value = '08:00'; G('ws-morning-out').value = '12:00';
        G('ws-afternoon-in').value = '13:00'; G('ws-afternoon-out').value = '17:30';
        G('ws-overnight').checked = false;
      }
      syncCustomDaysVisibility();
    });
  });

  /* ── Preset buttons ───────────────────────────────────── */
  function applyPreset(key) {
    G('ws-office-fields').hidden = key !== 'HC';
    G('ws-overtime-fields').hidden = key !== 'OT';
    document.querySelectorAll('.ws-preset-btn').forEach(function(btn) {
      btn.classList.toggle('active', btn.dataset.preset === key);
    });
  }

  document.querySelectorAll('.ws-preset-btn').forEach(function(btn) {
    btn.onclick = function() { applyPreset(btn.dataset.preset); };
  });

  /* ── Modal Cài đặt ca làm việc ────────────────────────── */
  var osb = G('ws-open-schedule');
  if (osb) osb.onclick = function() {
    if (schedCfg) {
      var fi = G('ws-shift-title');  if (fi) fi.value = schedCfg.title || '';
      var mi = G('ws-morning-in');   if (mi) mi.value = schedCfg.morning_addtime || '';
      var mo_ = G('ws-morning-out'); if (mo_) mo_.value = schedCfg.morning_endtime || '';
      var ai = G('ws-afternoon-in'); if (ai) ai.value = schedCfg.afternoon_addtime || '';
      var ao = G('ws-afternoon-out');if (ao) ao.value = schedCfg.afternoon_endtime || '';
      var ov = G('ws-overnight');    if (ov) ov.checked = !!schedCfg.overnight;
      var lm = G('ws-late-min');     if (lm) lm.value = schedCfg.late_allow_min != null ? schedCfg.late_allow_min : 15;
      var bm = G('ws-break-min');    if (bm) bm.value = schedCfg.break_min != null ? schedCfg.break_min : 60;
      var dl = G('ws-daily-checkin-limit'); if (dl) dl.value = schedCfg.daily_checkin_limit != null ? schedCfg.daily_checkin_limit : 0;
      var wc = G('ws-work-coeff');   if (wc) wc.value = schedCfg.work_coeff != null ? String(Number(schedCfg.work_coeff).toFixed(1)) : '1.0';
      var ot = G('ws-ot-mode');      if (ot) ot.value = schedCfg.ot_mode || 'manual';
      G('ws-overtime-start').value = (schedCfg.overtime_start || '').slice(0, 5);
      G('ws-overtime-end').value = (schedCfg.overtime_end || '').slice(0, 5);
      var ad = schedCfg.apply_days || 'mon-fri';
      document.querySelectorAll('input[name="ws-apply-days"]').forEach(function(r) { r.checked = r.value === ad; });
      var savedDows = [];
      try { savedDows = JSON.parse(schedCfg.custom_days || '[]'); } catch(e) { savedDows = []; }
      setCustomDows(savedDows);
      syncCustomDaysVisibility();
    }
    else {
      G('ws-shift-title').value = 'Ca hành chính';
      G('ws-morning-in').value = '08:00'; G('ws-morning-out').value = '12:00';
      G('ws-afternoon-in').value = '13:00'; G('ws-afternoon-out').value = '17:30';
      G('ws-overnight').checked = false;
      G('ws-overtime-start').value = ''; G('ws-overtime-end').value = '';
    }
    applyPreset('HC');
    renderWeekend();
    syncCustomDaysVisibility();
    showOv('schedule');
  };

  var csb = G('ws-close-schedule'); if (csb) csb.onclick = function() { hideOv('schedule'); };

  var ssb = G('ws-save-schedule');
  if (ssb) ssb.onclick = function() {
    var limitInput = G('ws-daily-checkin-limit');
    if (!limitInput.reportValidity()) return;
    if (limitInput.value === '') { limitInput.focus(); return; }
    var applyDays = 'mon-fri';
    document.querySelectorAll('input[name="ws-apply-days"]').forEach(function(r) { if (r.checked) applyDays = r.value; });
    var overtimeStart = G('ws-overtime-start').value, overtimeEnd = G('ws-overtime-end').value;
    if ((overtimeStart || overtimeEnd) && (!overtimeStart || !overtimeEnd || overtimeStart === overtimeEnd)) {
      if (window.Swal) Swal.fire({ icon: 'error', title: 'Giờ làm thêm không hợp lệ', text: 'Nhập đầy đủ giờ bắt đầu và kết thúc khác nhau.' });
      return;
    }
    var pl = {
      title:            G('ws-shift-title')  ? G('ws-shift-title').value.trim()  : '',
      morningAddtime:   G('ws-morning-in')   ? G('ws-morning-in').value          : '',
      morningEndtime:   G('ws-morning-out')  ? G('ws-morning-out').value         : '',
      afternoonAddtime: G('ws-afternoon-in') ? G('ws-afternoon-in').value        : '',
      afternoonEndtime: G('ws-afternoon-out')? G('ws-afternoon-out').value       : '',
      overnight:        G('ws-overnight')    ? G('ws-overnight').checked ? 1 : 0 : 0,
      shiftType:        schedCfg?.shift_type || 'HC',
      overtimeStart:    overtimeStart,
      overtimeEnd:      overtimeEnd,
      applyDays:        applyDays,
      customDays:       applyDays === 'custom' ? JSON.stringify(getCustomDows()) : '[]',
      lateAllowMin:     G('ws-late-min')     ? Number(G('ws-late-min').value)    : 15,
      breakMin:         G('ws-break-min')    ? Number(G('ws-break-min').value)   : 60,
      dailyCheckinLimit: Number(limitInput.value),
      year: yr, month: mo,
      weekend: Array.from(G('ws-weekend-list').querySelectorAll('input')).map(function(input) { return { date: input.dataset.date, working: input.checked }; }),
      workCoeff:        G('ws-work-coeff')   ? G('ws-work-coeff').value          : '1.0',
      otMode:           G('ws-ot-mode')      ? G('ws-ot-mode').value             : 'manual'
    };
    apiFetch('/api/admin/work-schedule', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pl) })
      .then(function() {
        hideOv('schedule'); loadAll();
        if (window.Swal) Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã lưu ca làm việc', showConfirmButton: false, timer: 2200, timerProgressBar: true });
      })
      .catch(function(e) { if (window.Swal) Swal.fire({ icon: 'error', title: 'Lỗi', text: e.message }); });
  };

  /* ── Modal Thêm ngày nghỉ ─────────────────────────────── */
  var oab = G('ws-open-dayoff'); if (oab) oab.onclick = function() { openDayOffModal(null); };

  function openDayOffModal(day) {
    var di = G('ws-dayoff-day'), ms = G('ws-dayoff-month'), ys = G('ws-dayoff-year'), ti = G('ws-dayoff-title');
    if (di) di.value = day || ''; if (ms) ms.value = mo; if (ys) ys.value = yr; if (ti) ti.value = '';
    showOv('dayoff');
  }

  var cdb = G('ws-close-dayoff');  if (cdb)  cdb.onclick  = function() { hideOv('dayoff'); };
  var cndb = G('ws-cancel-dayoff'); if (cndb) cndb.onclick = function() { hideOv('dayoff'); };

  var sdb = G('ws-save-dayoff');
  if (sdb) sdb.onclick = function() {
    var day   = Number(G('ws-dayoff-day')   ? G('ws-dayoff-day').value   : 0);
    var month = Number(G('ws-dayoff-month') ? G('ws-dayoff-month').value : 0);
    var year  = Number(G('ws-dayoff-year')  ? G('ws-dayoff-year').value  : 0);
    var title = G('ws-dayoff-title') ? G('ws-dayoff-title').value.trim() : '';
    if (!day || !month || !year) {
      if (window.Swal) Swal.fire({ icon: 'warning', title: 'Thiếu thông tin', text: 'Vui lòng nhập đủ ngày tháng năm.' });
      return;
    }
    apiFetch('/api/admin/work-schedule/dayoff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day: day, month: month, year: year, title: title }) })
      .then(function() {
        hideOv('dayoff'); loadAll();
        if (window.Swal) Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã thêm ngày nghỉ', showConfirmButton: false, timer: 2200, timerProgressBar: true });
      })
      .catch(function(e) { if (window.Swal) Swal.fire({ icon: 'error', title: 'Lỗi', text: e.message }); });
  };

  var ovd = G('ws-overlay-dayoff'); if (ovd) ovd.onclick = function(e) { if (e.target === ovd) hideOv('dayoff'); };

  /* ── Modal Sửa ngày nghỉ ──────────────────────────────── */
  function openEditModal(id) {
    var off = dayOffs.find(function(d) { return Number(d.id) === id; });
    if (!off) return; editId = id;
    var d = G('ws-edit-day'), m = G('ws-edit-month'), y = G('ws-edit-year'), t = G('ws-edit-title');
    if (d) d.value = off.day; if (m) m.value = off.month; if (y) y.value = off.year; if (t) t.value = off.title;
    showOv('edit');
  }

  var ceb  = G('ws-close-edit');  if (ceb)  ceb.onclick  = function() { editId = null; hideOv('edit'); };
  var cneb = G('ws-cancel-edit'); if (cneb) cneb.onclick = function() { editId = null; hideOv('edit'); };

  var seb = G('ws-save-edit');
  if (seb) seb.onclick = function() {
    if (!editId) return;
    var day   = Number(G('ws-edit-day')   ? G('ws-edit-day').value   : 0);
    var month = Number(G('ws-edit-month') ? G('ws-edit-month').value : 0);
    var year  = Number(G('ws-edit-year')  ? G('ws-edit-year').value  : 0);
    var title = G('ws-edit-title') ? G('ws-edit-title').value.trim() : '';
    apiFetch('/api/admin/work-schedule/dayoff/' + editId, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day: day, month: month, year: year, title: title }) })
      .then(function() {
        editId = null; hideOv('edit'); loadAll();
        if (window.Swal) Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã cập nhật', showConfirmButton: false, timer: 2200, timerProgressBar: true });
      })
      .catch(function(e) { if (window.Swal) Swal.fire({ icon: 'error', title: 'Lỗi', text: e.message }); });
  };

  var deb = G('ws-delete-edit');
  if (deb) deb.onclick = function() {
    if (!editId) return; var cid = editId;
    if (!window.Swal) { if (!confirm('Xóa ngày nghỉ?')) return; doDelete(cid); return; }
    Swal.fire({ icon: 'warning', title: 'Xóa ngày nghỉ?', text: 'Không thể hoàn tác.', showCancelButton: true, confirmButtonText: 'Xóa', cancelButtonText: 'Huỷ' })
      .then(function(r) { if (r.isConfirmed) doDelete(cid); });
  };

  function doDelete(id) {
    apiFetch('/api/admin/work-schedule/dayoff/' + id, { method: 'DELETE' })
      .then(function() {
        editId = null; hideOv('edit'); loadAll();
        if (window.Swal) Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã xóa', showConfirmButton: false, timer: 2200, timerProgressBar: true });
      })
      .catch(function(e) { if (window.Swal) Swal.fire({ icon: 'error', title: 'Lỗi', text: e.message }); });
  }

  var ove = G('ws-overlay-edit'); if (ove) ove.onclick = function(e) { if (e.target === ove) { editId = null; hideOv('edit'); } };

  loadAll();
})();
