/* ============================================================
   VOS — Liquid Glass Optical & Spring Physics Engine (60/120fps)
   ------------------------------------------------------------
   GPU-first implementation of Apple macOS Tahoe / glisse physics:
     1. Zero-layout-thrash parabolic Dock magnification (cached rects).
     2. Interactive Liquid Glass Switches (droplet lift + drag).
     3. Spring press & overshoot release (--lg-press-stretch).
     4. Gliding Segmented Controls & TabBar with pointer scrub.
     5. Liquid Glass Sliders & Window Drag Lift.
     6. Optional draggable <Glass> Lens (on-demand lightweight dome).
   Respects VOS.reducedMotion() and html[data-transparency="off"].
   ============================================================ */
(function () {
  'use strict';

  const SPRING_CURVE = 'cubic-bezier(0.3, 1.4, 0.5, 1)';
  const LIFT_ALPHA = 0.22;

  function isReducedMotion() {
    if (window.VOS && typeof VOS.reducedMotion === 'function' && VOS.reducedMotion()) return true;
    return document.documentElement.getAttribute('data-motion') === 'off';
  }

  /* ============================================================
     1. Lightweight On-Demand Dome Filter (only for <Glass> Lens)
     ============================================================ */
  function ensureDomeFilter() {
    if (document.getElementById('vos-lg-filters')) return;
    try {
      const ua = navigator.userAgent || '';
      if (!/Chrome\/|Chromium\/|Edg\//.test(ua)) return;
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = ctx.createImageData(size, size);
      const d = img.data;
      const half = size / 2;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const px = (x + 0.5 - half) / half;
          const py = (y + 0.5 - half) / half;
          const r = Math.hypot(px, py);
          let nx = 0;
          let ny = 0;
          if (r > 0.001 && r <= 1) {
            const strength = Math.sin(r * Math.PI * 0.5) * r;
            nx = (px / r) * strength;
            ny = (py / r) * strength;
          }
          const idx = (y * size + x) * 4;
          d[idx] = Math.round(128 + nx * 127);
          d[idx + 1] = Math.round(128 + ny * 127);
          d[idx + 2] = 128;
          d[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const mapUrl = canvas.toDataURL('image/png');

      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.id = 'vos-lg-filters';
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;opacity:0;z-index:-1;';
      svg.innerHTML = `
        <defs>
          <filter id="vos-lg-dome" x="-10%" y="-10%" width="120%" height="120%">
            <feImage href="${mapUrl}" result="map" preserveAspectRatio="none" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="14" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>`;
      document.body.appendChild(svg);
      document.documentElement.classList.add('lg-svg-refraction');
    } catch (e) { /* fallback to CSS blur */ }
  }

  /* ============================================================
     2. Liquid Glass Press & Lift (Buttons, Pills, Tiles, Windows)
     ============================================================ */
  const PRESS_SELECTOR = [
    '.btn',
    '.vos-btn',
    '.lock-pill',
    '.lock-submit',
    '.cc-tile',
    '.menu-bar-btn',
    '.menu-bar-icon',
    '.tray-item',
    '.power-tile',
    '.start-app-item',
    '.lp-item'
  ].join(',');

  function initPressAndLift() {
    let heldEl = null;
    let heldWindow = null;

    document.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const t = e.target;
      if (!t || !t.closest) return;

      const tb = t.closest('.window .title-bar');
      if (tb && !t.closest('button')) {
        const win = tb.closest('.window');
        if (win) {
          heldWindow = win;
          win.classList.add('lg-window-held');
        }
      }

      const btn = t.closest(PRESS_SELECTOR);
      if (btn && !btn.disabled) {
        heldEl = btn;
        btn.classList.add('lg-held');
      }
    }, { passive: true });

    const release = () => {
      if (heldEl) {
        heldEl.classList.remove('lg-held');
        heldEl = null;
      }
      if (heldWindow) {
        heldWindow.classList.remove('lg-window-held');
        heldWindow = null;
      }
    };

    window.addEventListener('pointerup', release, { passive: true });
    window.addEventListener('pointercancel', release, { passive: true });
    window.addEventListener('blur', release, { passive: true });
  }

  /* ============================================================
     3. Liquid Glass Switch (droplet lift + horizontal drag)
     ============================================================ */
  function initLiquidSwitches() {
    let activeSwitch = null;
    let inputEl = null;
    let startX = 0;
    let startChecked = false;
    let dragged = false;
    let trackWidth = 0;

    document.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const sw = e.target && e.target.closest ? e.target.closest('.toggle-switch') : null;
      if (!sw) return;
      const inp = sw.querySelector('input[type="checkbox"]');
      if (!inp || inp.disabled) return;

      activeSwitch = sw;
      inputEl = inp;
      startX = e.clientX;
      startChecked = inp.checked;
      dragged = false;
      trackWidth = sw.offsetWidth || 40;
      sw.classList.add('lg-switch-held');
    }, { passive: true });

    document.addEventListener('pointermove', (e) => {
      if (!activeSwitch || !inputEl) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) dragged = true;
      if (!dragged) return;

      const travel = Math.max(12, trackWidth - 22);
      const base = startChecked ? travel : 0;
      const clamped = Math.max(-2, Math.min(travel + 2, base + dx));
      activeSwitch.style.setProperty('--lg-thumb-x', clamped.toFixed(1) + 'px');
      activeSwitch.classList.add('lg-switch-dragging');
    }, { passive: true });

    const finishSwitch = (e) => {
      if (!activeSwitch || !inputEl) return;
      const sw = activeSwitch;
      const inp = inputEl;
      const wasDragged = dragged;
      const dx = e && typeof e.clientX === 'number' ? e.clientX - startX : 0;

      sw.classList.remove('lg-switch-held', 'lg-switch-dragging');
      sw.style.removeProperty('--lg-thumb-x');

      if (wasDragged) {
        const shouldCheck = startChecked ? dx > -8 : dx > 8;
        if (inp.checked !== shouldCheck) {
          inp.checked = shouldCheck;
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const preventClick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        sw.addEventListener('click', preventClick, { capture: true, once: true });
        setTimeout(() => sw.removeEventListener('click', preventClick, { capture: true }), 80);
      }

      activeSwitch = null;
      inputEl = null;
      dragged = false;
    };

    window.addEventListener('pointerup', finishSwitch, { passive: true });
    window.addEventListener('pointercancel', finishSwitch, { passive: true });
  }

  /* ============================================================
     4. Zero-Layout-Thrash Parabolic Dock Magnification
     ============================================================ */
  function initDockMagnification() {
    const taskbar = document.getElementById('taskbar');
    if (!taskbar) return;

    let pointerX = null;
    let rafId = 0;
    let cachedIcons = []; // [{ el, cx, scale }]

    const RADIUS = 110;
    const MAX_SCALE = 1.30;
    const MAX_LIFT = 9;

    function measureIcons() {
      const els = taskbar.querySelectorAll('.taskbar-icon');
      cachedIcons = [];
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        const r = el.getBoundingClientRect();
        if (r.width > 0) {
          cachedIcons.push({ el, cx: r.left + r.width / 2, scale: 1 });
        }
      }
    }

    function renderFrame() {
      rafId = 0;
      if (isReducedMotion()) {
        for (let i = 0; i < cachedIcons.length; i++) {
          cachedIcons[i].el.style.removeProperty('--dock-scale');
          cachedIcons[i].el.style.removeProperty('--dock-lift');
        }
        return;
      }

      let needsMore = false;
      for (let i = 0; i < cachedIcons.length; i++) {
        const item = cachedIcons[i];
        let targetScale = 1;
        if (pointerX !== null) {
          const dist = Math.abs(pointerX - item.cx);
          if (dist < RADIUS) {
            const norm = Math.cos((dist / RADIUS) * (Math.PI / 2));
            targetScale = 1 + (MAX_SCALE - 1) * (norm * norm);
          }
        }

        const prev = item.scale;
        const next = Math.abs(targetScale - prev) < 0.004
          ? targetScale
          : prev + (targetScale - prev) * 0.24;

        item.scale = next;
        if (next !== targetScale) needsMore = true;

        const progress = (next - 1) / (MAX_SCALE - 1);
        const lift = Math.max(0, progress * MAX_LIFT);
        item.el.style.setProperty('--dock-scale', next.toFixed(3));
        item.el.style.setProperty('--dock-lift', (-lift).toFixed(1) + 'px');
      }

      if (needsMore) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    function schedule() {
      if (!rafId) rafId = requestAnimationFrame(renderFrame);
    }

    taskbar.addEventListener('pointerenter', () => {
      if (!isReducedMotion()) measureIcons();
    }, { passive: true });

    taskbar.addEventListener('pointermove', (e) => {
      if (isReducedMotion()) return;
      if (!cachedIcons.length) measureIcons();
      pointerX = e.clientX;
      schedule();
    }, { passive: true });

    taskbar.addEventListener('pointerleave', () => {
      pointerX = null;
      schedule();
    }, { passive: true });
  }

  /* ============================================================
     5. Gliding Liquid Glass Segmented Controls (.seg, .saf-tabs)
     ============================================================ */
  function syncSegIndicator(seg, immediate) {
    if (!seg) return;
    let ind = seg.querySelector(':scope > .lg-seg-indicator');
    const active = seg.querySelector('.seg-btn.active, .saf-tab.active');
    if (!active) {
      if (ind) ind.style.opacity = '0';
      return;
    }
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'lg-seg-indicator';
      ind.setAttribute('aria-hidden', 'true');
      seg.insertBefore(ind, seg.firstChild);
    }
    const left = active.offsetLeft;
    const width = active.offsetWidth;
    if (!width) return;
    if (immediate || isReducedMotion()) {
      ind.style.transition = 'none';
      ind.style.opacity = '1';
      ind.style.width = width + 'px';
      ind.style.transform = 'translateX(' + left + 'px)';
      void ind.offsetWidth;
      ind.style.transition = '';
    } else {
      ind.style.opacity = '1';
      ind.style.width = width + 'px';
      ind.style.transform = 'translateX(' + left + 'px)';
    }
  }

  function initSegmentedControls() {
    document.querySelectorAll('.seg, .saf-tabs').forEach(seg => syncSegIndicator(seg, true));

    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.seg-btn, .saf-tab') : null;
      if (!btn) return;
      const seg = btn.closest('.seg, .saf-tabs');
      if (seg) requestAnimationFrame(() => syncSegIndicator(seg, false));
    });

    document.addEventListener('pointerdown', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.seg-btn') : null;
      if (!btn) return;
      const seg = btn.closest('.seg');
      const ind = seg && seg.querySelector(':scope > .lg-seg-indicator');
      if (ind) ind.classList.add('lg-held');
    }, { passive: true });

    const releaseSeg = () => {
      document.querySelectorAll('.lg-seg-indicator.lg-held').forEach(el => el.classList.remove('lg-held'));
    };
    window.addEventListener('pointerup', releaseSeg, { passive: true });
    window.addEventListener('pointercancel', releaseSeg, { passive: true });
  }

  /* ============================================================
     6. Liquid Glass Sliders (.cc-slider & .app input[type="range"])
     ============================================================ */
  function updateSliderProgress(input) {
    if (!input) return;
    const min = parseFloat(input.min || '0');
    const max = parseFloat(input.max || '100');
    const val = parseFloat(input.value || '0');
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--range', Math.max(0, Math.min(100, pct)).toFixed(1) + '%');
  }

  function initLiquidSliders() {
    document.querySelectorAll('.cc-slider, .app input[type="range"]').forEach(updateSliderProgress);

    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t && t.matches && t.matches('input[type="range"]')) {
        updateSliderProgress(t);
      }
    });

    let activeSlider = null;
    document.addEventListener('pointerdown', (e) => {
      const t = e.target;
      if (t && t.matches && t.matches('input[type="range"]')) {
        activeSlider = t;
        t.classList.add('lg-slider-held');
        updateSliderProgress(t);
      }
    }, { passive: true });

    const releaseSlider = () => {
      if (activeSlider) {
        activeSlider.classList.remove('lg-slider-held');
        activeSlider = null;
      }
    };
    window.addEventListener('pointerup', releaseSlider, { passive: true });
    window.addEventListener('pointercancel', releaseSlider, { passive: true });
  }

  /* ============================================================
     7. Interactive glisse <Glass> Lens (on-demand magnifying dome)
     ============================================================ */
  let activeLensEl = null;

  function kept(lens, to, now) {
    const stage = lens.offsetParent || document.body;
    const box = lens.getBoundingClientRect();
    const room = stage.getBoundingClientRect();
    const spare = 2 + 0.04 * lens.offsetWidth;
    const within = (by, least, most) =>
      Math.min(Math.max(by, Math.min(least, most)), Math.max(least, most));
    return {
      x: now.x + within(to.x - now.x, room.left + spare - box.left, room.right - spare - box.right),
      y: now.y + within(to.y - now.y, room.top + spare - box.top, room.bottom - spare - box.bottom)
    };
  }

  function createLens(opts) {
    ensureDomeFilter();
    if (activeLensEl && document.body.contains(activeLensEl)) {
      activeLensEl.focus();
      return activeLensEl;
    }
    opts = opts || {};
    const size = opts.size || 156;
    const stage = document.getElementById('desktop') || document.body;

    const lens = document.createElement('div');
    lens.className = 'lg-lens';
    lens.setAttribute('role', 'img');
    lens.setAttribute('tabindex', '0');
    lens.setAttribute('aria-label', 'Liquid Glass Lens. Drag or move with arrow keys. Press Escape to close.');
    lens.style.width = size + 'px';
    lens.style.height = size + 'px';
    lens.innerHTML = '<button type="button" class="lg-lens-close" aria-label="Close Glass Lens" title="Close (Esc)">&times;</button>';

    let at = {
      x: Math.round((window.innerWidth - size) / 2),
      y: Math.round((window.innerHeight - size) / 2)
    };
    let held = false;
    let grab = { x: 0, y: 0 };
    let lift = 0;
    let liftRaf = 0;

    function applyPos() {
      lens.style.translate = at.x.toFixed(1) + 'px ' + at.y.toFixed(1) + 'px';
    }

    function stepLift(target) {
      if (liftRaf) cancelAnimationFrame(liftRaf);
      const step = () => {
        lift = Math.abs(target - lift) < 0.01 ? target : lift + (target - lift) * LIFT_ALPHA;
        lens.style.setProperty('--lg-lift', lift.toFixed(3));
        if (lift !== target) liftRaf = requestAnimationFrame(step);
        else liftRaf = 0;
      };
      liftRaf = requestAnimationFrame(step);
    }

    function setHeld(next) {
      held = next;
      lens.classList.toggle('lg-lens-held', held);
      if (!isReducedMotion()) stepLift(held ? 1 : 0);
    }

    lens.querySelector('.lg-lens-close').addEventListener('click', (e) => {
      e.stopPropagation();
      removeLens();
    });

    lens.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.lg-lens-close')) return;
      lens.setPointerCapture(e.pointerId);
      grab = { x: e.clientX - at.x, y: e.clientY - at.y };
      setHeld(true);
    });

    lens.addEventListener('pointermove', (e) => {
      if (!lens.hasPointerCapture(e.pointerId)) return;
      at = kept(lens, { x: e.clientX - grab.x, y: e.clientY - grab.y }, at);
      applyPos();
    });

    lens.addEventListener('pointerup', () => setHeld(false));
    lens.addEventListener('pointercancel', () => setHeld(false));

    lens.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); removeLens(); return; }
      const step = e.shiftKey ? 40 : 10;
      const move = {
        ArrowLeft: [-step, 0], ArrowRight: [step, 0],
        ArrowUp: [0, -step], ArrowDown: [0, step]
      }[e.key];
      if (!move) return;
      e.preventDefault();
      at = kept(lens, { x: at.x + move[0], y: at.y + move[1] }, at);
      applyPos();
    });

    stage.appendChild(lens);
    at = kept(lens, at, at);
    applyPos();
    activeLensEl = lens;
    lens.focus();
    return lens;
  }

  function removeLens() {
    if (activeLensEl) {
      activeLensEl.remove();
      activeLensEl = null;
    }
  }

  function toggleLens() {
    if (activeLensEl && document.body.contains(activeLensEl)) {
      removeLens();
      return false;
    }
    createLens();
    return true;
  }

  /* ============================================================
     8. glisse <TabBar>, <Button>, <Switch>, <Slider>, <SegmentedControl>
     ============================================================ */
  function createTabBar(opts) {
    opts = opts || {};
    const items = Array.isArray(opts.items) ? opts.items : [];
    let currentValue = opts.value != null ? opts.value : (items[0] ? items[0].value : '');

    const nav = document.createElement('nav');
    nav.className = 'lg-tabbar' + (opts.className ? ' ' + opts.className : '');
    nav.setAttribute('role', 'tablist');
    if (opts.ariaLabel) nav.setAttribute('aria-label', opts.ariaLabel);

    const lens = document.createElement('span');
    lens.className = 'lg-tabbar-lens';
    lens.setAttribute('aria-hidden', 'true');
    nav.appendChild(lens);

    const buttons = [];

    function syncLens(immediate) {
      const activeBtn = buttons.find(b => b.dataset.value === String(currentValue));
      if (!activeBtn) { lens.style.opacity = '0'; return; }
      const x = activeBtn.offsetLeft;
      const w = activeBtn.offsetWidth;
      if (!w) return;
      if (immediate || isReducedMotion()) {
        lens.style.transition = 'none';
        lens.style.opacity = '1';
        lens.style.width = w + 'px';
        lens.style.transform = 'translateX(' + x + 'px)';
        void lens.offsetWidth;
        lens.style.transition = '';
      } else {
        lens.style.opacity = '1';
        lens.style.width = w + 'px';
        lens.style.transform = 'translateX(' + x + 'px)';
      }
    }

    function setValue(nextVal, notify) {
      const strVal = String(nextVal);
      if (strVal === String(currentValue) && notify) return;
      currentValue = strVal;
      buttons.forEach(b => {
        const isSel = b.dataset.value === strVal;
        b.classList.toggle('active', isSel);
        b.setAttribute('aria-selected', isSel ? 'true' : 'false');
        b.tabIndex = isSel ? 0 : -1;
      });
      syncLens(false);
      if (notify && typeof opts.onValueChange === 'function') opts.onValueChange(nextVal);
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lg-tabbar-item';
      btn.setAttribute('role', 'tab');
      btn.dataset.value = String(item.value);
      const isSel = String(item.value) === String(currentValue);
      btn.classList.toggle('active', isSel);
      btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
      btn.tabIndex = isSel ? 0 : -1;

      if (item.icon) {
        const ic = document.createElement('span');
        ic.className = 'lg-tabbar-icon';
        if (typeof item.icon === 'string') ic.innerHTML = item.icon;
        else ic.appendChild(item.icon);
        btn.appendChild(ic);
      }

      const lbl = document.createElement('span');
      lbl.className = 'lg-tabbar-label';
      lbl.textContent = item.label || '';
      btn.appendChild(lbl);

      btn.addEventListener('click', () => setValue(item.value, true));
      btn.addEventListener('keydown', (e) => {
        const idx = buttons.indexOf(btn);
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % buttons.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + buttons.length) % buttons.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = buttons.length - 1;
        if (nextIdx >= 0 && buttons[nextIdx]) {
          e.preventDefault();
          buttons[nextIdx].focus();
          setValue(items[nextIdx].value, true);
        }
      });

      buttons.push(btn);
      nav.appendChild(btn);
    });

    let scrubbing = false;
    let startX = 0;
    nav.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      scrubbing = true;
      startX = e.clientX;
      nav.classList.add('lg-tabbar-held');
    }, { passive: true });
    nav.addEventListener('pointermove', (e) => {
      if (!scrubbing || Math.abs(e.clientX - startX) < 5) return;
      let best = null;
      let bestDist = Infinity;
      buttons.forEach(b => {
        const r = b.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        if (d < bestDist) { bestDist = d; best = b; }
      });
      if (best && best.dataset.value !== String(currentValue)) setValue(best.dataset.value, true);
    }, { passive: true });
    const endScrub = () => {
      if (!scrubbing) return;
      scrubbing = false;
      nav.classList.remove('lg-tabbar-held');
    };
    window.addEventListener('pointerup', endScrub, { passive: true });
    window.addEventListener('pointercancel', endScrub, { passive: true });

    requestAnimationFrame(() => syncLens(true));
    return { el: nav, setValue: (v) => setValue(v, false), getValue: () => currentValue };
  }

  function createButton(opts) {
    opts = opts || {};
    const btn = document.createElement('button');
    btn.type = opts.type || 'button';
    btn.className = 'btn ' + (opts.variant === 'filled' ? 'btn-primary ' : '') + (opts.className || '');
    if (opts.ariaLabel) btn.setAttribute('aria-label', opts.ariaLabel);
    if (opts.pressStretch === 'none') btn.style.setProperty('--lg-press-stretch', 'none');
    if (opts.icon) {
      const ic = document.createElement('span');
      ic.className = 'lg-btn-icon';
      if (typeof opts.icon === 'string') ic.innerHTML = opts.icon;
      else ic.appendChild(opts.icon);
      btn.appendChild(ic);
    }
    if (opts.label != null) {
      const lbl = document.createElement('span');
      lbl.textContent = opts.label;
      btn.appendChild(lbl);
    }
    if (typeof opts.onClick === 'function') btn.addEventListener('click', opts.onClick);
    return btn;
  }

  function createSwitch(opts) {
    opts = opts || {};
    const label = document.createElement('label');
    label.className = 'toggle-switch' + (opts.className ? ' ' + opts.className : '');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = !!opts.checked;
    if (opts.ariaLabel) input.setAttribute('aria-label', opts.ariaLabel);
    const slider = document.createElement('span');
    slider.className = 'toggle-slider';
    label.appendChild(input);
    label.appendChild(slider);
    if (typeof opts.onCheckedChange === 'function') {
      input.addEventListener('change', () => opts.onCheckedChange(input.checked));
    }
    return { el: label, input, setChecked: (v) => { input.checked = !!v; }, getChecked: () => input.checked };
  }

  function createSlider(opts) {
    opts = opts || {};
    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'slider cc-slider lg-slider' + (opts.className ? ' ' + opts.className : '');
    if (opts.min != null) input.min = String(opts.min);
    if (opts.max != null) input.max = String(opts.max);
    if (opts.step != null) input.step = String(opts.step);
    input.value = opts.value != null ? String(opts.value) : '50';
    if (opts.ariaLabel) input.setAttribute('aria-label', opts.ariaLabel);
    if (opts.width != null) input.style.width = typeof opts.width === 'number' ? opts.width + 'px' : String(opts.width);
    updateSliderProgress(input);
    if (typeof opts.onValueChange === 'function') {
      input.addEventListener('input', () => opts.onValueChange(parseFloat(input.value)));
    }
    return { el: input, setValue: (v) => { input.value = String(v); updateSliderProgress(input); }, getValue: () => parseFloat(input.value) };
  }

  function createSegmentedControl(opts) {
    opts = opts || {};
    const items = Array.isArray(opts.items) ? opts.items : [];
    let currentValue = opts.value != null ? opts.value : (items[0] ? items[0].value : '');

    const seg = document.createElement('div');
    seg.className = 'seg' + (opts.className ? ' ' + opts.className : '');
    seg.setAttribute('role', 'tablist');
    if (opts.ariaLabel) seg.setAttribute('aria-label', opts.ariaLabel);

    const buttons = [];
    function selectValue(nextVal, notify) {
      const strVal = String(nextVal);
      if (strVal === String(currentValue) && notify) return;
      currentValue = strVal;
      buttons.forEach(b => {
        const isSel = b.dataset.value === strVal;
        b.classList.toggle('active', isSel);
        b.setAttribute('aria-selected', isSel ? 'true' : 'false');
        b.tabIndex = isSel ? 0 : -1;
      });
      syncSegIndicator(seg, false);
      if (notify && typeof opts.onValueChange === 'function') opts.onValueChange(nextVal);
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';
      btn.setAttribute('role', 'tab');
      btn.dataset.value = String(item.value);
      const isSel = String(item.value) === String(currentValue);
      btn.classList.toggle('active', isSel);
      btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
      btn.tabIndex = isSel ? 0 : -1;
      btn.textContent = item.label || '';
      btn.addEventListener('click', () => selectValue(item.value, true));
      buttons.push(btn);
      seg.appendChild(btn);
    });

    requestAnimationFrame(() => syncSegIndicator(seg, true));
    return { el: seg, setValue: (v) => selectValue(v, false), getValue: () => currentValue };
  }

  function init() {
    initPressAndLift();
    initLiquidSwitches();
    initDockMagnification();
    initSegmentedControls();
    initLiquidSliders();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.VOS = window.VOS || {};
  window.VOS.liquidGlass = {
    SPRING_CURVE,
    init,
    syncSegIndicator,
    createLens,
    removeLens,
    toggleLens,
    createTabBar,
    createButton,
    createSwitch,
    createSlider,
    createSegmentedControl
  };
})();
