(function () {
  'use strict';

  const APPS = [
    { id: 'photos', name: 'Photos', color: '#ffffff', svg: '<svg viewBox="0 0 24 24"><g opacity=".92"><ellipse cx="12" cy="6.2" rx="2.3" ry="3.8" fill="#ff3b30"/><ellipse cx="16.1" cy="7.9" rx="2.3" ry="3.8" transform="rotate(45 16.1 7.9)" fill="#ff9500"/><ellipse cx="17.8" cy="12" rx="3.8" ry="2.3" fill="#ffcc00"/><ellipse cx="16.1" cy="16.1" rx="2.3" ry="3.8" transform="rotate(-45 16.1 16.1)" fill="#30d158"/><ellipse cx="12" cy="17.8" rx="2.3" ry="3.8" fill="#32ade6"/><ellipse cx="7.9" cy="16.1" rx="2.3" ry="3.8" transform="rotate(45 7.9 16.1)" fill="#007aff"/><ellipse cx="6.2" cy="12" rx="3.8" ry="2.3" fill="#5856d6"/><ellipse cx="7.9" cy="7.9" rx="2.3" ry="3.8" transform="rotate(-45 7.9 7.9)" fill="#ff2d55"/></g></svg>' },
    { id: 'camera', name: 'Camera', color: 'linear-gradient(180deg,#e5e5ea,#8e8e93)', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.2 8.2h3l1.6-2.2h6.4l1.6 2.2h3a1.8 1.8 0 0 1 1.8 1.8v7.8a1.8 1.8 0 0 1-1.8 1.8H4.2a1.8 1.8 0 0 1-1.8-1.8V10a1.8 1.8 0 0 1 1.8-1.8z" fill="#2c2c2e"/><circle cx="12" cy="13.8" r="3.9" stroke="#d1d1d6" stroke-width="1.3" fill="#1c1c1e"/><circle cx="12" cy="13.8" r="1.7" fill="#3a3a3c"/><circle cx="17.6" cy="10.4" r="0.8" fill="#ffcc00"/></svg>' },
    { id: 'music', name: 'Music', color: '#ffffff', svg: '<svg viewBox="0 0 24 24"><path d="M9.5 17.5V6.6l9.8-2.2v10.6h-2V7.2l-5.8 1.3v9H9.5z" fill="#fa233b"/><circle cx="7.5" cy="17.5" r="2.6" fill="#ff3b5c"/><circle cx="17.3" cy="15" r="2.6" fill="#fa233b"/></svg>' },
    { id: 'maps', name: 'Maps', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3.5" width="18" height="17" rx="4" fill="#d8f3dc"/><path d="M3 15.5l6.5-4.5 5 3.5L21 9" stroke="#ffd60a" stroke-width="3.2" stroke-linecap="round"/><path d="M9 3.5v17" stroke="#0a84ff" stroke-width="2.6"/><circle cx="14.5" cy="11" r="3.4" fill="#007aff" stroke="#fff" stroke-width="1.5"/></svg>' },
    { id: 'notes', name: 'Notes', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="17" height="17" rx="3.2" fill="#fff" stroke="#d1d1d6" stroke-width="1"/><path d="M3.5 6.7a3.2 3.2 0 0 1 3.2-3.2h10.6a3.2 3.2 0 0 1 3.2 3.2V8.5h-17V6.7z" fill="#ffcc00"/><path d="M6.2 12h11.6M6.2 15.2h11.6M6.2 18.2h8.2" stroke="#c7c7cc" stroke-width="1.3" stroke-linecap="round"/></svg>' },
    { id: 'clock', name: 'Clock', color: '#1c1c1e', svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.6" fill="#ffffff"/><path d="M12 6.2V12l3.8 2.2" stroke="#1c1c1e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12l-1.8 4.4" stroke="#ff9500" stroke-width="1.1" stroke-linecap="round"/><circle cx="12" cy="12" r="1.1" fill="#1c1c1e"/></svg>' },
    { id: 'calc', name: 'Calculator', color: 'linear-gradient(180deg,#e5e5ea,#c7c7cc)', svg: '<svg viewBox="0 0 24 24"><rect x="5.2" y="3" width="13.6" height="18" rx="3" fill="#2c2c2e"/><rect x="7" y="4.8" width="10" height="3.2" rx="1" fill="#8e8e93"/><circle cx="8.4" cy="10.8" r="1.15" fill="#fff"/><circle cx="12" cy="10.8" r="1.15" fill="#fff"/><circle cx="15.6" cy="10.8" r="1.15" fill="#ff9f0a"/><circle cx="8.4" cy="14.1" r="1.15" fill="#fff"/><circle cx="12" cy="14.1" r="1.15" fill="#fff"/><circle cx="15.6" cy="14.1" r="1.15" fill="#ff9f0a"/><circle cx="8.4" cy="17.4" r="1.15" fill="#fff"/><circle cx="12" cy="17.4" r="1.15" fill="#fff"/><rect x="14.4" y="16.2" width="2.4" height="2.4" rx="1.1" fill="#ff9f0a"/></svg>' },
    { id: 'files', name: 'Files', color: '#ffffff', svg: '<svg viewBox="0 0 24 24"><path d="M3 6.8A2.3 2.3 0 0 1 5.3 4.5h3.7l2 2h7.7A2.3 2.3 0 0 1 21 8.8v8.4a2.3 2.3 0 0 1-2.3 2.3H5.3A2.3 2.3 0 0 1 3 17.2V6.8z" fill="#1890ff"/><path d="M3 9.2h18v8A2.3 2.3 0 0 1 18.7 19.5H5.3A2.3 2.3 0 0 1 3 17.2v-8z" fill="#007aff"/><path d="M3 9.2h18" stroke="rgba(255,255,255,0.45)" stroke-width="1"/></svg>' }
  ];

  const ALL_APPS = [
    ...APPS,
    { id: 'phone', name: 'Phone', color: 'linear-gradient(180deg,#5cf076,#24c44d)', svg: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.1.36 2.3.56 3.6.56a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.56 3.6a1 1 0 0 1-.25 1l-2.2 2.2z"/></svg>' },
    { id: 'safari', name: 'Safari', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#007aff"/><path d="M12 3.2v1.6M12 19.2v1.6M3.2 12h1.6M19.2 12h1.6M5.8 5.8l1.1 1.1M17.1 17.1l1.1 1.1M18.2 5.8l-1.1 1.1M6.9 17.1l-1.1 1.1" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><polygon points="16.4 7.6 13.5 13.5 10.5 10.5" fill="#ff3b30"/><polygon points="7.6 16.4 10.5 10.5 13.5 13.5" fill="#ffffff"/></svg>' },
    { id: 'messages', name: 'Messages', color: 'linear-gradient(180deg,#5cf076,#24c44d)', svg: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3.5C6.8 3.5 2.5 7 2.5 11.4c0 2.4 1.2 4.5 3.2 6l-1.3 3.4 3.8-1.5c1.2.4 2.5.6 3.8.6 5.2 0 9.5-3.6 9.5-8.5S17.2 3.5 12 3.5z"/></svg>' },
    { id: 'settings', name: 'Settings', color: 'linear-gradient(180deg,#d1d1d6,#8e8e93)', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M19.14 12.94a7.4 7.4 0 0 0 .05-.94 7.4 7.4 0 0 0-.05-.94l2.03-1.58a.48.48 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.1 7.1 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54a7.2 7.2 0 0 0-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58a7.4 7.4 0 0 0-.05.94 7.4 7.4 0 0 0 .05.94l-2.03 1.58a.48.48 0 0 0-.12.61l1.92 3.32a.49.49 0 0 0 .59.22l2.39-.96c.5.39 1.04.7 1.62.94l.36 2.54a.48.48 0 0 0 .48.41h3.84a.48.48 0 0 0 .48-.41l.36-2.54c.58-.24 1.12-.55 1.62-.94l2.39.96a.49.49 0 0 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61l-2.03-1.58z" fill="#3a3a3c"/><circle cx="12" cy="12" r="4.6" fill="#c7c7cc"/><circle cx="12" cy="12" r="2.2" fill="#2c2c2e"/></svg>' }
  ];

  const recents = ['Settings', 'Photos', 'Music'];
  const notifications = [
    { title: 'Messages', time: '2m ago', body: 'Alex: Are we still meeting at 4 PM?' },
    { title: 'Calendar', time: '14m ago', body: 'Design Review starts in 30 minutes.' },
    { title: 'Weather', time: '1h ago', body: 'Cupertino: 22° and mostly clear today.' }
  ];

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function openLayer(el) {
    if (!el) return;
    clearTimeout(el._hideT);
    el.classList.remove('hidden');
    void el.offsetWidth;
    el.classList.add('is-open');
  }

  function closeLayer(el) {
    if (!el || el.classList.contains('hidden')) return;
    el.classList.remove('is-open');
    clearTimeout(el._hideT);
    el._hideT = setTimeout(() => {
      if (!el.classList.contains('is-open')) el.classList.add('hidden');
    }, 390);
  }

  let notifTimer = 0;
  function showDynamicNotif(title, body, icon = '🔔') {
    const island = $('#dynamic-island');
    if (!island || faceAnimRunning || island.classList.contains('faceid-anim')) return;
    if ($('#di-notif-badge')) $('#di-notif-badge').textContent = icon;
    if ($('#di-notif-title')) $('#di-notif-title').textContent = title;
    if ($('#di-notif-body')) $('#di-notif-body').textContent = body;

    $$('.di-pane').forEach(p => p.classList.toggle('active', p.dataset.diPane === 'notif'));
    island.classList.add('expanded', 'notif-mode');
    clearTimeout(notifTimer);
    notifTimer = setTimeout(() => {
      island.classList.remove('expanded', 'notif-mode');
      setTimeout(() => {
        if (!island.classList.contains('notif-mode')) {
          $$('.di-mode-pill').forEach((p, idx) => p.classList.toggle('active', idx === 0));
          $$('.di-pane').forEach(p => p.classList.toggle('active', p.dataset.diPane === 'music'));
        }
      }, 360);
    }, 3000);
  }

  function showToast(msg, title = 'System', icon = '✨') {
    showDynamicNotif(title, msg, icon);
  }

  const LOOP_NOTIFS = [
    { title: 'Messages', body: 'Sarah: Coffee at 5 PM?', icon: '💬' },
    { title: 'Calendar', body: 'Design Review in 15 min', icon: '📅' },
    { title: 'Mail', body: 'New invoice from Apple Store', icon: '✉️' },
    { title: 'Fitness', body: 'You closed your Move ring!', icon: '🟢' },
    { title: 'Weather', body: 'Clear skies · 22° in Cupertino', icon: '🌤️' },
    { title: 'Reminders', body: 'Organize pantry due today', icon: '☑️' }
  ];
  let loopIdx = 0;
  setInterval(() => {
    const lk = $('#m-lockscreen');
    if (lk && !lk.classList.contains('unlocked')) return;
    if (faceAnimRunning) return;
    const island = $('#dynamic-island');
    if (island && (island.classList.contains('expanded') || island.classList.contains('faceid-anim'))) return;
    const item = LOOP_NOTIFS[loopIdx % LOOP_NOTIFS.length];
    loopIdx += 1;
    notifications.unshift({ title: item.title, time: 'now', body: item.body });
    if (notifications.length > 8) notifications.pop();
    showDynamicNotif(item.title, item.body, item.icon);
  }, 35000);

  function showGlassAlert({ title, body, confirmLabel = 'Delete', onConfirm }) {
    const frame = $('#phone-frame');
    if (!frame) return;
    const bd = document.createElement('div');
    bd.className = 'm-alert-backdrop';
    bd.innerHTML = `
      <div class="m-alert-dialog" role="alertdialog" aria-modal="true">
        <div class="m-alert-title">${title}</div>
        <div class="m-alert-body">${body}</div>
        <div class="m-alert-actions">
          <button type="button" class="m-btn" data-act="cancel">Cancel</button>
          <button type="button" class="m-btn m-btn-danger" data-act="confirm">${confirmLabel}</button>
        </div>
      </div>`;
    bd.querySelector('[data-act="cancel"]').addEventListener('click', () => bd.remove());
    bd.querySelector('[data-act="confirm"]').addEventListener('click', () => {
      bd.remove();
      if (onConfirm) onConfirm();
    });
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.remove(); });
    frame.appendChild(bd);
  }

  /* ---------- Clock & Calendar Widget ---------- */
  function updateClock() {
    const now = new Date();
    const t = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if ($('#m-status-time')) $('#m-status-time').textContent = t;
    if ($('#m-lock-time')) $('#m-lock-time').textContent = t;
    if ($('#m-lock-date')) {
      const ds = now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
      $('#m-lock-date').textContent = ds;
      if ($('#m-notifs-date')) $('#m-notifs-date').textContent = ds;
    }
    if ($('#mc-day')) $('#mc-day').textContent = now.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase();
    if ($('#mc-num')) $('#mc-num').textContent = String(now.getDate());
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* ---------- Lock Screen (Face ID Scan + 1:1 finger-following swipe to unlock) ---------- */
  const lock = $('#m-lockscreen');
  const fidPill = $('#m-faceid-pill');
  const fidTxt = $('#m-faceid-txt');
  let faceVerified = false;
  let faceAnimRunning = false;
  let faceLottieInst = null;

  function finishFaceId(andUnlock) {
    const diEl = $('#dynamic-island');
    const diLot = $('#di-lottie');
    faceVerified = true;
    faceAnimRunning = false;
    if (diEl) diEl.classList.remove('faceid-anim');
    if (diLot) { diLot.classList.add('hidden'); diLot.innerHTML = ''; }
    if (faceLottieInst) { try { faceLottieInst.destroy(); } catch (e) {} faceLottieInst = null; }
    if (fidPill) {
      fidPill.classList.remove('scanning');
      fidPill.classList.add('verified');
    }
    if (fidTxt) fidTxt.textContent = 'Unlocked · Swipe up';
    if (andUnlock) setTimeout(unlock, 180);
  }

  function runFaceId(andUnlock) {
    if (faceVerified) { if (andUnlock) unlock(); return; }
    if (faceAnimRunning) return;
    faceAnimRunning = true;
    if (fidPill) fidPill.classList.add('scanning');
    if (fidTxt) fidTxt.textContent = 'Scanning…';

    const diEl = $('#dynamic-island');
    const diLot = $('#di-lottie');
    if (diEl && diLot && window.lottie) {
      diEl.classList.remove('expanded', 'notif-mode');
      diEl.classList.add('faceid-anim');
      diLot.classList.remove('hidden');
      diLot.innerHTML = '';
      const lottieCfg = {
        container: diLot,
        renderer: 'svg',
        loop: false,
        autoplay: true
      };
      if (window.FACE_UNLOCK_JSON) {
        lottieCfg.animationData = JSON.parse(JSON.stringify(window.FACE_UNLOCK_JSON));
      } else {
        lottieCfg.path = './face-unlock.json';
      }
      faceLottieInst = window.lottie.loadAnimation(lottieCfg);
      faceLottieInst.setSpeed(1.55);
      const fallback = setTimeout(() => finishFaceId(andUnlock), 2100);
      faceLottieInst.addEventListener('complete', () => {
        clearTimeout(fallback);
        setTimeout(() => finishFaceId(andUnlock), 220);
      });
    } else {
      setTimeout(() => finishFaceId(andUnlock), 520);
    }
  }
  if (fidPill) fidPill.addEventListener('click', () => runFaceId(false));

  function unlock() {
    if (!lock) return;
    lock.classList.remove('dragging');
    lock.style.transform = '';
    lock.style.opacity = '';
    lock.classList.add('unlocked');
    if (window.innerWidth <= 768 && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
    }
  }
  if ($('#btn-unlock')) $('#btn-unlock').addEventListener('click', () => runFaceId(true));
  if ($('#lock-flashlight')) $('#lock-flashlight').addEventListener('click', () => showToast('Flashlight On', 'Lock Screen', '🔦'));
  if ($('#lock-camera')) $('#lock-camera').addEventListener('click', () => { unlock(); openApp('camera'); });
  if (lock) {
    let sy = 0, dy = 0, swiping = false;
    lock.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      if (!faceVerified) runFaceId(false);
      sy = e.clientY; dy = 0; swiping = true;
      lock.classList.add('dragging');
    }, { passive: true });
    lock.addEventListener('pointermove', (e) => {
      if (!swiping) return;
      dy = Math.min(0, e.clientY - sy);
      lock.style.transform = `translate3d(0, ${dy}px, 0)`;
      lock.style.opacity = String(Math.max(0.25, 1 + dy / 340));
    }, { passive: true });
    const endLock = () => {
      if (!swiping) return;
      swiping = false;
      lock.classList.remove('dragging');
      if (dy < -85) unlock();
      else { lock.style.transform = ''; lock.style.opacity = ''; }
    };
    lock.addEventListener('pointerup', endLock, { passive: true });
    lock.addEventListener('pointercancel', endLock, { passive: true });
  }

  /* ---------- Workable Dynamic Island (Music + Live Timer) ---------- */
  const di = $('#dynamic-island');
  const TRACKS = [
    { title: 'Midnight Glass', artist: 'Tahoe Sessions', dur: 222 },
    { title: 'Liquid Horizon', artist: 'Cupertino Rain', dur: 198 },
    { title: 'Clear Reflections', artist: 'VOS Ambient', dur: 245 }
  ];
  let trackIdx = 0;
  let playing = true;
  let progress = 38;
  let timerSecs = 300;
  let timerRunning = false;

  function fmtSec(s) {
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + String(r).padStart(2, '0');
  }
  function renderTrack() {
    const tr = TRACKS[trackIdx];
    if ($('#di-track')) $('#di-track').textContent = tr.title;
    if ($('#di-artist')) $('#di-artist').textContent = tr.artist;
    if ($('#di-cur-time')) $('#di-cur-time').textContent = fmtSec((progress / 100) * tr.dur);
    if ($('#di-scrub')) $('#di-scrub').value = Math.round(progress);
  }
  renderTrack();

  if (di) {
    let diSx = 0, diSy = 0, diSwiped = false;
    di.addEventListener('pointerdown', (e) => {
      diSx = e.clientX; diSy = e.clientY; diSwiped = false;
    }, { passive: true });
    di.addEventListener('pointermove', (e) => {
      if (!di.classList.contains('notif-mode')) return;
      const dx = e.clientX - diSx, dy = e.clientY - diSy;
      if (Math.abs(dx) > 55 || dy < -30) {
        diSwiped = true;
        di.classList.remove('expanded', 'notif-mode');
        clearTimeout(notifTimer);
      }
    }, { passive: true });
    di.addEventListener('click', (e) => {
      if (diSwiped || e.target.closest('button, input')) return;
      di.classList.toggle('expanded');
    });
    document.addEventListener('pointerdown', (e) => {
      if (di.classList.contains('expanded') && !di.contains(e.target)) {
        di.classList.remove('expanded', 'notif-mode');
      }
    }, { passive: true });
  }
  $$('.di-mode-pill').forEach(pill => pill.addEventListener('click', (e) => {
    e.stopPropagation();
    const mode = pill.dataset.di;
    $$('.di-mode-pill').forEach(p => p.classList.toggle('active', p === pill));
    $$('.di-pane').forEach(pn => pn.classList.toggle('active', pn.dataset.diPane === mode));
  }));

  const PLAY_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  const PAUSE_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M7 5h3v14H7zm7 0h3v14h-3z"/></svg>';

  if ($('#di-play-btn')) {
    $('#di-play-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      playing = !playing;
      $('#di-play-btn').innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
      if (di) di.classList.toggle('paused', !playing);
    });
  }
  if ($('#di-prev-btn')) {
    $('#di-prev-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length;
      progress = 0; renderTrack();
    });
  }
  if ($('#di-next-btn')) {
    $('#di-next-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      trackIdx = (trackIdx + 1) % TRACKS.length;
      progress = 0; renderTrack();
    });
  }
  if ($('#di-scrub')) {
    $('#di-scrub').addEventListener('input', (e) => {
      progress = parseFloat(e.target.value);
      renderTrack();
    });
  }

  function renderTimer() {
    const str = String(Math.floor(timerSecs / 60)).padStart(2, '0') + ':' + String(timerSecs % 60).padStart(2, '0');
    if ($('#di-timer-big')) $('#di-timer-big').textContent = str;
    if ($('#di-compact-timer')) {
      $('#di-compact-timer').textContent = str;
      $('#di-compact-timer').classList.toggle('hidden', !timerRunning);
    }
  }
  if ($('#di-timer-toggle')) {
    $('#di-timer-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      timerRunning = !timerRunning;
      $('#di-timer-toggle').innerHTML = timerRunning ? PAUSE_SVG : PLAY_SVG;
      renderTimer();
    });
  }
  if ($('#di-timer-reset')) {
    $('#di-timer-reset').addEventListener('click', (e) => {
      e.stopPropagation();
      timerRunning = false; timerSecs = 300;
      if ($('#di-timer-toggle')) $('#di-timer-toggle').innerHTML = PLAY_SVG;
      renderTimer();
    });
  }

  setInterval(() => {
    if (playing) {
      progress = progress >= 100 ? 0 : progress + 1.2;
      renderTrack();
    }
    if (timerRunning && timerSecs > 0) {
      timerSecs -= 1;
      if (timerSecs === 0) { timerRunning = false; showToast('Timer finished!'); }
      renderTimer();
    }
  }, 1000);

  /* ---------- Interactive Reminders Widget & Customize Home ---------- */
  const reminders = [
    { text: 'Sweep garage', done: false },
    { text: 'Organize pantry', done: false },
    { text: 'Plan dinner party', done: false }
  ];
  function renderReminders() {
    const list = $('#mr-list');
    if (!list) return;
    list.innerHTML = '';
    reminders.forEach(r => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mr-item' + (r.done ? ' done' : '');
      btn.innerHTML = `<i></i><span>${r.text}</span>`;
      btn.addEventListener('click', () => { r.done = !r.done; renderReminders(); });
      list.appendChild(btn);
    });
    if ($('#mr-count')) $('#mr-count').textContent = String(reminders.filter(r => !r.done).length);
  }
  renderReminders();

  if ($('#btn-open-customize')) {
    $('#btn-open-customize').addEventListener('click', () => $('#m-customize').classList.toggle('hidden'));
  }
  if ($('#m-cust-done')) {
    $('#m-cust-done').addEventListener('click', () => $('#m-customize').classList.add('hidden'));
  }
  $$('#m-cust-modes .m-cust-opt').forEach(opt => opt.addEventListener('click', () => {
    $$('#m-cust-modes .m-cust-opt').forEach(o => o.classList.toggle('active', o === opt));
    if ($('#m-home')) $('#m-home').setAttribute('data-icon-style', opt.dataset.style);
  }));
  if ($('#m-cust-theme-seg')) {
    attachSegmented($('#m-cust-theme-seg'), [
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
      { value: 'auto', label: 'Auto' }
    ], 'dark', (v) => {
      const target = v === 'auto' ? 'dark' : v;
      document.documentElement.setAttribute('data-theme', target);
      if ($('#cc-dark')) $('#cc-dark').checked = target === 'dark';
    });
  }

  /* ---------- Reusable glisse SegmentedControl & TabBar builders ---------- */
  function attachSegmented(container, items, initialVal, onChange) {
    const seg = document.createElement('div');
    seg.className = 'm-seg';
    seg.setAttribute('role', 'tablist');
    const ind = document.createElement('span');
    ind.className = 'm-seg-indicator';
    seg.appendChild(ind);

    const btns = [];
    function sync(immediate) {
      const act = seg.querySelector('.m-seg-btn.active');
      if (!act || !act.offsetWidth) return;
      if (immediate) ind.style.transition = 'none';
      ind.style.width = act.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + act.offsetLeft + 'px)';
      if (immediate) { void ind.offsetWidth; ind.style.transition = ''; }
    }

    items.forEach(it => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'm-seg-btn' + (it.value === initialVal ? ' active' : '');
      b.textContent = it.label;
      b.addEventListener('click', () => {
        btns.forEach(x => x.classList.toggle('active', x === b));
        sync(false);
        if (onChange) onChange(it.value);
      });
      btns.push(b);
      seg.appendChild(b);
    });

    container.appendChild(seg);
    requestAnimationFrame(() => sync(true));
    return seg;
  }

  function attachTabBar(slot, items, initialVal, onChange) {
    slot.innerHTML = '';
    slot.classList.remove('hidden');
    const nav = document.createElement('nav');
    nav.className = 'm-tabbar';
    nav.setAttribute('role', 'tablist');
    const lens = document.createElement('span');
    lens.className = 'm-tabbar-lens';
    nav.appendChild(lens);

    let active = initialVal;
    const btns = [];
    function sync(immediate) {
      const act = btns.find(b => b.dataset.val === active);
      if (!act || !act.offsetWidth) return;
      if (immediate) lens.style.transition = 'none';
      lens.style.width = act.offsetWidth + 'px';
      lens.style.transform = 'translateX(' + act.offsetLeft + 'px)';
      if (immediate) { void lens.offsetWidth; lens.style.transition = ''; }
    }
    function select(v) {
      if (v === active) return;
      active = v;
      btns.forEach(b => b.classList.toggle('active', b.dataset.val === v));
      sync(false);
      if (onChange) onChange(v);
    }

    items.forEach(it => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'm-tabbar-item' + (it.value === active ? ' active' : '');
      b.dataset.val = it.value;
      b.innerHTML = `${it.svg}<span>${it.label}</span>`;
      b.addEventListener('click', () => select(it.value));
      btns.push(b);
      nav.appendChild(b);
    });

    let scrubbing = false;
    nav.addEventListener('pointerdown', () => { scrubbing = true; nav.classList.add('held'); }, { passive: true });
    nav.addEventListener('pointermove', (e) => {
      if (!scrubbing) return;
      let best = null, bestD = Infinity;
      btns.forEach(b => {
        const r = b.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        if (d < bestD) { bestD = d; best = b; }
      });
      if (best) select(best.dataset.val);
    }, { passive: true });
    const end = () => { scrubbing = false; nav.classList.remove('held'); };
    window.addEventListener('pointerup', end, { passive: true });
    window.addEventListener('pointercancel', end, { passive: true });

    slot.appendChild(nav);
    requestAnimationFrame(() => sync(true));
  }

  /* ---------- Sliders & Draggable Switches ---------- */
  function syncSlider(inp) {
    const min = parseFloat(inp.min || '0'), max = parseFloat(inp.max || '100'), val = parseFloat(inp.value || '0');
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    inp.style.setProperty('--range', pct.toFixed(1) + '%');
  }
  $$('.m-slider').forEach(syncSlider);
  document.addEventListener('input', (e) => { if (e.target.matches('.m-slider, .m-mus-slider')) syncSlider(e.target); });

  let slidingEl = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.matches && e.target.matches('.m-slider, .m-mus-slider')) {
      slidingEl = e.target; slidingEl.classList.add('sliding');
    }
  }, { passive: true });
  document.addEventListener('touchstart', (e) => {
    if (e.target && e.target.matches && e.target.matches('.m-slider, .m-mus-slider')) {
      slidingEl = e.target; slidingEl.classList.add('sliding');
    }
  }, { passive: true });
  const endSlider = () => {
    if (slidingEl) { slidingEl.classList.remove('sliding'); slidingEl = null; }
  };
  window.addEventListener('pointerup', endSlider, { passive: true });
  window.addEventListener('pointercancel', endSlider, { passive: true });
  window.addEventListener('touchend', endSlider, { passive: true });
  window.addEventListener('touchcancel', endSlider, { passive: true });

  let activeSw = null, swInput = null, swStartX = 0, swChecked = false, swDragged = false;
  document.addEventListener('pointerdown', (e) => {
    const sw = e.target.closest ? e.target.closest('.m-switch') : null;
    if (!sw) return;
    const inp = sw.querySelector('input');
    if (!inp) return;
    activeSw = sw; swInput = inp; swStartX = e.clientX; swChecked = inp.checked; swDragged = false;
    try { sw.setPointerCapture(e.pointerId); } catch (_) {}
    sw.classList.add('held');
  }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    if (!activeSw) return;
    const dx = e.clientX - swStartX;
    if (Math.abs(dx) > 4) swDragged = true;
    if (!swDragged) return;
    const clamped = Math.max(-2, Math.min(20, (swChecked ? 18 : 0) + dx));
    activeSw.style.setProperty('--thumb-x', clamped + 'px');
    activeSw.classList.add('dragging');
  }, { passive: true });
  const endSw = (e) => {
    if (!activeSw || !swInput) return;
    const sw = activeSw, inp = swInput, dx = (e.clientX || 0) - swStartX;
    sw.classList.remove('held', 'dragging');
    sw.style.removeProperty('--thumb-x');
    if (swDragged) {
      const next = swChecked ? dx > -8 : dx > 8;
      if (inp.checked !== next) { inp.checked = next; inp.dispatchEvent(new Event('change', { bubbles: true })); }
      sw.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
    }
    activeSw = null; swInput = null;
  };
  window.addEventListener('pointerup', endSw, { passive: true });
  window.addEventListener('pointercancel', endSw, { passive: true });

  /* ---------- Real iPhone Apps ---------- */
  function openApp(id) {
    const app = ALL_APPS.find(a => a.id === id) || { id, name: id, icon: '📱' };
    if (!recents.includes(app.name)) recents.unshift(app.name);
    closeLayer($('#m-drawer'));
    closeLayer($('#m-recents'));
    $('#m-app-title').textContent = app.name;
    const body = $('#m-app-body');
    const tabSlot = $('#m-app-tabbar-slot');
    const sheet = $('#m-app-sheet');
    if (sheet) {
      sheet.classList.toggle('app-oled', id === 'calc' || id === 'clock' || id === 'camera');
      sheet.classList.toggle('app-notes-paper', id === 'notes');
      sheet.classList.toggle('app-settings', id === 'settings' || id === 'files');
      sheet.classList.toggle('app-music-np', id === 'music');
      if (id !== 'music') sheet.style.background = '';
    }
    body.innerHTML = '';
    tabSlot.innerHTML = '';
    tabSlot.classList.add('hidden');

    if (id === 'settings') {
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const curStyle = $('#m-home') ? $('#m-home').getAttribute('data-icon-style') : 'default';
      $('#m-app-title').textContent = '';

      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div class="m-set-title">Settings</div>
        <div class="m-set-search">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#8e8e93" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>
          <input type="text" id="set-search-inp" placeholder="Search">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#8e8e93" stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
        </div>
        <div class="m-set-group">
          <div class="m-set-row" data-key="daniel apple account icloud">
            <div class="m-set-avatar">D</div>
            <div class="m-set-label"><div style="font-size:18px;font-weight:600;">Daniel</div><div class="m-set-sub">Apple Account, iCloud+, and more</div></div>
            <span class="m-set-chev">›</span>
          </div>
          <div class="m-set-row" data-key="family">
            <div class="m-set-ico" style="background:linear-gradient(180deg,#ff9f0a,#ff375f);">👪</div>
            <div class="m-set-label">Family</div>
            <span class="m-set-chev">›</span>
          </div>
        </div>
        <div class="m-set-group">
          <div class="m-set-row" data-key="airplane mode">
            <div class="m-set-ico" style="background:#ff9500;">✈</div>
            <div class="m-set-label">Airplane Mode</div>
            <label class="m-switch"><input type="checkbox" id="set-air" ${connState.air ? 'checked' : ''}><span class="m-switch-track"></span></label>
          </div>
          <div class="m-set-row" data-key="wifi wi-fi">
            <div class="m-set-ico" style="background:#007aff;">📶</div>
            <div class="m-set-label">Wi-Fi</div>
            <span class="m-set-val" id="set-wifi-val">${connState.wifi ? 'The Hub' : 'Off'}</span>
            <label class="m-switch"><input type="checkbox" id="set-wifi" ${connState.wifi ? 'checked' : ''}><span class="m-switch-track"></span></label>
          </div>
          <div class="m-set-row" data-key="bluetooth">
            <div class="m-set-ico" style="background:#007aff;">ᛒ</div>
            <div class="m-set-label">Bluetooth</div>
            <span class="m-set-val" id="set-bt-val">${connState.bt ? 'On' : 'Off'}</span>
            <label class="m-switch"><input type="checkbox" id="set-bt" ${connState.bt ? 'checked' : ''}><span class="m-switch-track"></span></label>
          </div>
          <div class="m-set-row" data-key="cellular mobile data">
            <div class="m-set-ico" style="background:#34c759;">📡</div>
            <div class="m-set-label">Cellular</div>
            <span class="m-set-val">${connState.cell ? '5G' : 'Off'}</span>
            <label class="m-switch"><input type="checkbox" id="set-cell" ${connState.cell ? 'checked' : ''}><span class="m-switch-track"></span></label>
          </div>
          <div class="m-set-row" data-key="personal hotspot">
            <div class="m-set-ico" style="background:#34c759;">🔗</div>
            <div class="m-set-label">Personal Hotspot</div>
            <label class="m-switch"><input type="checkbox" id="set-hot" ${connState.hot ? 'checked' : ''}><span class="m-switch-track"></span></label>
          </div>
          <div class="m-set-row" data-key="battery">
            <div class="m-set-ico" style="background:#34c759;">🔋</div>
            <div class="m-set-label">Battery</div>
            <span class="m-set-val">87%</span><span class="m-set-chev">›</span>
          </div>
        </div>
        <div class="m-set-group">
          <div class="m-set-row" data-key="general"><div class="m-set-ico" style="background:#8e8e93;">⚙</div><div class="m-set-label">General</div><span class="m-set-chev">›</span></div>
          <div class="m-set-row" data-key="accessibility"><div class="m-set-ico" style="background:#007aff;">♿</div><div class="m-set-label">Accessibility</div><span class="m-set-chev">›</span></div>
          <div class="m-set-row" data-key="action button"><div class="m-set-ico" style="background:#007aff;">🔘</div><div class="m-set-label">Action Button</div><span class="m-set-chev">›</span></div>
          <div class="m-set-row" data-key="apple intelligence siri"><div class="m-set-ico" style="background:linear-gradient(135deg,#ff2d55,#af52de,#0a84ff,#5ac8fa);">✦</div><div class="m-set-label">Apple Intelligence &amp; Siri</div><span class="m-set-chev">›</span></div>
          <div class="m-set-row" data-key="camera"><div class="m-set-ico" style="background:#8e8e93;">📷</div><div class="m-set-label">Camera</div><span class="m-set-chev">›</span></div>
          <div class="m-set-row" data-key="control center"><div class="m-set-ico" style="background:#8e8e93;">🎛</div><div class="m-set-label">Control Center</div><span class="m-set-chev">›</span></div>
          <button type="button" class="m-set-row" id="set-disp-btn" data-key="display brightness dark theme icons">
            <div class="m-set-ico" style="background:#007aff;">☀</div>
            <div class="m-set-label">Display &amp; Brightness</div>
            <span class="m-set-val">${isDark ? 'Dark' : 'Light'}</span><span class="m-set-chev">›</span>
          </button>
          <div class="m-set-inline-panel" id="set-disp-panel">
            <div class="mp-row"><span>Dark Appearance</span><label class="m-switch"><input type="checkbox" id="set-dark" ${isDark ? 'checked' : ''}><span class="m-switch-track"></span></label></div>
            <div class="mp-row"><span>Brightness</span><span id="set-br-val">85%</span></div>
            <input type="range" class="m-slider" id="set-bright" min="30" max="100" value="85">
            <div class="mp-label" style="margin-top:2px;">Icon Style</div>
            <div id="set-icon-seg"></div>
            <div class="mp-label" style="margin-top:2px;">Accent Color</div>
            <div class="m-accent-dots">
              <button type="button" class="m-dot active" data-accent="#0a84ff" style="--dot:#0a84ff"></button>
              <button type="button" class="m-dot" data-accent="#30d158" style="--dot:#30d158"></button>
              <button type="button" class="m-dot" data-accent="#bf5af2" style="--dot:#bf5af2"></button>
              <button type="button" class="m-dot" data-accent="#ff9f0a" style="--dot:#ff9f0a"></button>
              <button type="button" class="m-dot" data-accent="#ff375f" style="--dot:#ff375f"></button>
            </div>
          </div>
        </div>
      `;
      body.appendChild(wrap);

      wrap.querySelector('#set-air').addEventListener('change', (e) => setConnectivity('air', e.target.checked));
      wrap.querySelector('#set-wifi').addEventListener('change', (e) => {
        setConnectivity('wifi', e.target.checked);
        wrap.querySelector('#set-wifi-val').textContent = connState.wifi ? 'The Hub' : 'Off';
      });
      wrap.querySelector('#set-bt').addEventListener('change', (e) => {
        setConnectivity('bt', e.target.checked);
        wrap.querySelector('#set-bt-val').textContent = connState.bt ? 'On' : 'Off';
      });
      wrap.querySelector('#set-cell').addEventListener('change', (e) => setConnectivity('cell', e.target.checked));
      wrap.querySelector('#set-hot').addEventListener('change', (e) => setConnectivity('hot', e.target.checked));

      wrap.querySelector('#set-search-inp').addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        wrap.querySelectorAll('.m-set-row[data-key]').forEach(r => {
          r.style.display = !q || r.dataset.key.includes(q) ? '' : 'none';
        });
      });

      const dispPanel = wrap.querySelector('#set-disp-panel');
      wrap.querySelector('#set-disp-btn').addEventListener('click', () => dispPanel.classList.toggle('hidden'));
      wrap.querySelector('#set-dark').addEventListener('change', (e) => {
        document.documentElement.setAttribute('data-theme', e.target.checked ? 'dark' : 'light');
        if ($('#cc-dark')) $('#cc-dark').checked = e.target.checked;
        const dv = wrap.querySelector('#set-disp-btn .m-set-val');
        if (dv) dv.textContent = e.target.checked ? 'Dark' : 'Light';
      });
      attachSegmented(wrap.querySelector('#set-icon-seg'), [
        { value: 'default', label: 'Default' },
        { value: 'dark', label: 'Dark' },
        { value: 'clear', label: 'Clear' },
        { value: 'tinted', label: 'Tinted' }
      ], curStyle, (v) => { if ($('#m-home')) $('#m-home').setAttribute('data-icon-style', v); });
      const sb = wrap.querySelector('#set-bright');
      syncSlider(sb);
      sb.addEventListener('input', (e) => {
        wrap.querySelector('#set-br-val').textContent = e.target.value + '%';
        document.documentElement.style.setProperty('--brightness', (e.target.value / 100).toFixed(2));
      });
      wrap.querySelectorAll('.m-dot').forEach(d => d.addEventListener('click', () => {
        wrap.querySelectorAll('.m-dot').forEach(x => x.classList.toggle('active', x === d));
        document.documentElement.style.setProperty('--accent', d.dataset.accent);
      }));
    } else if (id === 'photos') {
      const toolbar = document.createElement('div');
      toolbar.className = 'm-toolbar';
      toolbar.innerHTML = `
        <div class="m-pill-group">
          <button type="button" class="m-icon-pill" id="ph-back" aria-label="Back">‹</button>
          <button type="button" class="m-icon-pill" aria-label="Forward">›</button>
        </div>
        <div class="m-toolbar-title">
          <strong>Library</strong>
          <span id="ph-count">9 photos</span>
        </div>
        <div class="m-pill-group" id="ph-view-pills">
          <button type="button" class="m-icon-pill active" data-view="grid" aria-label="Grid">⊞</button>
          <button type="button" class="m-icon-pill" data-view="list" aria-label="List">☰</button>
        </div>
        <div class="m-pill-group">
          <button type="button" class="m-icon-pill" id="ph-share" aria-label="Share">↥</button>
          <button type="button" class="m-icon-pill" id="ph-add" aria-label="Add">＋</button>
        </div>
        <div class="m-search-pill">
          <span style="opacity:.6">🔍</span>
          <input type="search" id="ph-search" placeholder="Search photos" aria-label="Search Photos">
        </div>
      `;
      body.appendChild(toolbar);

      window._vosPhotos = window._vosPhotos || [
        { id: 1, title: 'Tahoe Dusk', img: './dark.jpg', fav: true },
        { id: 2, title: 'Sierra Ridge', img: './mac_wallpaper.png', fav: false },
        { id: 3, title: 'Pacific Sunset', svg: '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><defs><linearGradient id="p1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff6b6b"/><stop offset="55%" stop-color="#feca57"/><stop offset="100%" stop-color="#2c3e50"/></linearGradient></defs><rect width="200" height="200" fill="url(#p1)"/><circle cx="100" cy="95" r="28" fill="#fff6d6" opacity=".9"/><path d="M0 135 Q50 115 100 135 T200 135 L200 200 L0 200 Z" fill="#1a2538"/></svg>', fav: false },
        { id: 4, title: 'Northern Aurora', svg: '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><rect width="200" height="200" fill="#091224"/><path d="M0 90 Q60 30 120 80 T200 50 L200 130 Q140 160 80 110 T0 140 Z" fill="#00d2a0" opacity=".45"/><path d="M0 155 L70 115 L130 145 L200 105 L200 200 L0 200 Z" fill="#050914"/></svg>', fav: true },
        { id: 5, title: 'Desert Dunes', svg: '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><rect width="200" height="200" fill="#f3a683"/><path d="M0 115 Q85 80 200 125 L200 200 L0 200 Z" fill="#e15f41"/><path d="M0 155 Q110 130 200 165 L200 200 L0 200 Z" fill="#c44569"/></svg>', fav: false },
        { id: 6, title: 'Ocean Mist', svg: '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><rect width="200" height="200" fill="#74b9ff"/><path d="M0 110 Q50 95 100 110 T200 110 L200 200 L0 200 Z" fill="#0984e3"/><path d="M0 145 Q60 132 120 145 T200 140 L200 200 L0 200 Z" fill="#0652dd"/></svg>', fav: false },
        { id: 7, title: 'Alpine Peak', svg: '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><rect width="200" height="200" fill="#2d3436"/><polygon points="20,200 100,45 180,200" fill="#636e72"/><polygon points="100,45 130,102 100,90 78,102" fill="#dfe6e9"/></svg>', fav: false },
        { id: 8, title: 'Neon Skyline', svg: '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><rect width="200" height="200" fill="#130f40"/><rect x="20" y="90" width="28" height="110" fill="#30336b"/><rect x="58" y="60" width="34" height="140" fill="#535c68"/><rect x="102" y="80" width="32" height="120" fill="#be2edd" opacity=".5"/><rect x="142" y="50" width="38" height="150" fill="#22a6b3" opacity=".6"/></svg>', fav: false },
        { id: 9, title: 'Forest Dawn', svg: '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><rect width="200" height="200" fill="#1e3799"/><path d="M0 140 Q100 100 200 140 L200 200 L0 200 Z" fill="#0a3d62"/><polygon points="30,170 50,95 70,170" fill="#0c2461"/><polygon points="120,175 148,80 176,175" fill="#0c2461"/></svg>', fav: false }
      ];

      const segWrap = document.createElement('div');
      const grid = document.createElement('div');
      grid.className = 'm-photo-grid';
      grid.style.flex = '1';
      let listMode = false, curFilter = 'all', curQuery = '';

      function openPhotoViewer(p) {
        const frame = $('#phone-frame');
        const pv = document.createElement('div');
        pv.className = 'm-photo-viewer';
        pv.innerHTML = `
          <div class="mp-row">
            <button type="button" class="m-btn" id="pv-close">‹ Library</button>
            <strong>${p.title}</strong>
            <button type="button" class="m-btn" id="pv-fav">${p.fav ? '♥' : '♡'}</button>
          </div>
          <div class="m-photo-stage"><div id="pv-art"></div></div>
          <div class="mp-row" style="justify-content:center;gap:14px;">
            <button type="button" class="m-btn" id="pv-zoom">Zoom 2×</button>
            <button type="button" class="m-btn m-btn-danger" id="pv-del">Delete</button>
          </div>
        `;
        const art = pv.querySelector('#pv-art');
        if (p.img) art.style.backgroundImage = `url('${p.img}')`;
        else art.innerHTML = p.svg;
        let zoomed = false;
        pv.querySelector('#pv-close').addEventListener('click', () => pv.remove());
        pv.querySelector('#pv-fav').addEventListener('click', (e) => { p.fav = !p.fav; e.target.textContent = p.fav ? '♥' : '♡'; });
        pv.querySelector('#pv-zoom').addEventListener('click', (e) => {
          zoomed = !zoomed;
          art.style.transform = zoomed ? 'scale(1.5)' : 'scale(1)';
          e.target.textContent = zoomed ? 'Reset 1×' : 'Zoom 2×';
        });
        pv.querySelector('#pv-del').addEventListener('click', () => {
          window._vosPhotos = window._vosPhotos.filter(x => x.id !== p.id);
          pv.remove();
          fillPhotos();
        });
        frame.appendChild(pv);
      }

      function fillPhotos() {
        let items = window._vosPhotos.filter(p => !curQuery || p.title.toLowerCase().includes(curQuery));
        if (curFilter === 'years') items = items.slice(0, 3);
        else if (curFilter === 'months') items = items.slice(0, 6);
        toolbar.querySelector('#ph-count').textContent = items.length + ' photos';
        grid.innerHTML = '';
        grid.style.gridTemplateColumns = listMode ? '1fr' : 'repeat(3, 1fr)';
        items.forEach((p) => {
          const tile = document.createElement('div');
          tile.className = 'm-photo-tile';
          if (p.img) tile.style.backgroundImage = `url('${p.img}')`;
          else tile.innerHTML = p.svg;
          if (listMode) tile.style.aspectRatio = '16 / 7';
          tile.addEventListener('click', () => openPhotoViewer(p));
          grid.appendChild(tile);
        });
      }
      fillPhotos();
      body.appendChild(grid);
      body.appendChild(segWrap);

      toolbar.querySelector('#ph-search').addEventListener('input', (e) => { curQuery = e.target.value.trim().toLowerCase(); fillPhotos(); });
      toolbar.querySelector('#ph-back').addEventListener('click', () => closeLayer($('#m-app-sheet')));
      toolbar.querySelector('#ph-share').addEventListener('click', () => showToast('Shared album link', 'Photos', '🖼️'));
      toolbar.querySelector('#ph-add').addEventListener('click', () => {
        window._vosPhotos.unshift({ id: Date.now(), title: 'New Capture', img: './dark.jpg', fav: false });
        fillPhotos();
      });
      toolbar.querySelectorAll('#ph-view-pills .m-icon-pill').forEach(b => b.addEventListener('click', () => {
        toolbar.querySelectorAll('#ph-view-pills .m-icon-pill').forEach(x => x.classList.toggle('active', x === b));
        listMode = b.dataset.view === 'list';
        fillPhotos();
      }));

      attachSegmented(segWrap, [
        { value: 'years', label: 'Years' },
        { value: 'months', label: 'Months' },
        { value: 'days', label: 'Days' },
        { value: 'all', label: 'All' }
      ], 'all', (v) => { curFilter = v; fillPhotos(); });
    } else if (id === 'notes') {
      window._vosNotes = window._vosNotes || [
        { id: 1, title: 'iOS 17 Guides', body: '• New Safari features\n• New Weather features\n• Create links in notes to other notes', date: 'Today, 09:41' },
        { id: 2, title: 'Groceries', body: '• Almond milk\n• Espresso beans\n• Avocados & sparkling water', date: 'Yesterday' }
      ];
      let selId = window._vosNotes[0] ? window._vosNotes[0].id : null;
      let viewMode = selId ? 'editor' : 'list';

      function renderNotesApp() {
        body.innerHTML = '';
        if (viewMode === 'list' || !selId) {
          const top = document.createElement('div');
          top.className = 'mp-row';
          top.innerHTML = `<strong style="font-size:24px;">Notes</strong><button type="button" class="m-btn" id="nt-new">+ New</button>`;
          body.appendChild(top);
          top.querySelector('#nt-new').addEventListener('click', () => {
            const nid = Date.now();
            window._vosNotes.unshift({ id: nid, title: 'New Note', body: '', date: 'Just now' });
            selId = nid; viewMode = 'editor'; renderNotesApp();
          });

          window._vosNotes.forEach(n => {
            const row = document.createElement('div');
            row.className = 'm-notes-row';
            row.innerHTML = `<strong>${n.title || 'Untitled'}</strong><small>${n.date} · ${(n.body || 'No additional text').split('\n')[0]}</small>`;
            row.addEventListener('click', () => { selId = n.id; viewMode = 'editor'; renderNotesApp(); });
            body.appendChild(row);
          });
          return;
        }

        const cur = window._vosNotes.find(n => n.id === selId) || window._vosNotes[0];
        if (!cur) { viewMode = 'list'; renderNotesApp(); return; }

        const nav = document.createElement('div');
        nav.className = 'mp-row';
        nav.innerHTML = `
          <button type="button" class="m-btn" id="nt-all">‹ Notes</button>
          <div style="display:flex;gap:8px;">
            <button type="button" class="m-btn" id="nt-new-2">＋</button>
            <button type="button" class="m-btn" id="nt-done">Done</button>
          </div>
        `;
        body.appendChild(nav);
        nav.querySelector('#nt-all').addEventListener('click', () => { viewMode = 'list'; renderNotesApp(); });
        nav.querySelector('#nt-new-2').addEventListener('click', () => {
          const nid = Date.now();
          window._vosNotes.unshift({ id: nid, title: 'New Note', body: '', date: 'Just now' });
          selId = nid; renderNotesApp();
        });
        nav.querySelector('#nt-done').addEventListener('click', () => showToast('Saved', 'Notes', '📝'));

        const ed = document.createElement('div');
        ed.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;';
        ed.innerHTML = `
          <input type="text" class="m-note-title-inp" id="nt-title" value="${cur.title.replace(/"/g, '&quot;')}" placeholder="Title">
          <textarea class="m-note-editor" id="nt-body" placeholder="Start typing…">${cur.body}</textarea>
          <div class="m-note-bar">
            <button type="button" id="nt-fmt-aa" title="Bold">Aa</button>
            <button type="button" id="nt-fmt-chk" title="Checklist">☑</button>
            <button type="button" id="nt-fmt-bul" title="Bullet">•</button>
            <button type="button" id="nt-del" style="color:#ff3b30;" title="Delete">🗑</button>
          </div>
        `;
        body.appendChild(ed);
        const bodyInp = ed.querySelector('#nt-body');
        ed.querySelector('#nt-title').addEventListener('input', (e) => { cur.title = e.target.value; });
        bodyInp.addEventListener('input', (e) => { cur.body = e.target.value; });
        ed.querySelector('#nt-fmt-chk').addEventListener('click', () => {
          bodyInp.value += (bodyInp.value ? '\n' : '') + '☐ ';
          cur.body = bodyInp.value;
        });
        ed.querySelector('#nt-fmt-bul').addEventListener('click', () => {
          bodyInp.value += (bodyInp.value ? '\n' : '') + '• ';
          cur.body = bodyInp.value;
        });
        ed.querySelector('#nt-fmt-aa').addEventListener('click', () => {
          bodyInp.style.fontWeight = bodyInp.style.fontWeight === '700' ? '400' : '700';
        });
        ed.querySelector('#nt-del').addEventListener('click', () => {
          showGlassAlert({
            title: `Delete “${cur.title || 'Note'}”?`,
            body: "This item will be deleted immediately. You can't undo this action.",
            confirmLabel: 'Delete',
            onConfirm: () => {
              window._vosNotes = window._vosNotes.filter(x => x.id !== cur.id);
              selId = window._vosNotes[0] ? window._vosNotes[0].id : null;
              viewMode = 'list';
              renderNotesApp();
              showToast('Note deleted', 'Notes', '📝');
            }
          });
        });
      }
      renderNotesApp();
    } else if (id === 'music') {
      const MUS_GRADIENTS = [
        'linear-gradient(180deg, #5e0d18 0%, #2a060b 55%, #120305 100%)',
        'linear-gradient(180deg, #1d2659 0%, #101538 55%, #080a1c 100%)',
        'linear-gradient(180deg, #134048 0%, #0a2429 55%, #051114 100%)'
      ];
      const ART_GRADIENTS = [
        'radial-gradient(circle at 30% 25%, #ff8da1, #8a1026 58%, #36040e)',
        'radial-gradient(circle at 65% 30%, #7aa8ff, #2c3599 58%, #101342)',
        'radial-gradient(circle at 40% 30%, #6ef2d6, #146e63 58%, #072926)'
      ];
      let musFav = false;
      let musTab = 'playing';

      const wrap = document.createElement('div');
      wrap.className = 'm-mus-wrap';
      const lyricsWrap = document.createElement('div');
      lyricsWrap.className = 'm-glass-card m-playground-card hidden';
      lyricsWrap.style.cssText = 'flex:1;justify-content:center;gap:10px;padding:22px;';
      const qWrap = document.createElement('div');
      qWrap.className = 'hidden';
      qWrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;flex:1;';

      function renderMusicNP() {
        const tr = TRACKS[trackIdx];
        if (sheet) sheet.style.background = MUS_GRADIENTS[trackIdx % MUS_GRADIENTS.length];
        wrap.innerHTML = `
          <div class="m-mus-art-hero" style="flex:1;min-height:210px;background:${ART_GRADIENTS[trackIdx % ART_GRADIENTS.length]};">
            <div style="position:relative;z-index:2;font-size:11px;font-weight:600;letter-spacing:0.08em;opacity:0.8;text-transform:uppercase;">Apple Music · Spatial</div>
          </div>
          <div class="m-mus-title-row">
            <div style="flex:1;min-width:0;">
              <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${tr.title}</div>
              <div style="font-size:15px;opacity:0.74;">${tr.artist}</div>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="m-mus-circle-btn ${musFav ? 'fav' : ''}" id="mus-fav" aria-label="Favorite">${musFav ? '★' : '☆'}</button>
              <button type="button" class="m-mus-circle-btn" id="mus-more" aria-label="More">•••</button>
            </div>
          </div>
          <div>
            <input type="range" class="m-slider" id="mus-scrub" min="0" max="100" value="${Math.round(progress)}">
            <div class="mp-row" style="font-size:11px;opacity:.68;margin-top:4px;">
              <span>${fmtSec((progress / 100) * tr.dur)}</span>
              <span style="font-weight:600;">Lossless</span>
              <span>-${fmtSec(Math.max(0, tr.dur - (progress / 100) * tr.dur))}</span>
            </div>
          </div>
          <div class="m-mus-transport" style="padding:10px 0 4px;">
            <button type="button" class="m-mus-ctl" id="mus-prev" aria-label="Previous"><svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M6 6h2.5v12H6zm3.5 6 8.5 6V6z"/></svg></button>
            <button type="button" class="m-mus-ctl" id="mus-play" aria-label="Play or Pause">${playing ? '<svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor"><path d="M6.5 4.5h4v15h-4zm7 0h4v15h-4z"/></svg>' : '<svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>'}</button>
            <button type="button" class="m-mus-ctl" id="mus-next" aria-label="Next"><svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M15.5 6H18v12h-2.5zM6 18l8.5-6L6 6z"/></svg></button>
          </div>
        `;
        syncSlider(wrap.querySelector('#mus-scrub'));
        wrap.querySelector('#mus-scrub').addEventListener('input', (e) => { progress = parseFloat(e.target.value); renderTrack(); });
        wrap.querySelector('#mus-fav').addEventListener('click', () => { musFav = !musFav; renderMusicNP(); });
        wrap.querySelector('#mus-more').addEventListener('click', () => showToast('Playing in Lossless Audio', 'Music', '🎵'));
        wrap.querySelector('#mus-prev').addEventListener('click', () => { trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length; progress = 0; renderTrack(); renderMusicNP(); renderLyrics(); renderQueue(); });
        wrap.querySelector('#mus-next').addEventListener('click', () => { trackIdx = (trackIdx + 1) % TRACKS.length; progress = 0; renderTrack(); renderMusicNP(); renderLyrics(); renderQueue(); });
        wrap.querySelector('#mus-play').addEventListener('click', () => {
          playing = !playing;
          if (di) di.classList.toggle('paused', !playing);
          renderMusicNP();
        });
      }

      function renderLyrics() {
        const tr = TRACKS[trackIdx];
        lyricsWrap.innerHTML = `
          <div style="font-size:13px;font-weight:600;opacity:0.65;">${tr.title} · ${tr.artist}</div>
          <div style="font-size:21px;font-weight:700;line-height:1.45;color:rgba(255,255,255,0.96);">
            Reflections on the glass tonight<br>
            <span style="opacity:0.55;">City lights blur into gold</span><br>
            <span style="opacity:0.55;">Drifting through the quiet tide</span>
          </div>
        `;
      }

      function renderQueue() {
        qWrap.innerHTML = '<div class="mp-label" style="color:rgba(255,255,255,0.65);">Up Next</div>';
        TRACKS.forEach((tr, idx) => {
          const row = document.createElement('div');
          row.className = 'm-track-row' + (idx === trackIdx ? ' active' : '');
          row.innerHTML = `<span class="di-art" style="width:32px;height:32px;border-radius:8px;"></span><div style="flex:1"><div style="font-weight:600;font-size:13px;">${tr.title}</div><div class="mp-hint">${tr.artist}</div></div><span class="mp-hint">${fmtSec(tr.dur)}</span>`;
          row.addEventListener('click', () => { trackIdx = idx; progress = 0; playing = true; renderTrack(); renderMusicNP(); renderLyrics(); renderQueue(); });
          qWrap.appendChild(row);
        });
      }
      body.appendChild(wrap);
      body.appendChild(lyricsWrap);
      body.appendChild(qWrap);
      renderMusicNP();
      renderLyrics();
      renderQueue();

      attachTabBar(tabSlot, [
        { value: 'playing', label: 'Playing', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>' },
        { value: 'lyrics', label: 'Lyrics', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' },
        { value: 'queue', label: 'Up Next', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>' }
      ], musTab, (v) => {
        musTab = v;
        wrap.classList.toggle('hidden', v !== 'playing');
        lyricsWrap.classList.toggle('hidden', v !== 'lyrics');
        qWrap.classList.toggle('hidden', v !== 'queue');
      });
    } else if (id === 'phone') {
      const topDisp = document.createElement('div');
      topDisp.style.cssText = 'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;';
      const disp = document.createElement('div');
      disp.className = 'm-dial-display';
      disp.style.fontSize = '34px';
      topDisp.appendChild(disp);
      const addLbl = document.createElement('div');
      addLbl.className = 'm-dial-add';
      topDisp.appendChild(addLbl);
      body.appendChild(topDisp);

      const dock = document.createElement('div');
      dock.className = 'm-bottom-docked';
      const pad = document.createElement('div');
      pad.className = 'm-keypad';
      const KEYS = [
        ['1',''], ['2','ABC'], ['3','DEF'],
        ['4','GHI'], ['5','JKL'], ['6','MNO'],
        ['7','PQRS'], ['8','TUV'], ['9','WXYZ'],
        ['*',''], ['0','+'], ['#','']
      ];
      KEYS.forEach(([k, sub]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'm-key';
        b.innerHTML = `<strong>${k}</strong>${sub ? `<span>${sub}</span>` : ''}`;
        b.addEventListener('click', () => {
          disp.textContent += k;
          addLbl.textContent = disp.textContent ? 'Add Number' : '';
        });
        pad.appendChild(b);
      });
      dock.appendChild(pad);
      const actRow = document.createElement('div');
      actRow.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:26px;margin-top:8px;';
      actRow.innerHTML = `
        <span style="width:44px"></span>
        <button type="button" class="m-call-btn" aria-label="Call">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.1.36 2.3.56 3.6.56a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.56 3.6a1 1 0 0 1-.25 1l-2.2 2.2z"/></svg>
        </button>
        <button type="button" class="m-btn" style="padding:9px 13px;" id="ph-bk">⌫</button>
      `;
      actRow.querySelector('.m-call-btn').addEventListener('click', () => showToast(disp.textContent ? 'Calling ' + disp.textContent : 'Enter a number', 'Phone', '📞'));
      actRow.querySelector('#ph-bk').addEventListener('click', () => {
        disp.textContent = disp.textContent.slice(0, -1);
        addLbl.textContent = disp.textContent ? 'Add Number' : '';
      });
      dock.appendChild(actRow);
      body.appendChild(dock);
      attachTabBar(tabSlot, [
        { value: 'recents', label: 'Recents', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' },
        { value: 'contacts', label: 'Contacts', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>' },
        { value: 'keypad', label: 'Keypad', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="6" r="1.5"/><circle cx="12" cy="6" r="1.5"/><circle cx="17" cy="6" r="1.5"/><circle cx="7" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="17" cy="12" r="1.5"/><circle cx="7" cy="18" r="1.5"/><circle cx="12" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/></svg>' }
      ], 'keypad');
    } else if (id === 'messages') {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;flex:1;';
      wrap.innerHTML = `
        <div class="m-msg-bubble">Hey! Are we still meeting at 4 PM?</div>
        <div class="m-msg-bubble me">Yes! See you there.</div>
      `;
      body.appendChild(wrap);
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;';
      row.innerHTML = `<input type="text" class="m-drawer-search" placeholder="iMessage…"><button type="button" class="m-btn m-btn-filled">Send</button>`;
      row.querySelector('button').addEventListener('click', () => {
        const inp = row.querySelector('input');
        if (!inp.value.trim()) return;
        const b = document.createElement('div');
        b.className = 'm-msg-bubble me';
        b.textContent = inp.value.trim();
        wrap.appendChild(b);
        inp.value = '';
      });
      body.appendChild(row);
    } else if (id === 'calc') {
      const dock = document.createElement('div');
      dock.className = 'm-bottom-docked';
      const exprEl = document.createElement('div');
      exprEl.className = 'm-calc-expr';
      dock.appendChild(exprEl);
      const scr = document.createElement('div');
      scr.className = 'm-calc-screen';
      scr.textContent = '0';
      dock.appendChild(scr);

      let cur = '0', prev = null, op = null, fresh = true;
      const grid = document.createElement('div');
      grid.className = 'm-calc-grid';
      const keys = [
        ['⌫','fn'], ['AC','fn'], ['%','fn'], ['÷','op'],
        ['7',''], ['8',''], ['9',''], ['×','op'],
        ['4',''], ['5',''], ['6',''], ['−','op'],
        ['1',''], ['2',''], ['3',''], ['+','op'],
        ['+/−',''], ['0',''], ['.',''], ['=','op']
      ];
      const evalOp = (a, b, o) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷' ? (b === 0 ? 0 : a / b) : b;
      keys.forEach(([k, cls]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'm-calc-btn ' + cls;
        b.textContent = k;
        b.addEventListener('click', () => {
          if (k === 'AC') { cur = '0'; prev = null; op = null; fresh = true; exprEl.textContent = ''; }
          else if (k === '⌫') { cur = cur.length > 1 ? cur.slice(0, -1) : '0'; }
          else if (k === '+/−') { cur = String(-parseFloat(cur)); }
          else if (k === '%') { cur = String(parseFloat(cur) / 100); }
          else if (['+','−','×','÷'].includes(k)) {
            if (op && !fresh) { cur = String(evalOp(prev, parseFloat(cur), op)); }
            prev = parseFloat(cur); op = k; fresh = true;
            exprEl.textContent = prev + ' ' + op;
          } else if (k === '=') {
            if (op !== null) {
              exprEl.textContent = prev + ' ' + op + ' ' + cur;
              cur = String(Number(evalOp(prev, parseFloat(cur), op).toFixed(6)));
              prev = null; op = null; fresh = true;
            }
          } else {
            if (fresh) { cur = k === '.' ? '0.' : k; fresh = false; }
            else if (!(k === '.' && cur.includes('.'))) { cur += k; }
          }
          scr.textContent = cur;
        });
        grid.appendChild(b);
      });
      dock.appendChild(grid);
      body.appendChild(dock);
    } else if (id === 'camera') {
      let flashOn = false, gridOn = true, frontCam = false;
      const wrap = document.createElement('div');
      wrap.className = 'm-cam-shell';
      wrap.innerHTML = `
        <div class="m-cam-topbar">
          <div style="display:flex;gap:8px;">
            <button type="button" class="m-cam-ico-btn" id="cam-flash" title="Flash">⚡</button>
            <button type="button" class="m-cam-ico-btn active" id="cam-grid-btn" title="Grid">◐</button>
          </div>
          <button type="button" class="m-cam-ico-btn" title="Controls">⌃</button>
          <button type="button" class="m-cam-ico-btn" id="cam-live" title="Live Photo">◎</button>
        </div>
        <div class="m-cam-view" style="justify-content:flex-end;background:linear-gradient(160deg,#c7b6a4 0%,#758594 42%,#24313d 100%);">
          <div class="m-cam-flash"></div>
          <div class="m-cam-grid-lines on"></div>
          <div class="m-cam-zoom-row" style="z-index:2;">
            <button type="button" class="m-cam-z" data-z="0.5">0.5</button>
            <button type="button" class="m-cam-z active" data-z="1">1x</button>
            <button type="button" class="m-cam-z" data-z="2">2</button>
            <button type="button" class="m-cam-z" data-z="3">3</button>
          </div>
        </div>
        <div class="m-cam-bottom">
          <div class="m-cam-modes-viewport">
            <div class="m-cam-modes-strip">
              <button type="button" class="m-cam-mode-btn">CINEMATIC</button>
              <button type="button" class="m-cam-mode-btn">VIDEO</button>
              <button type="button" class="m-cam-mode-btn active">PHOTO</button>
              <button type="button" class="m-cam-mode-btn">PORTRAIT</button>
              <button type="button" class="m-cam-mode-btn">PANO</button>
            </div>
          </div>
          <div class="m-cam-controls">
            <div class="m-cam-thumb-sq" id="cam-thumb"></div>
            <button type="button" class="m-shutter" aria-label="Shutter"><span></span></button>
            <button type="button" class="m-cam-flip-btn" id="cam-flip" aria-label="Flip Camera">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M21 21v-5h-5"/></svg>
            </button>
          </div>
        </div>
      `;
      body.appendChild(wrap);
      const view = wrap.querySelector('.m-cam-view');
      wrap.querySelector('#cam-flash').addEventListener('click', (e) => {
        flashOn = !flashOn; e.currentTarget.classList.toggle('active', flashOn);
      });
      wrap.querySelector('#cam-live').addEventListener('click', (e) => {
        e.currentTarget.classList.toggle('active');
      });
      wrap.querySelector('#cam-grid-btn').addEventListener('click', (e) => {
        gridOn = !gridOn;
        e.currentTarget.classList.toggle('active', gridOn);
        view.querySelector('.m-cam-grid-lines').classList.toggle('on', gridOn);
      });
      wrap.querySelectorAll('.m-cam-z').forEach(z => z.addEventListener('click', () => {
        wrap.querySelectorAll('.m-cam-z').forEach(x => x.classList.toggle('active', x === z));
        view.style.transform = `scale(${z.dataset.z === '3' ? 1.1 : z.dataset.z === '2' ? 1.05 : z.dataset.z === '0.5' ? 0.96 : 1})`;
      }));
      const camViewport = wrap.querySelector('.m-cam-modes-viewport');
      const camStrip = wrap.querySelector('.m-cam-modes-strip');
      function centerCamMode(btn) {
        if (!camViewport || !camStrip || !btn) return;
        const offset = (camViewport.clientWidth / 2) - (btn.offsetLeft + btn.offsetWidth / 2);
        camStrip.style.transform = `translate3d(${offset}px, 0, 0)`;
      }
      wrap.querySelectorAll('.m-cam-mode-btn').forEach(m => m.addEventListener('click', () => {
        wrap.querySelectorAll('.m-cam-mode-btn').forEach(x => x.classList.toggle('active', x === m));
        centerCamMode(m);
      }));
      requestAnimationFrame(() => centerCamMode(wrap.querySelector('.m-cam-mode-btn.active')));
      wrap.querySelector('#cam-flip').addEventListener('click', () => {
        frontCam = !frontCam;
        view.style.background = frontCam
          ? 'radial-gradient(circle at 60% 30%, rgba(110,190,255,0.5), rgba(24,28,48,0.88))'
          : 'linear-gradient(160deg,#c7b6a4 0%,#758594 42%,#24313d 100%)';
      });
      wrap.querySelector('.m-shutter').addEventListener('click', () => {
        const fl = view.querySelector('.m-cam-flash');
        fl.classList.add('on');
        setTimeout(() => fl.classList.remove('on'), 140);
        wrap.querySelector('#cam-thumb').style.background = view.style.background;
        showToast('Saved to Photos', 'Camera', '📷');
      });
    } else if (id === 'clock') {
      const worldWrap = document.createElement('div');
      const swWrap = document.createElement('div');
      swWrap.className = 'hidden';

      const cities = [
        { name: 'Cupertino', offset: -13.5, label: 'Today, -13.5HRS' },
        { name: 'Mumbai', offset: 0, label: 'Today, +0HRS' },
        { name: 'London', offset: -5.5, label: 'Today, -5.5HRS' },
        { name: 'Paris', offset: -4.5, label: 'Today, -4.5HRS' },
        { name: 'Tokyo', offset: 3.5, label: 'Tomorrow, +3.5HRS' }
      ];
      function renderWorld() {
        worldWrap.innerHTML = '<div style="font-size:24px;font-weight:700;margin-bottom:6px;">World Clock</div>';
        const now = Date.now();
        cities.forEach(c => {
          const d = new Date(now + c.offset * 3600000);
          let h = d.getHours();
          const ap = h >= 12 ? 'PM' : 'AM';
          h = h % 12 || 12;
          const tStr = `${h}:${String(d.getMinutes()).padStart(2,'0')}`;
          const row = document.createElement('div');
          row.className = 'm-world-row';
          row.innerHTML = `<div><small>${c.label}</small><strong>${c.name}</strong></div><div class="m-world-time">${tStr}<small>${ap}</small></div>`;
          worldWrap.appendChild(row);
        });
      }
      renderWorld();
      body.appendChild(worldWrap);

      swWrap.innerHTML = `
        <div class="m-glass-card m-playground-card" style="align-items:center;padding:28px 16px;">
          <div style="font-size:48px;font-weight:300;font-variant-numeric:tabular-nums;" id="sw-disp">00:00.0</div>
          <div class="mp-btn-row">
            <button type="button" class="m-btn m-btn-filled" id="sw-start">Start</button>
            <button type="button" class="m-btn" id="sw-reset">Reset</button>
          </div>
        </div>
      `;
      body.appendChild(swWrap);
      let swMs = 0, swInt = 0;
      const disp = swWrap.querySelector('#sw-disp');
      swWrap.querySelector('#sw-start').addEventListener('click', (e) => {
        if (swInt) { clearInterval(swInt); swInt = 0; e.target.textContent = 'Start'; }
        else {
          e.target.textContent = 'Stop';
          swInt = setInterval(() => {
            swMs += 100;
            const s = Math.floor(swMs / 1000), m = Math.floor(s / 60);
            disp.textContent = String(m).padStart(2,'0') + ':' + String(s % 60).padStart(2,'0') + '.' + Math.floor((swMs % 1000)/100);
          }, 100);
        }
      });
      swWrap.querySelector('#sw-reset').addEventListener('click', () => {
        clearInterval(swInt); swInt = 0; swMs = 0;
        disp.textContent = '00:00.0';
        swWrap.querySelector('#sw-start').textContent = 'Start';
      });

      attachTabBar(tabSlot, [
        { value: 'world', label: 'World Clock', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>' },
        { value: 'stopwatch', label: 'Stopwatch', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>' }
      ], 'world', (v) => {
        worldWrap.classList.toggle('hidden', v !== 'world');
        swWrap.classList.toggle('hidden', v !== 'stopwatch');
      });
    } else if (id === 'maps') {
      const segWrap = document.createElement('div');
      body.appendChild(segWrap);
      const canvas = document.createElement('div');
      canvas.className = 'm-map-canvas';
      canvas.innerHTML = `<div class="m-map-pin" id="map-pin">📍 Apple Park · Cupertino</div>`;
      body.appendChild(canvas);
      attachSegmented(segWrap, [
        { value: 'drive', label: 'Drive · 12m' },
        { value: 'walk', label: 'Walk · 42m' },
        { value: 'transit', label: 'Transit · 20m' }
      ], 'drive', (v) => showToast('Route: ' + v));
    } else if (id === 'safari') {
      const bar = document.createElement('div');
      bar.className = 'm-search-pill';
      bar.style.flex = '0 0 auto';
      bar.innerHTML = `<span style="opacity:.6">🔒</span><input type="text" value="apple.com/ios" aria-label="Address">`;
      body.appendChild(bar);
      const favs = document.createElement('div');
      favs.className = 'm-glass-card m-playground-card';
      favs.innerHTML = `
        <div class="mp-label">Favorites</div>
        <div class="mp-btn-row">
          <button type="button" class="m-btn">Apple</button>
          <button type="button" class="m-btn">VOS Desktop</button>
          <button type="button" class="m-btn">Weather</button>
        </div>
      `;
      body.appendChild(favs);
      favs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        bar.querySelector('input').value = b.textContent.toLowerCase().replace(' ', '') + '.com';
        showToast('Loaded ' + b.textContent);
      }));
    } else if (id === 'files') {
      $('#m-app-title').textContent = '';
      let filesTab = 'browse';
      let currentLoc = null; // null = Browse root, or 'iphone' | 'icloud' | 'deleted'
      let locOpen = true;
      let tagsOpen = false;
      let fileQuery = '';

      const LOCATIONS = {
        iphone: {
          title: 'On My iPhone',
          items: [
            { name: 'Desktop', meta: '12 items · Today', icon: '📁' },
            { name: 'Documents', meta: '8 items · Yesterday', icon: '📁' },
            { name: 'Downloads', meta: '4 items · Dec 8', icon: '📥' },
            { name: 'VOS_Specs.pdf', meta: '2.4 MB · PDF', icon: '📄' }
          ]
        },
        icloud: {
          title: 'iCloud Drive',
          items: [
            { name: 'VOS Design Assets', meta: '19 items · Today', icon: '☁️' },
            { name: 'Notes Export.md', meta: '48 KB · Dec 9', icon: '📝' },
            { name: 'Wallpaper_4K.png', meta: '6.1 MB · Image', icon: '🖼️' }
          ]
        },
        deleted: {
          title: 'Recently Deleted',
          items: [
            { name: 'Draft_Icon_v1.svg', meta: '28 days left', icon: '🗑️' },
            { name: 'Old_Backup.zip', meta: '14 days left', icon: '🗑️' }
          ]
        }
      };
      const RECENTS_FILES = [
        { name: 'VOS_Specs.pdf', meta: 'On My iPhone · 2.4 MB', icon: '📄' },
        { name: 'Wallpaper_4K.png', meta: 'iCloud Drive · 6.1 MB', icon: '🖼️' },
        { name: 'Notes Export.md', meta: 'iCloud Drive · 48 KB', icon: '📝' }
      ];
      const SHARED_FILES = [
        { name: 'Design Review Deck.key', meta: 'Shared by Alex · 14 MB', icon: '📊' },
        { name: 'Liquid Glass UI Kit', meta: 'Shared by Sarah · 6 items', icon: '📁' }
      ];

      function renderFilesView() {
        body.innerHTML = '';
        const topNav = document.createElement('div');
        topNav.className = 'm-files-top-nav';
        topNav.innerHTML = `
          <div class="m-files-nav-pill">
            <button type="button" class="m-files-nav-btn" id="fl-back" ${currentLoc ? '' : 'disabled'} aria-label="Back">‹</button>
            <button type="button" class="m-files-nav-btn" id="fl-fwd" disabled aria-label="Forward">›</button>
          </div>
          <button type="button" class="m-files-more-btn" id="fl-more" aria-label="More">•••</button>
        `;
        body.appendChild(topNav);
        topNav.querySelector('#fl-back').addEventListener('click', () => { currentLoc = null; renderFilesView(); });
        topNav.querySelector('#fl-more').addEventListener('click', () => showToast('Sorted by Name', 'Files', '📁'));

        const titleText = currentLoc ? LOCATIONS[currentLoc].title
          : filesTab === 'recents' ? 'Recents'
          : filesTab === 'shared' ? 'Shared' : 'Browse';

        const hdr = document.createElement('div');
        hdr.className = 'm-set-title';
        hdr.textContent = titleText;
        body.appendChild(hdr);

        const srch = document.createElement('div');
        srch.className = 'm-set-search';
        srch.innerHTML = `
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#8e8e93" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>
          <input type="text" id="fl-search" placeholder="Search" value="${fileQuery.replace(/"/g, '&quot;')}">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#8e8e93" stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
        `;
        body.appendChild(srch);
        srch.querySelector('#fl-search').addEventListener('input', (e) => {
          fileQuery = e.target.value.trim().toLowerCase();
          renderFilesListOnly();
        });

        const listSlot = document.createElement('div');
        body.appendChild(listSlot);

        function renderFilesListOnly() {
          listSlot.innerHTML = '';
          if (currentLoc || filesTab !== 'browse') {
            const src = currentLoc ? LOCATIONS[currentLoc].items : (filesTab === 'recents' ? RECENTS_FILES : SHARED_FILES);
            const filtered = src.filter(it => !fileQuery || it.name.toLowerCase().includes(fileQuery));
            const grp = document.createElement('div');
            grp.className = 'm-set-group';
            if (!filtered.length) {
              grp.innerHTML = '<div class="m-set-row"><div class="m-set-sub">No matching files</div></div>';
            } else {
              filtered.forEach(f => {
                const row = document.createElement('button');
                row.type = 'button';
                row.className = 'm-set-row';
                row.innerHTML = `<span style="font-size:20px;width:28px;text-align:center;">${f.icon}</span><div class="m-set-label"><div>${f.name}</div><div class="m-set-sub">${f.meta}</div></div><span class="m-set-chev">›</span>`;
                row.addEventListener('click', () => showToast('Opened ' + f.name, 'Files', '📁'));
                grp.appendChild(row);
              });
            }
            listSlot.appendChild(grp);
            return;
          }

          // Browse root: Locations + Tags
          const locSec = document.createElement('div');
          locSec.innerHTML = `<div class="m-files-sec-head" id="fl-loc-tog"><span>Locations</span><span style="color:#8e8e93;font-size:14px;">${locOpen ? '⌄' : '›'}</span></div>`;
          locSec.querySelector('#fl-loc-tog').addEventListener('click', () => { locOpen = !locOpen; renderFilesListOnly(); });
          listSlot.appendChild(locSec);

          if (locOpen) {
            const locs = [
              { key: 'iphone', label: 'On My iPhone', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#007aff" stroke-width="1.8"><rect x="7" y="2.5" width="10" height="19" rx="2.2"/><line x1="10.5" y1="18.5" x2="13.5" y2="18.5" stroke-linecap="round"/></svg>' },
              { key: 'icloud', label: 'iCloud Drive', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#007aff" stroke-width="1.8" stroke-linejoin="round"><path d="M6.5 18h11a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.4 8.5 3.8 3.8 0 0 0 6.5 18z"/></svg>' },
              { key: 'deleted', label: 'Recently Deleted', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#007aff" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' }
            ].filter(l => !fileQuery || l.label.toLowerCase().includes(fileQuery));

            const grp = document.createElement('div');
            grp.className = 'm-set-group';
            locs.forEach(l => {
              const row = document.createElement('button');
              row.type = 'button';
              row.className = 'm-set-row';
              row.innerHTML = `<span style="width:28px;display:grid;place-items:center;">${l.svg}</span><span class="m-set-label">${l.label}</span><span class="m-set-chev">›</span>`;
              row.addEventListener('click', () => { currentLoc = l.key; renderFilesView(); });
              grp.appendChild(row);
            });
            listSlot.appendChild(grp);
          }

          const tagSec = document.createElement('div');
          tagSec.innerHTML = `<div class="m-files-sec-head" id="fl-tag-tog"><span>Tags</span><span style="color:#8e8e93;font-size:14px;">${tagsOpen ? '⌄' : '›'}</span></div>`;
          tagSec.querySelector('#fl-tag-tog').addEventListener('click', () => { tagsOpen = !tagsOpen; renderFilesListOnly(); });
          listSlot.appendChild(tagSec);

          if (tagsOpen) {
            const tGrp = document.createElement('div');
            tGrp.className = 'm-set-group';
            [['Red', '#ff3b30'], ['Orange', '#ff9500'], ['Yellow', '#ffcc00'], ['Green', '#34c759'], ['Blue', '#007aff'], ['Purple', '#af52de']].forEach(([tn, tc]) => {
              const row = document.createElement('button');
              row.type = 'button';
              row.className = 'm-set-row';
              row.innerHTML = `<span class="m-files-tag-dot" style="background:${tc};"></span><span class="m-set-label">${tn}</span><span class="m-set-chev">›</span>`;
              row.addEventListener('click', () => showToast(`Tag: ${tn}`, 'Files', '🏷️'));
              tGrp.appendChild(row);
            });
            listSlot.appendChild(tGrp);
          }
        }
        renderFilesListOnly();
      }
      renderFilesView();

      attachTabBar(tabSlot, [
        { value: 'recents', label: 'Recents', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2" stroke-linecap="round"/></svg>' },
        { value: 'shared', label: 'Shared', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M14.5 19a4 4 0 0 1 6 0"/></svg>' },
        { value: 'browse', label: 'Browse', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.8A2.3 2.3 0 0 1 5.3 4.5h3.7l2 2h7.7A2.3 2.3 0 0 1 21 8.8v8.4a2.3 2.3 0 0 1-2.3 2.3H5.3A2.3 2.3 0 0 1 3 17.2V6.8z"/></svg>' }
      ], filesTab, (v) => {
        filesTab = v;
        currentLoc = null;
        renderFilesView();
      });
    } else {
      body.innerHTML = `
        <div class="m-glass-card m-playground-card">
          <div style="font-weight:700;font-size:16px;">${app.name}</div>
          <p class="mp-copy">Running on Liquid Glass OS.</p>
        </div>`;
    }

    openLayer($('#m-app-sheet'));
  }

  /* ---------- Render Home Grid & App Drawer ---------- */
  function renderGrid(el, list) {
    if (!el) return;
    el.innerHTML = '';
    list.forEach(app => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm-app-icon';
      btn.innerHTML = `<span class="m-app-glyph" style="--icon-bg:${app.color || '#0a84ff'}">${app.svg || '📱'}</span><span class="m-app-name">${app.name}</span>`;
      btn.addEventListener('click', () => openApp(app.id));
      el.appendChild(btn);
    });
  }
  renderGrid($('#m-app-grid'), APPS);
  renderGrid($('#m-drawer-grid'), ALL_APPS);

  $$('.m-dock-app').forEach(btn => btn.addEventListener('click', () => openApp(btn.dataset.app)));
  if ($('#m-app-back')) $('#m-app-back').addEventListener('click', () => closeLayer($('#m-app-sheet')));

  /* ---------- iOS 26 Control Center & Interconnected Connectivity State ---------- */
  const connState = { air: false, wifi: true, airdrop: true, cell: true, bt: true, hot: false, vpn: false };

  function syncAllConnectivity() {
    if ($('#sb-airplane')) $('#sb-airplane').classList.toggle('hidden', !connState.air);
    if ($('#sb-signal')) $('#sb-signal').classList.toggle('hidden', connState.air || !connState.cell);
    if ($('#sb-wifi')) $('#sb-wifi').classList.toggle('off', !connState.wifi);

    if ($('#cc-air-btn')) $('#cc-air-btn').classList.toggle('active-orange', connState.air);
    if ($('#cc-wifi-btn')) $('#cc-wifi-btn').classList.toggle('active-blue', connState.wifi);
    if ($('#cc-airdrop-btn')) $('#cc-airdrop-btn').classList.toggle('active-blue', connState.airdrop);

    if ($('#cc-cell-ind')) $('#cc-cell-ind').classList.toggle('active-green', connState.cell);
    if ($('#cc-bt-ind')) $('#cc-bt-ind').classList.toggle('active-blue', connState.bt);
    if ($('#cc-hot-ind')) $('#cc-hot-ind').classList.toggle('active-green', connState.hot);
    if ($('#cc-vpn-ind')) $('#cc-vpn-ind').classList.toggle('active-blue', connState.vpn);

    if ($('#pop-ico-cell')) $('#pop-ico-cell').classList.toggle('active-green', connState.cell);
    if ($('#pop-ico-bt')) $('#pop-ico-bt').classList.toggle('active-blue', connState.bt);
    if ($('#pop-ico-hot')) $('#pop-ico-hot').classList.toggle('active-green', connState.hot);
    if ($('#pop-ico-vpn')) $('#pop-ico-vpn').classList.toggle('active-blue', connState.vpn);

    if ($('#pop-st-cell')) $('#pop-st-cell').textContent = connState.cell ? '5G · On' : (connState.air ? 'Airplane Mode' : 'Off');
    if ($('#pop-st-bt')) $('#pop-st-bt').textContent = connState.bt ? 'On' : 'Off';
    if ($('#pop-st-hot')) $('#pop-st-hot').textContent = connState.hot ? 'Discoverable' : 'Off';
    if ($('#pop-st-vpn')) $('#pop-st-vpn').textContent = connState.vpn ? 'Connected' : 'Disconnected';

    const ccLbl = document.querySelector('.cc-status-mini span');
    if (ccLbl) ccLbl.textContent = connState.air ? 'Airplane Mode' : (connState.wifi ? 'Wi-Fi' : (connState.cell ? '5G' : 'No Service'));

    // Sync Settings switches if Settings is currently open
    if ($('#set-air')) $('#set-air').checked = connState.air;
    if ($('#set-wifi')) $('#set-wifi').checked = connState.wifi;
    if ($('#set-cell')) $('#set-cell').checked = connState.cell;
    if ($('#set-bt')) $('#set-bt').checked = connState.bt;
    if ($('#set-hot')) $('#set-hot').checked = connState.hot;
  }

  function setConnectivity(key, nextVal) {
    const val = nextVal !== undefined ? !!nextVal : !connState[key];
    connState[key] = val;
    if (key === 'air') {
      if (val) {
        connState.wifi = false;
        connState.cell = false;
        connState.hot = false;
        connState.vpn = false;
      } else {
        connState.wifi = true;
        connState.cell = true;
      }
    } else if (key === 'cell') {
      if (!val) { connState.hot = false; connState.vpn = false; }
      else { connState.air = false; }
    } else if (key === 'hot') {
      if (val) { connState.air = false; connState.cell = true; }
    } else if (key === 'vpn' && val) {
      if (!connState.wifi && !connState.cell) connState.wifi = true;
      connState.air = false;
    }
    syncAllConnectivity();
  }
  syncAllConnectivity();

  if ($('#btn-open-cc')) $('#btn-open-cc').addEventListener('click', () => {
    if ($('#cc-media-title')) $('#cc-media-title').textContent = TRACKS[trackIdx].title;
    openLayer($('#m-cc'));
  });
  if ($('#m-cc-close')) $('#m-cc-close').addEventListener('click', () => closeLayer($('#m-cc')));
  if ($('#m-cc-backdrop')) $('#m-cc-backdrop').addEventListener('click', () => closeLayer($('#m-cc')));
  if ($('#m-cc-power')) $('#m-cc-power').addEventListener('click', () => {
    closeLayer($('#m-cc'));
    faceVerified = false;
    if (fidPill) fidPill.classList.remove('scanning', 'verified');
    if (fidTxt) fidTxt.textContent = 'Face ID';
    if (lock) lock.classList.remove('unlocked');
  });

  function triggerCcAnim(el, cls, ms = 580) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._ccAnimT);
    el._ccAnimT = setTimeout(() => el.classList.remove(cls), ms);
  }

  if ($('#cc-air-btn')) $('#cc-air-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-plane', 580);
    setConnectivity('air');
  });
  if ($('#cc-wifi-btn')) $('#cc-wifi-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-wave', 500);
    setConnectivity('wifi');
  });
  if ($('#cc-airdrop-btn')) $('#cc-airdrop-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-wave', 500);
    setConnectivity('airdrop');
  });

  if ($('#cc-quad-open')) $('#cc-quad-open').addEventListener('click', () => {
    syncAllConnectivity();
    if ($('#cc-conn-pop')) $('#cc-conn-pop').classList.remove('hidden');
  });
  if ($('#cc-pop-close')) $('#cc-pop-close').addEventListener('click', () => {
    if ($('#cc-conn-pop')) $('#cc-conn-pop').classList.add('hidden');
  });
  if ($('#cc-conn-pop')) $('#cc-conn-pop').addEventListener('click', (e) => {
    if (e.target === $('#cc-conn-pop')) $('#cc-conn-pop').classList.add('hidden');
  });
  $$('.cc-pop-row').forEach(row => row.addEventListener('click', () => {
    const k = row.dataset.conn;
    if (k && k in connState) setConnectivity(k);
  }));

  if ($('#cc-rot-btn')) $('#cc-rot-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-rot', 540);
    e.currentTarget.classList.toggle('active-green');
  });
  if ($('#cc-silent-btn')) $('#cc-silent-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-bell', 540);
    const silent = e.currentTarget.classList.toggle('active-red');
    showToast(silent ? 'Silent Mode On' : 'Ring Mode On', 'Sound', silent ? '🔕' : '🔔');
  });
  if ($('#cc-dark-btn')) $('#cc-dark-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-moon', 500);
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    if ($('#cc-dark-lbl')) $('#cc-dark-lbl').textContent = next === 'dark' ? 'Dark Mode' : 'Light Mode';
  });

  // Media card controls
  if ($('#cc-play')) $('#cc-play').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-pop', 420);
    playing = !playing;
    e.currentTarget.textContent = playing ? '❚❚' : '▶';
    if (di) di.classList.toggle('paused', !playing);
  });
  if ($('#cc-prev')) $('#cc-prev').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-nudge-l', 340);
    trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length; progress = 0; renderTrack();
    if ($('#cc-media-title')) $('#cc-media-title').textContent = TRACKS[trackIdx].title;
  });
  if ($('#cc-next')) $('#cc-next').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-nudge-r', 340);
    trackIdx = (trackIdx + 1) % TRACKS.length; progress = 0; renderTrack();
    if ($('#cc-media-title')) $('#cc-media-title').textContent = TRACKS[trackIdx].title;
  });

  // Vertical Liquid Glass Sliders
  function bindVerticalSlider(el, onChange) {
    if (!el) return;
    const fill = el.querySelector('.cc-vfill');
    const setFromY = (clientY) => {
      const r = el.getBoundingClientRect();
      const pct = Math.max(5, Math.min(100, Math.round(((r.bottom - clientY) / r.height) * 100)));
      if (fill) fill.style.height = pct + '%';
      el.setAttribute('aria-valuenow', String(pct));
      if (onChange) onChange(pct);
    };
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); setFromY(e.clientY); });
    el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) setFromY(e.clientY); });
  }
  bindVerticalSlider($('#cc-v-bright'), (pct) => {
    document.documentElement.style.setProperty('--brightness', (0.35 + (pct / 100) * 0.65).toFixed(2));
  });
  bindVerticalSlider($('#cc-v-vol'));

  // Bottom Quick Actions
  if ($('#cc-flash-btn')) $('#cc-flash-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-pop', 440);
    e.currentTarget.classList.toggle('active-white');
  });
  if ($('#cc-timer-btn')) $('#cc-timer-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-pop', 440);
    setTimeout(() => { closeLayer($('#m-cc')); openApp('clock'); }, 180);
  });
  if ($('#cc-calc-btn')) $('#cc-calc-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-pop', 440);
    setTimeout(() => { closeLayer($('#m-cc')); openApp('calc'); }, 180);
  });
  if ($('#cc-cam-btn')) $('#cc-cam-btn').addEventListener('click', (e) => {
    triggerCcAnim(e.currentTarget, 'cc-anim-pop', 440);
    setTimeout(() => { closeLayer($('#m-cc')); openApp('camera'); }, 180);
  });

  /* ---------- Full Notification Center (with swipe-to-dismiss) ---------- */
  function renderNotifs() {
    const list = $('#m-notifs-list');
    if (!list) return;
    list.innerHTML = notifications.length ? '' : '<div class="mp-hint" style="text-align:center;padding:40px 0;">No Older Notifications</div>';
    notifications.forEach((n, idx) => {
      const card = document.createElement('div');
      card.className = 'm-glass-card m-notif-preview';
      card.innerHTML = `<button type="button" class="m-notif-close" aria-label="Dismiss">&times;</button><div class="m-notif-head"><span>${n.title}</span><span>${n.time}</span></div><div class="m-notif-body">${n.body}</div>`;
      card.querySelector('.m-notif-close').addEventListener('click', () => {
        notifications.splice(idx, 1);
        renderNotifs();
      });

      // Horizontal swipe to dismiss
      let sx = 0, dx = 0, dragging = false;
      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.m-notif-close')) return;
        sx = e.clientX; dx = 0; dragging = true;
        card.classList.add('swiping');
      }, { passive: true });
      card.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        dx = e.clientX - sx;
        if (Math.abs(dx) > 6) {
          card.style.transform = `translate3d(${dx}px, 0, 0)`;
          card.style.opacity = String(Math.max(0.15, 1 - Math.abs(dx) / 180));
        }
      }, { passive: true });
      const endCard = () => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove('swiping');
        if (Math.abs(dx) > 75) {
          card.style.transform = `translate3d(${dx > 0 ? 360 : -360}px, 0, 0)`;
          card.style.opacity = '0';
          setTimeout(() => { notifications.splice(idx, 1); renderNotifs(); }, 180);
        } else {
          card.style.transform = ''; card.style.opacity = '';
        }
      };
      card.addEventListener('pointerup', endCard, { passive: true });
      card.addEventListener('pointercancel', endCard, { passive: true });

      list.appendChild(card);
    });
  }
  renderNotifs();
  if ($('#btn-open-notifs')) $('#btn-open-notifs').addEventListener('click', () => { renderNotifs(); openLayer($('#m-notifs')); });
  if ($('#m-notifs-close')) $('#m-notifs-close').addEventListener('click', () => closeLayer($('#m-notifs')));
  if ($('#m-notifs-clear')) $('#m-notifs-clear').addEventListener('click', () => { notifications.length = 0; renderNotifs(); });

  /* ---------- Android App Drawer & Recents ---------- */
  if ($('#btn-open-drawer')) $('#btn-open-drawer').addEventListener('click', () => openLayer($('#m-drawer')));
  if ($('#m-drawer-close')) $('#m-drawer-close').addEventListener('click', () => closeLayer($('#m-drawer')));
  if ($('#m-drawer-search')) {
    $('#m-drawer-search').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      renderGrid($('#m-drawer-grid'), ALL_APPS.filter(a => a.name.toLowerCase().includes(q)));
    });
  }

  function openRecents() {
    const wrap = $('#m-recents-cards');
    wrap.innerHTML = recents.length ? '' : '<div class="mp-hint" style="text-align:center;width:100%;padding:24px;">No Recent Apps</div>';
    recents.forEach((name, idx) => {
      const appObj = ALL_APPS.find(a => a.name.toLowerCase() === name.toLowerCase()) || { id: name.toLowerCase(), name, color: '#0a84ff', svg: '📱' };
      const card = document.createElement('div');
      card.className = 'm-recent-card';
      card.innerHTML = `
        <div class="m-recent-card-head">
          <span class="m-recent-card-ico" style="--icon-bg:${appObj.color};">${appObj.svg}</span>
          <span class="m-recent-card-name">${appObj.name}</span>
        </div>
        <div class="m-recent-card-preview" style="background:linear-gradient(160deg, rgba(255,255,255,0.12), rgba(20,24,38,0.72));">
          <div style="display:flex;justify-content:space-between;align-items:center;opacity:0.75;font-size:12px;">
            <span>9:41</span>
            <span>${appObj.name}</span>
          </div>
          <div style="display:grid;place-items:center;flex:1;">
            <span class="m-recent-card-ico" style="width:68px;height:68px;border-radius:20px;--icon-bg:${appObj.color};">${appObj.svg.replace(/viewBox=/, 'width="40" height="40" viewBox=')}</span>
          </div>
          <div style="height:5px;width:44%;margin:0 auto;border-radius:999px;background:rgba(255,255,255,0.35);"></div>
        </div>
      `;

      // Swipe up on card to dismiss; tap to focus
      let cSx = 0, cSy = 0, cDy = 0, cMode = '';
      const onStart = (x, y) => { cSx = x; cSy = y; cDy = 0; cMode = 'pending'; };
      const onMove = (x, y) => {
        if (!cMode) return;
        const dx = x - cSx, dy = y - cSy;
        if (cMode === 'pending') {
          if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { cMode = ''; return; }
          if (dy < -10) { cMode = 'up'; card.classList.add('swiping'); }
        }
        if (cMode === 'up') {
          cDy = Math.min(0, dy);
          card.style.transform = `translate3d(0, ${cDy}px, 0) scale(${Math.max(0.84, 1 + cDy / 600)})`;
          card.style.opacity = String(Math.max(0.15, 1 + cDy / 240));
        }
      };
      const onEnd = () => {
        if (cMode === 'up') {
          card.classList.remove('swiping');
          if (cDy < -75) {
            card.style.transform = 'translate3d(0, -110%, 0) scale(0.82)';
            card.style.opacity = '0';
            setTimeout(() => { recents.splice(idx, 1); openRecents(); }, 220);
          } else {
            card.style.transform = '';
            card.style.opacity = '';
          }
        } else if (cMode === 'pending') {
          closeLayer($('#m-recents'));
          openApp(appObj.id);
        }
        cMode = '';
      };

      card.addEventListener('touchstart', (e) => { if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      card.addEventListener('touchmove', (e) => { if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      card.addEventListener('touchend', onEnd, { passive: true });
      card.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') onStart(e.clientX, e.clientY); }, { passive: true });
      card.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' && cMode) onMove(e.clientX, e.clientY); }, { passive: true });
      card.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') onEnd(); }, { passive: true });

      wrap.appendChild(card);
    });
    openLayer($('#m-recents'));
  }
  if ($('#m-recents-close')) $('#m-recents-close').addEventListener('click', () => closeLayer($('#m-recents')));
  if ($('#m-recents-clear')) $('#m-recents-clear').addEventListener('click', () => { recents.length = 0; openRecents(); });

  /* ---------- Hybrid Navigation Bar ---------- */
  if ($('#nav-home')) {
    $('#nav-home').addEventListener('click', () => {
      closeLayer($('#m-app-sheet'));
      closeLayer($('#m-drawer'));
      closeLayer($('#m-recents'));
      closeLayer($('#m-cc'));
      closeLayer($('#m-notifs'));
      if (di) di.classList.remove('expanded');
    });
  }
  if ($('#nav-back')) {
    $('#nav-back').addEventListener('click', () => {
      if (!$('#m-cc').classList.contains('hidden')) closeLayer($('#m-cc'));
      else if (!$('#m-notifs').classList.contains('hidden')) closeLayer($('#m-notifs'));
      else if (!$('#m-recents').classList.contains('hidden')) closeLayer($('#m-recents'));
      else if (!$('#m-drawer').classList.contains('hidden')) closeLayer($('#m-drawer'));
      else if (!$('#m-app-sheet').classList.contains('hidden')) closeLayer($('#m-app-sheet'));
    });
  }
  if ($('#nav-recents')) $('#nav-recents').addEventListener('click', openRecents);

  /* ---------- Global 60/120fps Touch & Mouse Gestures ---------- */
  const frame = $('#phone-frame');
  if (frame) {
    let gSx = 0, gSy = 0, gRelX = 0, gWidth = 390, gHeight = 844;
    let gActive = false, gZone = '', gLastTouch = 0, gStartT = 0;
    let gTargetLayer = null, gHoldTimer = 0, gHoldFired = false, gLastY = 0;
    const homeEl = $('#m-home');

    function topOverlay() {
      if (!$('#m-cc').classList.contains('hidden')) return $('#m-cc');
      if (!$('#m-notifs').classList.contains('hidden')) return $('#m-notifs');
      if (!$('#m-recents').classList.contains('hidden')) return $('#m-recents');
      if (!$('#m-drawer').classList.contains('hidden')) return $('#m-drawer');
      if (!$('#m-app-sheet').classList.contains('hidden')) return $('#m-app-sheet');
      return null;
    }

    function resetLayerStyles(el) {
      if (!el) return;
      el.classList.remove('gesturing', 'spring-out');
      el.style.transform = '';
      el.style.borderRadius = '';
      el.style.boxShadow = '';
      el.style.opacity = '';
      if (homeEl) {
        homeEl.classList.remove('gesturing');
        homeEl.style.transform = '';
        homeEl.style.filter = '';
      }
    }

    function startGesture(clientX, clientY, target) {
      if (lock && !lock.classList.contains('unlocked')) return;
      if (target && target.closest && target.closest('.cc-vslider, .m-slider, .m-mus-slider, .di-scrub, input, textarea')) return;
      const r = frame.getBoundingClientRect();
      gRelX = clientX - r.left;
      const relY = clientY - r.top;
      gWidth = r.width || 390;
      gHeight = r.height || 844;
      gSx = clientX; gSy = clientY; gLastY = clientY;
      gStartT = performance.now();
      gActive = true; gHoldFired = false;
      clearTimeout(gHoldTimer);

      const activeLayer = topOverlay();
      gTargetLayer = activeLayer;

      // 1. Bottom-edge Swipe Home / Swipe Up & Hold for App Switcher
      if (relY > gHeight - 54 && activeLayer && (activeLayer.id === 'm-app-sheet' || activeLayer.id === 'm-drawer')) {
        gZone = 'edge-bottom';
        activeLayer.classList.add('gesturing');
        return;
      }

      // 2. Left-edge Swipe Back (Left-to-Right)
      if (gRelX < 34 && activeLayer) {
        gZone = 'edge-left';
        activeLayer.classList.add('gesturing');
        if (homeEl) homeEl.classList.add('gesturing');
        return;
      }

      if (!$('#m-cc').classList.contains('hidden')) {
        gZone = 'cc-open';
      } else if (!$('#m-notifs').classList.contains('hidden')) {
        gZone = 'notifs-open';
      } else if (!$('#m-drawer').classList.contains('hidden')) {
        const grid = $('#m-drawer-grid');
        gZone = (!grid || grid.scrollTop <= 2) ? 'drawer-open' : '';
      } else if (relY < 96) {
        gZone = gRelX < gWidth / 2 ? 'top-left' : 'top-right';
      } else if ($('#m-app-sheet').classList.contains('hidden')) {
        gZone = 'home';
      } else {
        gZone = '';
      }
    }

    function moveGesture(clientX, clientY) {
      if (!gActive || !gTargetLayer) return;
      const dx = clientX - gSx;
      const dy = clientY - gSy;

      if (gZone === 'edge-left') {
        const x = Math.max(0, dx);
        const pct = Math.min(1, x / gWidth);
        gTargetLayer.style.transform = `translate3d(${x}px, 0, 0)`;
        gTargetLayer.style.boxShadow = `-14px 0 38px rgba(0,0,0,${(0.45 * (1 - pct)).toFixed(2)})`;
        if (homeEl) {
          const sc = 0.94 + 0.06 * pct;
          const br = 0.78 + 0.22 * pct;
          homeEl.style.transform = `scale(${sc.toFixed(3)})`;
          homeEl.style.filter = `brightness(${br.toFixed(2)})`;
        }
      } else if (gZone === 'edge-bottom') {
        const up = Math.min(0, dy);
        const pct = Math.min(1, -up / 260);
        const sc = 1 - 0.42 * pct;
        const rad = Math.round(44 * pct);
        gTargetLayer.style.transform = `translate3d(${(dx * 0.35).toFixed(1)}px, ${(up * 0.65).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        gTargetLayer.style.borderRadius = rad + 'px';

        // Detect pause/hold after dragging up > 55px to open App Switcher
        if (-up > 55 && Math.abs(clientY - gLastY) < 6 && !gHoldFired) {
          if (!gHoldTimer) {
            gHoldTimer = setTimeout(() => {
              if (!gActive || gZone !== 'edge-bottom') return;
              gHoldFired = true;
              const layer = gTargetLayer;
              resetLayerStyles(layer);
              closeLayer(layer);
              openRecents();
              gActive = false;
            }, 300);
          }
        } else if (Math.abs(clientY - gLastY) >= 6) {
          clearTimeout(gHoldTimer);
          gHoldTimer = 0;
        }
        gLastY = clientY;
      }
    }

    function endGesture(clientX, clientY) {
      clearTimeout(gHoldTimer);
      gHoldTimer = 0;
      if (!gActive || !gZone) { gActive = false; return; }
      gActive = false;
      const dy = clientY - gSy;
      const dx = clientX - gSx;
      const dt = Math.max(16, performance.now() - gStartT);

      if (gZone === 'edge-left' && gTargetLayer) {
        const layer = gTargetLayer;
        layer.classList.remove('gesturing');
        layer.classList.add('spring-out');
        if (homeEl) homeEl.classList.remove('gesturing');
        const velX = dx / dt;
        if (dx > gWidth * 0.35 || (velX > 0.45 && dx > 42)) {
          layer.style.transform = 'translate3d(105%, 0, 0)';
          layer.style.opacity = '0.6';
          if (homeEl) { homeEl.style.transform = ''; homeEl.style.filter = ''; }
          setTimeout(() => { closeLayer(layer); resetLayerStyles(layer); }, 300);
        } else {
          layer.style.transform = 'translate3d(0, 0, 0)';
          layer.style.boxShadow = '';
          if (homeEl) { homeEl.style.transform = ''; homeEl.style.filter = ''; }
          setTimeout(() => resetLayerStyles(layer), 340);
        }
        return;
      }

      if (gZone === 'edge-bottom' && gTargetLayer) {
        const layer = gTargetLayer;
        layer.classList.remove('gesturing');
        layer.classList.add('spring-out');
        const velY = -dy / dt;
        if (dy < -55 || (velY > 0.45 && dy < -28)) {
          layer.style.transform = 'translate3d(0, -140px, 0) scale(0.42)';
          layer.style.borderRadius = '48px';
          layer.style.opacity = '0';
          setTimeout(() => { closeLayer(layer); resetLayerStyles(layer); }, 280);
        } else {
          layer.style.transform = 'translate3d(0, 0, 0) scale(1)';
          layer.style.borderRadius = '';
          setTimeout(() => resetLayerStyles(layer), 340);
        }
        return;
      }

      if (Math.abs(dy) < 42 || Math.abs(dy) < Math.abs(dx)) return;

      if ((gZone === 'top-left' || (gZone === 'home' && gRelX < gWidth / 2)) && dy > 45) {
        renderNotifs();
        openLayer($('#m-notifs'));
      } else if ((gZone === 'top-right' || (gZone === 'home' && gRelX >= gWidth / 2)) && dy > 45) {
        if ($('#cc-media-title')) $('#cc-media-title').textContent = TRACKS[trackIdx].title;
        openLayer($('#m-cc'));
      } else if (gZone === 'cc-open' && dy < -45) {
        closeLayer($('#m-cc'));
      } else if (gZone === 'notifs-open' && dy < -45) {
        closeLayer($('#m-notifs'));
      } else if (gZone === 'home' && dy < -50) {
        openLayer($('#m-drawer'));
      } else if (gZone === 'drawer-open' && dy > 50) {
        closeLayer($('#m-drawer'));
      }
    }

    frame.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      gLastTouch = Date.now();
      startGesture(e.touches[0].clientX, e.touches[0].clientY, e.target);
    }, { passive: true });

    frame.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1 || !gActive) return;
      moveGesture(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    frame.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      gLastTouch = Date.now();
      endGesture(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }, { passive: true });

    frame.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || Date.now() - gLastTouch < 400) return;
      startGesture(e.clientX, e.clientY, e.target);
    }, { passive: true });

    frame.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !gActive) return;
      moveGesture(e.clientX, e.clientY);
    }, { passive: true });

    frame.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch' || Date.now() - gLastTouch < 400) return;
      endGesture(e.clientX, e.clientY);
    }, { passive: true });
  }
})();
