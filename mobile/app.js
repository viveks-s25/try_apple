(function () {
  'use strict';

  const APPS = [
    { id: 'photos', name: 'Photos', color: '#ffffff', svg: '<svg viewBox="0 0 24 24"><g opacity=".92"><ellipse cx="12" cy="6.2" rx="2.3" ry="3.8" fill="#ff3b30"/><ellipse cx="16.1" cy="7.9" rx="2.3" ry="3.8" transform="rotate(45 16.1 7.9)" fill="#ff9500"/><ellipse cx="17.8" cy="12" rx="3.8" ry="2.3" fill="#ffcc00"/><ellipse cx="16.1" cy="16.1" rx="2.3" ry="3.8" transform="rotate(-45 16.1 16.1)" fill="#30d158"/><ellipse cx="12" cy="17.8" rx="2.3" ry="3.8" fill="#32ade6"/><ellipse cx="7.9" cy="16.1" rx="2.3" ry="3.8" transform="rotate(45 7.9 16.1)" fill="#007aff"/><ellipse cx="6.2" cy="12" rx="3.8" ry="2.3" fill="#5856d6"/><ellipse cx="7.9" cy="7.9" rx="2.3" ry="3.8" transform="rotate(-45 7.9 7.9)" fill="#ff2d55"/></g></svg>' },
    { id: 'camera', name: 'Camera', color: 'linear-gradient(180deg,#e5e5ea,#8e8e93)', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.2 8.2h3l1.6-2.2h6.4l1.6 2.2h3a1.8 1.8 0 0 1 1.8 1.8v7.8a1.8 1.8 0 0 1-1.8 1.8H4.2a1.8 1.8 0 0 1-1.8-1.8V10a1.8 1.8 0 0 1 1.8-1.8z" fill="#2c2c2e"/><circle cx="12" cy="13.8" r="3.9" stroke="#d1d1d6" stroke-width="1.3" fill="#1c1c1e"/><circle cx="12" cy="13.8" r="1.7" fill="#3a3a3c"/><circle cx="17.6" cy="10.4" r="0.8" fill="#ffcc00"/></svg>' },
    { id: 'music', name: 'Music', color: '#ffffff', svg: '<svg viewBox="0 0 24 24"><defs><linearGradient id="musG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff5e7e"/><stop offset="100%" stop-color="#fa233b"/></linearGradient></defs><path d="M9.5 17.5V6.6l9.8-2.2v10.6h-2V7.2l-5.8 1.3v9H9.5z" fill="url(#musG)"/><circle cx="7.5" cy="17.5" r="2.6" fill="url(#musG)"/><circle cx="17.3" cy="15" r="2.6" fill="url(#musG)"/></svg>' },
    { id: 'maps', name: 'Maps', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3.5" width="18" height="17" rx="4" fill="#d8f3dc"/><path d="M3 15.5l6.5-4.5 5 3.5L21 9" stroke="#ffd60a" stroke-width="3.2" stroke-linecap="round"/><path d="M9 3.5v17" stroke="#0a84ff" stroke-width="2.6"/><circle cx="14.5" cy="11" r="3.4" fill="#007aff" stroke="#fff" stroke-width="1.5"/></svg>' },
    { id: 'notes', name: 'Notes', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="17" height="17" rx="3.2" fill="#fff" stroke="#d1d1d6" stroke-width="1"/><path d="M3.5 6.7a3.2 3.2 0 0 1 3.2-3.2h10.6a3.2 3.2 0 0 1 3.2 3.2V8.5h-17V6.7z" fill="#ffcc00"/><path d="M6.2 12h11.6M6.2 15.2h11.6M6.2 18.2h8.2" stroke="#c7c7cc" stroke-width="1.3" stroke-linecap="round"/></svg>' },
    { id: 'clock', name: 'Clock', color: '#1c1c1e', svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.6" fill="#ffffff"/><path d="M12 6.2V12l3.8 2.2" stroke="#1c1c1e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12l-1.8 4.4" stroke="#ff9500" stroke-width="1.1" stroke-linecap="round"/><circle cx="12" cy="12" r="1.1" fill="#1c1c1e"/></svg>' },
    { id: 'calc', name: 'Calculator', color: 'linear-gradient(180deg,#e5e5ea,#c7c7cc)', svg: '<svg viewBox="0 0 24 24"><rect x="5.2" y="3" width="13.6" height="18" rx="3" fill="#2c2c2e"/><rect x="7" y="4.8" width="10" height="3.2" rx="1" fill="#8e8e93"/><circle cx="8.4" cy="10.8" r="1.15" fill="#fff"/><circle cx="12" cy="10.8" r="1.15" fill="#fff"/><circle cx="15.6" cy="10.8" r="1.15" fill="#ff9f0a"/><circle cx="8.4" cy="14.1" r="1.15" fill="#fff"/><circle cx="12" cy="14.1" r="1.15" fill="#fff"/><circle cx="15.6" cy="14.1" r="1.15" fill="#ff9f0a"/><circle cx="8.4" cy="17.4" r="1.15" fill="#fff"/><circle cx="12" cy="17.4" r="1.15" fill="#fff"/><rect x="14.4" y="16.2" width="2.4" height="2.4" rx="1.1" fill="#ff9f0a"/></svg>' },
    { id: 'files', name: 'Files', color: '#ffffff', svg: '<svg viewBox="0 0 24 24"><defs><linearGradient id="filG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5ac8fa"/><stop offset="100%" stop-color="#007aff"/></linearGradient></defs><path d="M3 6.8A2.3 2.3 0 0 1 5.3 4.5h3.7l2 2h7.7A2.3 2.3 0 0 1 21 8.8v8.4a2.3 2.3 0 0 1-2.3 2.3H5.3A2.3 2.3 0 0 1 3 17.2V6.8z" fill="url(#filG)"/><path d="M3 9.2h18" stroke="rgba(255,255,255,0.45)" stroke-width="1"/></svg>' }
  ];

  const ALL_APPS = [
    ...APPS,
    { id: 'phone', name: 'Phone', color: 'linear-gradient(180deg,#5cf076,#24c44d)', svg: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.1.36 2.3.56 3.6.56a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.56 3.6a1 1 0 0 1-.25 1l-2.2 2.2z"/></svg>' },
    { id: 'safari', name: 'Safari', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#007aff"/><path d="M12 3.2v1.6M12 19.2v1.6M3.2 12h1.6M19.2 12h1.6M5.8 5.8l1.1 1.1M17.1 17.1l1.1 1.1M18.2 5.8l-1.1 1.1M6.9 17.1l-1.1 1.1" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><polygon points="16.4 7.6 13.5 13.5 10.5 10.5" fill="#ff3b30"/><polygon points="7.6 16.4 10.5 10.5 13.5 13.5" fill="#ffffff"/></svg>' },
    { id: 'messages', name: 'Messages', color: 'linear-gradient(180deg,#5cf076,#24c44d)', svg: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3.5C6.8 3.5 2.5 7 2.5 11.4c0 2.4 1.2 4.5 3.2 6l-1.3 3.4 3.8-1.5c1.2.4 2.5.6 3.8.6 5.2 0 9.5-3.6 9.5-8.5S17.2 3.5 12 3.5z"/></svg>' },
    { id: 'settings', name: 'Settings', color: 'linear-gradient(180deg,#d1d1d6,#8e8e93)', svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.2" stroke="#2c2c2e" stroke-width="2.1" stroke-dasharray="2.4 1.6"/><circle cx="12" cy="12" r="5.5" stroke="#3a3a3c" stroke-width="1.5"/><circle cx="12" cy="12" r="2.2" fill="#2c2c2e"/><path d="M12 6.5v3M12 14.5v3M6.5 12h3M14.5 12h3" stroke="#2c2c2e" stroke-width="1.5" stroke-linecap="round"/></svg>' }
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
    if (!island) return;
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
    const island = $('#dynamic-island');
    if (island && island.classList.contains('expanded')) return;
    const item = LOOP_NOTIFS[loopIdx % LOOP_NOTIFS.length];
    loopIdx += 1;
    notifications.unshift({ title: item.title, time: 'now', body: item.body });
    if (notifications.length > 8) notifications.pop();
    showDynamicNotif(item.title, item.body, item.icon);
  }, 15000);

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
  let faceAnimData = null;

  fetch('./face-unlock.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d) faceAnimData = d; })
    .catch(() => {});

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

  function renderFallbackFaceSvg(diLot, andUnlock) {
    diLot.innerHTML = '<svg class="fid-fallback-svg" viewBox="0 0 120 120" fill="none"><circle class="fid-fb-ring" cx="60" cy="60" r="44" stroke="#a6f897" stroke-width="5" stroke-opacity="0.28"/><circle class="fid-fb-ring" cx="60" cy="60" r="34" stroke="#a6f897" stroke-width="4.5"/><path class="fid-fb-tick" d="M44 61l11 11 22-24" stroke="#a6f897" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    setTimeout(() => finishFaceId(andUnlock), 1250);
  }

  function runFaceId(andUnlock) {
    if (faceVerified) { if (andUnlock) unlock(); return; }
    if (faceAnimRunning) return;
    faceAnimRunning = true;
    if (fidPill) fidPill.classList.add('scanning');
    if (fidTxt) fidTxt.textContent = 'Scanning…';

    const diEl = $('#dynamic-island');
    const diLot = $('#di-lottie');
    if (diEl && diLot) {
      diEl.classList.remove('expanded', 'notif-mode');
      diEl.classList.add('faceid-anim');
      diLot.classList.remove('hidden');
      diLot.innerHTML = '';

      if (window.lottie && faceAnimData) {
        faceLottieInst = window.lottie.loadAnimation({
          container: diLot,
          renderer: 'svg',
          loop: false,
          autoplay: true,
          initialSegment: [15, 132],
          animationData: JSON.parse(JSON.stringify(faceAnimData))
        });
        faceLottieInst.setSpeed(1.35);
        const fallback = setTimeout(() => finishFaceId(andUnlock), 1900);
        faceLottieInst.addEventListener('complete', () => {
          clearTimeout(fallback);
          setTimeout(() => finishFaceId(andUnlock), 220);
        });
      } else if (window.lottie) {
        fetch('./face-unlock.json')
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (!d || !faceAnimRunning) { renderFallbackFaceSvg(diLot, andUnlock); return; }
            faceAnimData = d;
            faceLottieInst = window.lottie.loadAnimation({
              container: diLot,
              renderer: 'svg',
              loop: false,
              autoplay: true,
              initialSegment: [15, 132],
              animationData: JSON.parse(JSON.stringify(d))
            });
            faceLottieInst.setSpeed(1.35);
            const fallback = setTimeout(() => finishFaceId(andUnlock), 1900);
            faceLottieInst.addEventListener('complete', () => {
              clearTimeout(fallback);
              setTimeout(() => finishFaceId(andUnlock), 220);
            });
          })
          .catch(() => renderFallbackFaceSvg(diLot, andUnlock));
      } else {
        renderFallbackFaceSvg(diLot, andUnlock);
      }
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
  document.addEventListener('input', (e) => { if (e.target.matches('.m-slider')) syncSlider(e.target); });

  let slidingEl = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.matches && e.target.matches('.m-slider')) {
      slidingEl = e.target; slidingEl.classList.add('sliding');
    }
  }, { passive: true });
  document.addEventListener('touchstart', (e) => {
    if (e.target && e.target.matches && e.target.matches('.m-slider')) {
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
    }
    body.innerHTML = '';
    tabSlot.innerHTML = '';
    tabSlot.classList.add('hidden');

    if (id === 'settings') {
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const curStyle = $('#m-home') ? $('#m-home').getAttribute('data-icon-style') : 'default';
      const card1 = document.createElement('div');
      card1.className = 'm-glass-card m-playground-card';
      card1.innerHTML = `<div class="mp-row"><strong>Vivek</strong><span class="mp-hint">Apple Account · iCloud+</span></div>`;
      body.appendChild(card1);

      const card2 = document.createElement('div');
      card2.className = 'm-glass-card m-playground-card';
      card2.innerHTML = `
        <div class="mp-label">Connectivity</div>
        <div class="mp-row"><span>Airplane Mode</span><label class="m-switch"><input type="checkbox" id="set-air" ${connState.air ? 'checked' : ''}><span class="m-switch-track"></span></label></div>
        <div class="mp-row"><span>Wi-Fi</span><label class="m-switch"><input type="checkbox" id="set-wifi" ${connState.wifi ? 'checked' : ''}><span class="m-switch-track"></span></label></div>
        <div class="mp-row"><span>Cellular Data</span><label class="m-switch"><input type="checkbox" id="set-cell" ${connState.cell ? 'checked' : ''}><span class="m-switch-track"></span></label></div>
        <div class="mp-row"><span>Bluetooth</span><label class="m-switch"><input type="checkbox" id="set-bt" ${connState.bt ? 'checked' : ''}><span class="m-switch-track"></span></label></div>
        <div class="mp-row"><span>Personal Hotspot</span><label class="m-switch"><input type="checkbox" id="set-hot" ${connState.hot ? 'checked' : ''}><span class="m-switch-track"></span></label></div>
      `;
      body.appendChild(card2);
      card2.querySelector('#set-air').addEventListener('change', (e) => setConnectivity('air', e.target.checked));
      card2.querySelector('#set-wifi').addEventListener('change', (e) => setConnectivity('wifi', e.target.checked));
      card2.querySelector('#set-cell').addEventListener('change', (e) => setConnectivity('cell', e.target.checked));
      card2.querySelector('#set-bt').addEventListener('change', (e) => setConnectivity('bt', e.target.checked));
      card2.querySelector('#set-hot').addEventListener('change', (e) => setConnectivity('hot', e.target.checked));

      const card3 = document.createElement('div');
      card3.className = 'm-glass-card m-playground-card';
      card3.innerHTML = `
        <div class="mp-label">Display &amp; Appearance</div>
        <div class="mp-row"><span>Dark Appearance</span><label class="m-switch"><input type="checkbox" id="set-dark" ${isDark ? 'checked' : ''}><span class="m-switch-track"></span></label></div>
        <div class="mp-row"><span>True Tone</span><label class="m-switch"><input type="checkbox" checked><span class="m-switch-track"></span></label></div>
        <div class="mp-row"><span>Brightness</span><span id="set-br-val">85%</span></div>
        <input type="range" class="m-slider" id="set-bright" min="30" max="100" value="85">
        <div class="mp-label" style="margin-top:4px;">Icon Style</div>
        <div id="set-icon-seg"></div>
        <div class="mp-label" style="margin-top:4px;">Accent Color</div>
        <div class="m-accent-dots">
          <button type="button" class="m-dot active" data-accent="#0a84ff" style="--dot:#0a84ff"></button>
          <button type="button" class="m-dot" data-accent="#30d158" style="--dot:#30d158"></button>
          <button type="button" class="m-dot" data-accent="#bf5af2" style="--dot:#bf5af2"></button>
          <button type="button" class="m-dot" data-accent="#ff9f0a" style="--dot:#ff9f0a"></button>
          <button type="button" class="m-dot" data-accent="#ff375f" style="--dot:#ff375f"></button>
        </div>
      `;
      body.appendChild(card3);
      card3.querySelector('#set-dark').addEventListener('change', (e) => {
        document.documentElement.setAttribute('data-theme', e.target.checked ? 'dark' : 'light');
        if ($('#cc-dark')) $('#cc-dark').checked = e.target.checked;
      });
      attachSegmented(card3.querySelector('#set-icon-seg'), [
        { value: 'default', label: 'Default' },
        { value: 'dark', label: 'Dark' },
        { value: 'clear', label: 'Clear' },
        { value: 'tinted', label: 'Tinted' }
      ], curStyle, (v) => { if ($('#m-home')) $('#m-home').setAttribute('data-icon-style', v); });
      const sb = card3.querySelector('#set-bright');
      syncSlider(sb);
      sb.addEventListener('input', (e) => {
        card3.querySelector('#set-br-val').textContent = e.target.value + '%';
        document.documentElement.style.setProperty('--brightness', (e.target.value / 100).toFixed(2));
      });
      card3.querySelectorAll('.m-dot').forEach(d => d.addEventListener('click', () => {
        card3.querySelectorAll('.m-dot').forEach(x => x.classList.toggle('active', x === d));
        document.documentElement.style.setProperty('--accent', d.dataset.accent);
      }));

      const card4 = document.createElement('div');
      card4.className = 'm-glass-card m-playground-card';
      card4.innerHTML = `
        <div class="mp-label">Sound &amp; About</div>
        <div class="mp-row"><span>System Haptics</span><label class="m-switch"><input type="checkbox" checked><span class="m-switch-track"></span></label></div>
        <div class="mp-row"><span>Software</span><span class="mp-hint">VOS Mobile 2.0</span></div>
        <div class="mp-row"><span>Battery Health</span><span class="mp-hint">100% · 87% Charged</span></div>
      `;
      body.appendChild(card4);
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
      const card = document.createElement('div');
      card.className = 'm-glass-card m-playground-card';
      function renderMusicCard() {
        const tr = TRACKS[trackIdx];
        card.innerHTML = `
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="di-art-lg" style="width:56px;height:56px;border-radius:14px;"></div>
            <div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:15px;">${tr.title}</div><div class="mp-hint">${tr.artist}</div></div>
          </div>
          <input type="range" class="m-slider" id="mus-scrub" min="0" max="100" value="${Math.round(progress)}">
          <div class="mp-row" style="font-size:11px;opacity:.7;"><span>${fmtSec((progress/100)*tr.dur)}</span><span>${fmtSec(tr.dur)}</span></div>
          <div class="mp-btn-row" style="justify-content:center;gap:14px;">
            <button type="button" class="m-btn" id="mus-prev">⏮</button>
            <button type="button" class="m-btn m-btn-filled" id="mus-play">${playing ? 'Pause' : 'Play'}</button>
            <button type="button" class="m-btn" id="mus-next">⏭</button>
          </div>
        `;
        syncSlider(card.querySelector('#mus-scrub'));
        card.querySelector('#mus-scrub').addEventListener('input', (e) => { progress = parseFloat(e.target.value); renderTrack(); });
        card.querySelector('#mus-prev').addEventListener('click', () => { trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length; progress = 0; renderTrack(); renderMusicCard(); renderQueue(); });
        card.querySelector('#mus-next').addEventListener('click', () => { trackIdx = (trackIdx + 1) % TRACKS.length; progress = 0; renderTrack(); renderMusicCard(); renderQueue(); });
        card.querySelector('#mus-play').addEventListener('click', (e) => {
          playing = !playing;
          e.target.textContent = playing ? 'Pause' : 'Play';
          if (di) di.classList.toggle('paused', !playing);
        });
      }
      body.appendChild(card);
      renderMusicCard();

      const qWrap = document.createElement('div');
      qWrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
      function renderQueue() {
        qWrap.innerHTML = '<div class="mp-label" style="margin-top:4px;">Up Next</div>';
        TRACKS.forEach((tr, idx) => {
          const row = document.createElement('div');
          row.className = 'm-track-row' + (idx === trackIdx ? ' active' : '');
          row.innerHTML = `<span class="di-art" style="width:32px;height:32px;border-radius:8px;"></span><div style="flex:1"><div style="font-weight:600;font-size:13px;">${tr.title}</div><div class="mp-hint">${tr.artist}</div></div><span class="mp-hint">${fmtSec(tr.dur)}</span>`;
          row.addEventListener('click', () => { trackIdx = idx; progress = 0; playing = true; renderTrack(); renderMusicCard(); renderQueue(); });
          qWrap.appendChild(row);
        });
      }
      renderQueue();
      body.appendChild(qWrap);

      attachTabBar(tabSlot, [
        { value: 'home', label: 'Listen Now', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>' },
        { value: 'browse', label: 'Browse', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg>' },
        { value: 'library', label: 'Library', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></svg>' }
      ], 'home', (v) => showToast('Music: ' + v, 'Music', '🎵'));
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
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px;flex:1;';
      wrap.innerHTML = `
        <div class="m-cam-top">
          <span class="m-cam-heif">HEIF</span>
          <div class="m-pill-group">
            <button type="button" class="m-icon-pill" id="cam-flash" title="Flash">⚡</button>
            <button type="button" class="m-icon-pill active" id="cam-grid-btn" title="Grid">⊞</button>
          </div>
        </div>
        <div class="m-cam-view" style="justify-content:flex-end;">
          <div class="m-cam-flash"></div>
          <div class="m-cam-grid-lines on"></div>
          <div class="m-cam-zoom-row" style="z-index:2;">
            <button type="button" class="m-cam-z" data-z="0.5">.5</button>
            <button type="button" class="m-cam-z active" data-z="1">1×</button>
            <button type="button" class="m-cam-z" data-z="2">2</button>
          </div>
        </div>
        <div class="m-cam-bottom">
          <div class="m-cam-controls">
            <div class="m-cam-thumb" id="cam-thumb" style="border-radius:50%;"></div>
            <button type="button" class="m-shutter" aria-label="Shutter"><span></span></button>
            <button type="button" class="m-btn" id="cam-flip" style="width:42px;height:42px;padding:0;display:grid;place-items:center;">↻</button>
          </div>
          <div id="cam-mode-seg" style="width:180px;"></div>
        </div>
      `;
      body.appendChild(wrap);
      const view = wrap.querySelector('.m-cam-view');
      wrap.querySelector('#cam-flash').addEventListener('click', (e) => {
        flashOn = !flashOn; e.currentTarget.classList.toggle('active', flashOn);
      });
      wrap.querySelector('#cam-grid-btn').addEventListener('click', (e) => {
        gridOn = !gridOn;
        e.currentTarget.classList.toggle('active', gridOn);
        view.querySelector('.m-cam-grid-lines').classList.toggle('on', gridOn);
      });
      wrap.querySelectorAll('.m-cam-z').forEach(z => z.addEventListener('click', () => {
        wrap.querySelectorAll('.m-cam-z').forEach(x => x.classList.toggle('active', x === z));
        view.style.transform = `scale(${z.dataset.z === '2' ? 1.06 : z.dataset.z === '0.5' ? 0.96 : 1})`;
      }));
      wrap.querySelector('#cam-flip').addEventListener('click', () => {
        frontCam = !frontCam;
        view.style.background = frontCam
          ? 'radial-gradient(circle at 60% 30%, rgba(110,190,255,0.5), rgba(24,28,48,0.88))'
          : 'radial-gradient(circle at 40% 35%, rgba(255,190,120,0.45), rgba(30,40,70,0.85))';
      });
      attachSegmented(wrap.querySelector('#cam-mode-seg'), [
        { value: 'video', label: 'VIDEO' },
        { value: 'photo', label: 'PHOTO' }
      ], 'photo');
      wrap.querySelector('.m-shutter').addEventListener('click', () => {
        const fl = view.querySelector('.m-cam-flash');
        fl.classList.add('on');
        setTimeout(() => fl.classList.remove('on'), 140);
        wrap.querySelector('#cam-thumb').style.background = view.style.background || 'linear-gradient(135deg,#ff9f0a,#0a84ff)';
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
      const items = [
        { name: 'Desktop', meta: '12 items' },
        { name: 'Documents', meta: '8 items' },
        { name: 'Downloads', meta: '4 items' },
        { name: 'VOS_Specs.pdf', meta: '2.4 MB' }
      ];
      items.forEach(f => {
        const row = document.createElement('div');
        row.className = 'm-file-row';
        row.innerHTML = `<span style="font-size:20px;">📁</span><div style="flex:1"><div style="font-weight:600;font-size:13.5px;">${f.name}</div><div class="mp-hint">${f.meta}</div></div><span style="opacity:.5">›</span>`;
        row.addEventListener('click', () => showToast('Opened ' + f.name));
        body.appendChild(row);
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

  if ($('#cc-air-btn')) $('#cc-air-btn').addEventListener('click', () => setConnectivity('air'));
  if ($('#cc-wifi-btn')) $('#cc-wifi-btn').addEventListener('click', () => setConnectivity('wifi'));
  if ($('#cc-airdrop-btn')) $('#cc-airdrop-btn').addEventListener('click', () => setConnectivity('airdrop'));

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

  if ($('#cc-rot-btn')) $('#cc-rot-btn').addEventListener('click', (e) => e.currentTarget.classList.toggle('active-green'));
  if ($('#cc-silent-btn')) $('#cc-silent-btn').addEventListener('click', (e) => e.currentTarget.classList.toggle('active-red'));
  if ($('#cc-dark-btn')) $('#cc-dark-btn').addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    if ($('#cc-dark-lbl')) $('#cc-dark-lbl').textContent = next === 'dark' ? 'Dark Mode' : 'Light Mode';
  });

  // Media card controls
  if ($('#cc-play')) $('#cc-play').addEventListener('click', (e) => {
    playing = !playing;
    e.currentTarget.textContent = playing ? '❚❚' : '▶';
    if (di) di.classList.toggle('paused', !playing);
  });
  if ($('#cc-prev')) $('#cc-prev').addEventListener('click', () => {
    trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length; progress = 0; renderTrack();
    if ($('#cc-media-title')) $('#cc-media-title').textContent = TRACKS[trackIdx].title;
  });
  if ($('#cc-next')) $('#cc-next').addEventListener('click', () => {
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
  if ($('#cc-flash-btn')) $('#cc-flash-btn').addEventListener('click', (e) => e.currentTarget.classList.toggle('active-white'));
  if ($('#cc-timer-btn')) $('#cc-timer-btn').addEventListener('click', () => { closeLayer($('#m-cc')); openApp('clock'); });
  if ($('#cc-calc-btn')) $('#cc-calc-btn').addEventListener('click', () => { closeLayer($('#m-cc')); openApp('calc'); });
  if ($('#cc-cam-btn')) $('#cc-cam-btn').addEventListener('click', () => { closeLayer($('#m-cc')); openApp('camera'); });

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
    wrap.innerHTML = recents.length ? '' : '<div class="mp-hint" style="text-align:center;padding:24px;">No recent apps</div>';
    recents.forEach(name => {
      const card = document.createElement('div');
      card.className = 'm-recent-card';
      card.innerHTML = `<span>${name}</span><button type="button" class="m-btn">Open</button>`;
      card.querySelector('button').addEventListener('click', () => openApp(name.toLowerCase()));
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

  /* ---------- Global Touch & Mouse Gestures ---------- */
  const frame = $('#phone-frame');
  if (frame) {
    let gSx = 0, gSy = 0, gRelX = 0, gWidth = 390, gActive = false, gZone = '', gLastTouch = 0;

    function startGesture(clientX, clientY, target) {
      if (lock && !lock.classList.contains('unlocked')) return;
      if (target && target.closest && target.closest('.cc-vslider, .m-slider, .di-scrub, input, textarea')) return;
      const r = frame.getBoundingClientRect();
      gRelX = clientX - r.left;
      const relY = clientY - r.top;
      gWidth = r.width || 390;
      gSx = clientX; gSy = clientY; gActive = true;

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

    function endGesture(clientX, clientY) {
      if (!gActive || !gZone) { gActive = false; return; }
      gActive = false;
      const dy = clientY - gSy;
      const dx = clientX - gSx;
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

    frame.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      gLastTouch = Date.now();
      endGesture(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }, { passive: true });

    frame.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || Date.now() - gLastTouch < 400) return;
      startGesture(e.clientX, e.clientY, e.target);
    }, { passive: true });

    frame.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch' || Date.now() - gLastTouch < 400) return;
      endGesture(e.clientX, e.clientY);
    }, { passive: true });
  }
})();
