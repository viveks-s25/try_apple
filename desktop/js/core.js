/* ===== VOS Core ===== */
const VOS = window.VOS = {
  version: '2.0',
  state: null,
  apps: [],
  windows: new Map(),
  zCounter: 1000,
  el: {},
  clockTimer: null,
  drag: null,
  resize: null,
  booted: false,
  /* Session state machine — single source of truth for boot/lock/unlock.
     Valid states: booting | lockscreen | authenticating | unlocking | desktop | locking | off */
  session: { state: 'booting', token: 0, anims: [] },
  lockState: 'booting' /* legacy alias, kept in sync by VOS.setSession */
};

VOS.SESSION_STATES = ['booting', 'lockscreen', 'authenticating', 'unlocking', 'desktop', 'locking', 'off'];
VOS.SESSION_TRANSITIONS = {
  booting: ['lockscreen', 'off'],
  lockscreen: ['authenticating', 'locking', 'off'],
  authenticating: ['unlocking', 'lockscreen'],
  unlocking: ['desktop', 'locking'],
  desktop: ['locking', 'off'],
  locking: ['lockscreen', 'unlocking'],
  off: []
};

/** Validates and applies a session state change. Returns false for illegal transitions. */
VOS.setSession = function (next) {
  if (!VOS.SESSION_STATES.includes(next)) { console.warn('[VOS] unknown session state', next); return false; }
  const cur = VOS.session.state;
  if (cur === next) return true;
  const allowed = VOS.SESSION_TRANSITIONS[cur] || [];
  if (!allowed.includes(next)) {
    console.warn('[VOS] blocked session transition', cur, '->', next);
    return false;
  }
  VOS.session.state = next;
  VOS.lockState = next;
  document.documentElement.dataset.session = next;
  return true;
};

VOS.sessionIs = function (...states) { return states.includes(VOS.session.state); };

/** Reduced motion: respects the OS preference AND the in-app animations setting. */
VOS.reducedMotion = function () {
  try {
    if (VOS.state && VOS.state.settings && VOS.state.settings.animations === false) return true;
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) { return false; }
};

VOS.delay = function (ms) { return new Promise(res => setTimeout(res, ms)); };

/** Tracks animations started for the current session transition so they can be cancelled. */
VOS.trackAnim = function (el, keyframes, options) {
  if (!el || typeof el.animate !== 'function') return null;
  let anim = null;
  try { anim = el.animate(keyframes, Object.assign({ fill: 'both', easing: 'cubic-bezier(.22,.61,.36,1)' }, options || {})); }
  catch (e) { console.warn('[WAAPI]', e); return null; }
  VOS.session.anims.push(anim);
  return anim;
};

/** Cancels any in-flight session animations so elements return to their base styles. */
VOS.cancelSessionAnims = function () {
  (VOS.session.anims || []).forEach(a => {
    try { a.cancel(); } catch (e) { }
  });
  VOS.session.anims = [];
};

/* ============================================================
   Centralized motion system (window lifecycle, menus, panels)
   Every UI animation flows through VOS.motion so timing, easing,
   interruption and reduced-motion behavior stay consistent.
   ============================================================ */
VOS.motion = {
  /* Durations (ms) by interaction class */
  D: {
    tap: 90,          /* press feedback */
    fast: 130,        /* control transitions */
    menu: 140,        /* menu open/close */
    windowOut: 190,   /* window close */
    dialog: 200,      /* modal enter/leave */
    panel: 230,       /* system overlays */
    frame: 260,       /* maximize frame morph */
    windowIn: 320,    /* window open (origin-aware) */
    minimize: 340     /* minimize/restore toward the Dock */
  },
  /* Easings */
  E: {
    standard: 'cubic-bezier(.2, .8, .2, 1)',
    in: 'cubic-bezier(.12, .7, .25, 1)',     /* entrances settle into place */
    out: 'cubic-bezier(.5, 0, .85, .35)',    /* exits accelerate away */
    inOut: 'cubic-bezier(.45, .05, .3, 1)',  /* frame morphs */
    spring: 'cubic-bezier(.34, 1.28, .5, 1)' /* small overshoot (dock pulses) */
  },

  /* Run a WAAPI animation with per-track dedupe (interrupt-safe).
     Returns null when motion is reduced — callers must then jump
     straight to the end state (they all do). */
  animate(el, keyframes, opts) {
    opts = opts || {};
    if (!el || typeof el.animate !== 'function') return null;
    if (VOS.reducedMotion()) return null;
    const track = opts.track || 'ui';
    el._vosAnims = el._vosAnims || {};
    const prev = el._vosAnims[track];
    if (prev) { try { prev.cancel(); } catch (e) { } }
    let anim = null;
    try {
      anim = el.animate(keyframes, {
        duration: opts.duration != null ? opts.duration : VOS.motion.D.fast,
        delay: opts.delay || 0,
        easing: opts.easing || VOS.motion.E.standard,
        fill: 'both'
      });
    } catch (e) { console.warn('[VOS.motion]', e); return null; }
    el._vosAnims[track] = anim;
    const clear = () => { if (el._vosAnims && el._vosAnims[track] === anim) delete el._vosAnims[track]; };
    anim.addEventListener('finish', () => {
      clear();
      /* Entrance-style animations rest on the natural CSS state; exits pass
         keepFill:true because their end state must hold until removal. */
      if (!opts.keepFill) { try { anim.cancel(); } catch (e) { } }
      if (opts.onFinish) opts.onFinish();
    });
    anim.addEventListener('cancel', () => { clear(); if (opts.onCancel) opts.onCancel(); });
    return anim;
  },

  /* Cancel lingering animations on a track (before re-showing an element). */
  settle(el, track) {
    if (!el) return;
    if (track && el._vosAnims && el._vosAnims[track]) {
      try { el._vosAnims[track].cancel(); } catch (e) { }
      delete el._vosAnims[track];
      return;
    }
    if (!track && el.getAnimations) {
      el.getAnimations().forEach(a => { try { a.cancel(); } catch (e) { } });
      el._vosAnims = {};
    }
  },

  /* True while the desktop itself is hidden (boot / lock / shutdown) —
     overlay exits must be instant in those flows. */
  _quiet() {
    const d = document.getElementById('desktop');
    return !d || d.classList.contains('hidden');
  },

  /* ---------- Launch origins (Dock / desktop / Spotlight morph) ---------- */
  noteOrigin(x, y) { VOS.motion._origin = { x, y, t: Date.now() }; },
  originFromEl(el) {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return;
    VOS.motion.noteOrigin(r.left + r.width / 2, r.top + r.height / 2);
  },
  consumeOrigin(maxAge) {
    const o = VOS.motion._origin;
    VOS.motion._origin = null;
    if (!o || (Date.now() - o.t) > (maxAge || 800)) return null;
    return o;
  },

  /* Where minimized windows fly to: the app's Dock icon, else bottom center. */
  dockTargetRect(appId) {
    let icon = null;
    if (appId) icon = document.querySelector('#taskbar .taskbar-icon[data-app-id="' + appId + '"]');
    if (!icon) icon = document.querySelector('#taskbar .start-button');
    if (icon) {
      const r = icon.getBoundingClientRect();
      if (r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight - 36, w: 56 };
  },

  /* Window open: origin-aware scale-in (fallback: gentle rise). */
  openWindow(el, origin) {
    if (!el) return;
    /* reduced motion: clear the pre-hide applied in createWindow — the window
       simply appears, as it should */
    if (VOS.reducedMotion()) { el.style.opacity = ''; return; }
    el.style.opacity = '0'; /* hidden until the animation's first frame */
    const r = el.getBoundingClientRect();
    let from = { opacity: 0, transform: 'translateY(14px) scale(.975)' };
    if (origin && r.width > 1 && r.height > 1) {
      const dx = origin.x - (r.left + r.width / 2);
      const dy = origin.y - (r.top + r.height / 2);
      const s = Math.max(.2, Math.min(.55, 96 / Math.max(80, Math.min(r.width, r.height))));
      from = { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(${s})` };
    }
    const clear = () => { el.style.opacity = ''; };
    const a = VOS.motion.animate(el, [from, { opacity: 1, transform: 'none' }], {
      duration: VOS.motion.D.windowIn,
      easing: VOS.motion.E.in,
      track: 'lifecycle',
      onFinish: clear,
      onCancel: clear
    });
    if (!a) clear();
  },

  /* Animate a menu out, then hide it (interruptible). */
  hideMenu(menu) {
    if (!menu || menu.classList.contains('hidden')) return;
    menu._menuExitSeq = (menu._menuExitSeq || 0) + 1;
    const seq = menu._menuExitSeq;
    const done = () => {
      if (menu._menuExitSeq !== seq) return; /* reopened mid-exit — abort */
      menu.classList.add('hidden');
      menu.style.pointerEvents = '';
      VOS.motion.settle(menu, 'menu');
    };
    if (VOS.reducedMotion() || VOS.motion._quiet()) { done(); return; }
    menu.style.pointerEvents = 'none';
    const a = VOS.motion.animate(menu, [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'scale(.97) translateY(-4px)' }
    ], { duration: VOS.motion.D.menu, easing: VOS.motion.E.out, track: 'menu', keepFill: true });
    if (!a) { done(); return; }
    setTimeout(done, VOS.motion.D.menu + 120);
  },

  /* Invalidate any pending menu exit before showing it again. */
  prepareMenu(menu) {
    if (!menu) return;
    menu._menuExitSeq = (menu._menuExitSeq || 0) + 1;
    VOS.motion.settle(menu, 'menu');
    menu.style.pointerEvents = '';
    menu.style.opacity = '';
    menu.style.transform = '';
  },

  /* Animate a system overlay (panel) out, then hide its container. */
  hideOverlay(el, panelSel, opts) {
    if (!el || el.classList.contains('hidden') || el._panelExiting) return;
    const panel = panelSel ? el.querySelector(panelSel) : el;
    el._panelExitSeq = (el._panelExitSeq || 0) + 1;
    const seq = el._panelExitSeq;
    const done = () => {
      if (el._panelExitSeq !== seq) return; /* reopened mid-exit — abort */
      el._panelExiting = false;
      el.classList.add('hidden');
      el.style.pointerEvents = '';
      VOS.motion.settle(panel, 'panel');
      if (panel) { panel.style.opacity = ''; panel.style.transform = ''; }
    };
    if (VOS.reducedMotion() || VOS.motion._quiet() || !panel) { el._panelExiting = false; el.classList.add('hidden'); return; }
    el._panelExiting = true;
    el.style.pointerEvents = 'none'; /* a fading overlay must not eat clicks */
    const dy = opts && opts.down ? 16 : -12;
    const a = VOS.motion.animate(panel, [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: `translateY(${dy}px) scale(.97)` }
    ], { duration: VOS.motion.D.panel, easing: VOS.motion.E.out, track: 'panel', keepFill: true });
    if (!a) { done(); return; }
    setTimeout(done, VOS.motion.D.panel + 160);
  },

  /* Reset exit state before showing an overlay again. */
  prepareOverlay(el, panelSel) {
    if (!el) return;
    el._panelExitSeq = (el._panelExitSeq || 0) + 1; /* cancel any pending hide */
    el._panelExiting = false;
    el.style.pointerEvents = '';
    const panel = panelSel ? el.querySelector(panelSel) : el;
    VOS.motion.settle(panel, 'panel');
    if (panel) { panel.style.opacity = ''; panel.style.transform = ''; }
  },

  /* Modal leave animation, then removal (never leaves stray overlays). */
  dismissModal(backdrop) {
    if (!backdrop) return;
    /* never let a dismissing backdrop swallow clicks */
    try { backdrop.style.pointerEvents = 'none'; } catch (e) { }
    if (VOS.reducedMotion() || typeof backdrop.querySelector !== 'function') { backdrop.remove(); return; }
    const modal = backdrop.querySelector('.vos-modal');
    let pending = modal ? 2 : 1;
    let removed = false;
    const step = () => { pending -= 1; if (pending <= 0 && !removed) { removed = true; backdrop.remove(); } };
    VOS.motion.animate(backdrop, [{ opacity: 1 }, { opacity: 0 }], {
      duration: VOS.motion.D.dialog, easing: VOS.motion.E.out, track: 'modal', keepFill: true, onFinish: step
    });
    if (modal) {
      VOS.motion.animate(modal, [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'scale(.96) translateY(6px)' }
      ], { duration: VOS.motion.D.dialog, easing: VOS.motion.E.out, track: 'modal', keepFill: true, onFinish: step });
    }
    setTimeout(() => { if (!removed) { removed = true; backdrop.remove(); } }, VOS.motion.D.dialog + 220);
  }
};

/* One capture listener feeds every mouse-driven launch path
   (Dock, Launchpad, Spotlight results, desktop icons, Finder, Start). */
document.addEventListener('pointerdown', (e) => {
  const t = e.target;
  if (!t || !t.closest) return;
  const src = t.closest('.taskbar-icon, .start-button, .start-app-item, .search-result-item, .desktop-icon, .lp-item, .fm-item, .fm-lrow, .fin-item, .fin-lrow');
  if (src) VOS.motion.originFromEl(src);
}, true);

/* ---------- State & Storage ---------- */
function makeDefaultState() {
  const fs = {};
  const now = Date.now();
  const mk = (node) => { fs[node.id] = node; return node; };
  mk({ id: 'root', type: 'folder', name: 'VOS', parentId: null, created: now, modified: now });
  mk({ id: 'folder-desktop', type: 'folder', name: 'Desktop', parentId: 'root', created: now, modified: now });
  mk({ id: 'folder-documents', type: 'folder', name: 'Documents', parentId: 'root', created: now, modified: now });
  mk({ id: 'folder-downloads', type: 'folder', name: 'Downloads', parentId: 'root', created: now, modified: now });
  mk({ id: 'folder-pictures', type: 'folder', name: 'Pictures', parentId: 'root', created: now, modified: now });
  mk({ id: 'folder-music', type: 'folder', name: 'Music', parentId: 'root', created: now, modified: now });
  mk({
    id: 'file-readme', type: 'file', name: 'Welcome.txt', parentId: 'folder-desktop', content:
      `Welcome to VOS — Virtual Operating System!\n\nThis is a playful desktop environment built in the browser.\n\nTips:\n- Double click desktop icons to open apps\n- Right-click the desktop for options\n- Use the Start menu to browse all apps\n- Search apps and files from the taskbar\n\nEnjoy!`, created: now, modified: now
  });

  return {
    version: 2,
    user: { name: 'Vivek', status: 'Available', avatarColor: '#7c3aed', pin: '' },
    theme: '',
    wallpaper: 'dark.jpg',
    accent: '#0078d7',
    fs,
    desktopFolderId: 'folder-desktop',
    pinnedApps: ['fileexplorer', 'browser', 'notepad', 'calculator', 'settings'],
    startPinned: ['fileexplorer', 'browser', 'notepad', 'calculator', 'settings', 'terminal', 'paint', 'calendar'],
    recents: [],
    notifications: [],
    trash: [],
    settings: {
      darkMode: false,
      transparency: true,
      animations: true,
      uiSounds: true,
      wifi: true,
      bluetooth: true,
      sound: 75,
      brightness: 80,
      battery: 87
    },
    volume: 75,
    brightness: 80,
    network: true,
    bluetooth: true,
    battery: 87,
    winCounter: 0,
    windowPositions: {}
  };
}

VOS.loadState = function () {
  try {
    const raw = localStorage.getItem('vos-data-v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.fs) { VOS.state = parsed; return; }
    }
  } catch (e) {
    console.warn('state load failed', e);
  }
  VOS.state = makeDefaultState();
};

VOS.saveState = function () {
  try { localStorage.setItem('vos-data-v2', JSON.stringify(VOS.state)); }
  catch (e) { console.warn('state save failed', e); }
};

/* ---------- FS ---------- */
VOS.fs = {
  list(parentId) {
    return Object.values(VOS.state.fs || {}).filter(n => n.parentId === parentId)
      .sort((a, b) => {
        if (a.type === 'folder' && b.type !== 'folder') return -1;
        if (a.type !== 'folder' && b.type === 'folder') return 1;
        return (a.name || '').localeCompare(b.name || '');
      });
  },
  get(id) { return (VOS.state.fs || {})[id]; },
  rootId() { return 'root'; },
  desktopId() { return VOS.state.desktopFolderId; },
  exists(parentId, name) {
    return this.list(parentId).some(n => n.name.toLowerCase() === (name || '').toLowerCase());
  },
  uniqueName(parentId, name) {
    if (!this.exists(parentId, name)) return name;
    let i = 2;
    const base = name.replace(/\s*\(\d+\)$/, '');
    while (this.exists(parentId, `${base} (${i})`)) i++;
    return `${base} (${i})`;
  },
  createFolder(parentId, name) {
    const safe = this.uniqueName(parentId, name || 'New Folder');
    const id = 'folder-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    const now = Date.now();
    const node = { id, type: 'folder', name: safe, parentId, created: now, modified: now };
    VOS.state.fs[id] = node;
    this.touch(parentId);
    VOS.saveState();
    return node;
  },
  createFile(parentId, name, content, meta) {
    const safe = this.uniqueName(parentId, name || 'New File.txt');
    const id = 'file-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    const now = Date.now();
    const node = { id, type: 'file', name: safe, parentId, content: content || '', created: now, modified: now, ...(meta || {}) };
    VOS.state.fs[id] = node;
    this.touch(parentId);
    VOS.saveState();
    return node;
  },
  createShortcut(parentId, name, appId) {
    const id = 'shortcut-' + appId + '-' + Math.random().toString(36).slice(2, 5);
    const now = Date.now();
    const node = { id, type: 'shortcut', name, parentId, appId, created: now, modified: now };
    VOS.state.fs[id] = node;
    VOS.saveState();
    return node;
  },
  rename(id, newName) {
    const node = this.get(id);
    if (!node || !newName) return node;
    if (this.exists(node.parentId, newName) && node.name.toLowerCase() !== newName.toLowerCase()) return null;
    node.name = newName;
    node.modified = Date.now();
    this.touch(node.parentId);
    VOS.saveState();
    return node;
  },
  deleteNode(id) {
    const node = this.get(id);
    if (!node) return false;
    if (['root', 'folder-desktop', 'folder-documents', 'folder-downloads', 'folder-pictures', 'folder-music'].includes(id)) return false;
    // cannot delete non-empty? allow recursive
    const toDelete = [];
    const collect = (nid) => {
      toDelete.push(nid);
      this.list(nid).forEach(c => collect(c.id));
    };
    collect(id);
    /* snapshot into the Trash first (non-destructive: restore puts it back) */
    try {
      const nodes = {};
      toDelete.forEach(did => { const n = this.get(did); if (n) nodes[did] = Object.assign({}, n); });
      if (!Array.isArray(VOS.state.trash)) VOS.state.trash = [];
      VOS.state.trash.unshift({
        id: 'trash-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        rootId: id,
        name: node.name,
        count: toDelete.length,
        deleted: Date.now(),
        nodes
      });
      if (VOS.state.trash.length > 50) VOS.state.trash.length = 50;
    } catch (e) { console.warn('[VOS] trash snapshot failed', e); }
    toDelete.forEach(did => delete VOS.state.fs[did]);
    this.touch(node.parentId);
    VOS.saveState();
    return true;
  },
  write(id, content) {
    const node = this.get(id);
    if (!node) return false;
    node.content = content;
    node.modified = Date.now();
    VOS.saveState();
    return true;
  },
  touch(id) {
    const n = this.get(id);
    if (n) n.modified = Date.now();
  },
  path(id) {
    const parts = [];
    let cur = this.get(id);
    while (cur && cur.parentId) {
      parts.unshift(cur.name);
      cur = this.get(cur.parentId);
    }
    return '/' + parts.join('/');
  },
  isDescendant(parentId, childId) {
    // is childId inside parentId?
    let cur = this.get(childId);
    while (cur && cur.parentId) {
      if (cur.parentId === parentId) return true;
      cur = this.get(cur.parentId);
    }
    return false;
  },
  move(nodeId, newParentId) {
    const node = this.get(nodeId);
    if (!node || node.parentId === newParentId) return false;
    if (node.id === newParentId) return false;
    if (this.isDescendant(nodeId, newParentId)) return false;
    // protect system folders
    if (['root', 'folder-desktop', 'folder-documents', 'folder-downloads', 'folder-pictures', 'folder-music'].includes(node.id)) return false;
    node.parentId = newParentId;
    node.modified = Date.now();
    this.touch(newParentId);
    VOS.saveState();
    return true;
  },
  formatSize(content) {
    const n = content ? content.length : 0;
    if (n < 1024) return n + ' B';
    return (n / 1024).toFixed(1) + ' KB';
  }
};

/* ---------- Helpers ---------- */
VOS.sleep = (ms) => new Promise(res => setTimeout(res, ms));

VOS.escapeHtml = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
};

VOS.qs = (sel, root) => (root || document).querySelector(sel);
VOS.qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

/* ---------- Icon system (consistent SVG set) ---------- */
VOS._svgWrap = function (inner, opts) {
  opts = opts || {};
  const rx = opts.rx != null ? opts.rx : 14.5;
  const defs = opts.defs || '';
  const bg = opts.bg || '';
  const clip = opts.clipId || 'vc';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-hidden="true">`
    + `<defs><clipPath id="${clip}"><rect width="64" height="64" rx="${rx}"/></clipPath>${defs}</defs>`
    + bg
    + `<g clip-path="url(#${clip})">${inner}</g>`
    + `<rect x="0.5" y="0.5" width="63" height="63" rx="${rx - 0.5}" fill="none" stroke="rgba(255,255,255,.22)"/>`
    + `</svg>`;
};

VOS._grad = function (id, top, bottom) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
};

/** Squircle app icon, Big-Sur style. Original artwork, Apple-inspired proportions. */
VOS.buildAppIcon = function (id) {
  const gid = 'g' + (VOS._iconSeq = (VOS._iconSeq || 0) + 1);
  const cid = 'vc' + gid;
  const g = (top, bottom) => VOS._grad(gid, top, bottom);
  const tile = (top, bottom, inner) => VOS._svgWrap(inner, { defs: g('', top, bottom), bg: `<rect width="64" height="64" fill="url(#${gid})"/>`, clipId: cid });
  switch (id) {
    case 'fileexplorer': return tile('#ffffff', '#cfe6fb',
      `<rect width="32" height="64" fill="#f6fbff"/>
       <rect x="30" y="0" width="2" height="64" fill="#d7e6f4"/>
       <rect x="14" y="24" width="6" height="14" rx="3" fill="#1d1d1f"/>
       <rect x="44" y="24" width="6" height="14" rx="3" fill="#1d1d1f"/>
       <path d="M20 46c4 4 20 4 24 0" stroke="#1d1d1f" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
    case 'notepad': return tile('#ffffff', '#f2f2f7',
      `<rect width="64" height="13" fill="#ffd60a"/>
       <rect x="12" y="24" width="40" height="4" rx="2" fill="#aeaeb2"/>
       <rect x="12" y="35" width="40" height="4" rx="2" fill="#c7c7cc"/>
       <rect x="12" y="46" width="26" height="4" rx="2" fill="#c7c7cc"/>`);
    case 'calculator': return tile('#3a3a3c', '#1c1c1e',
      `<rect x="10" y="9" width="44" height="13" rx="3.5" fill="#0f0f10"/>
       <rect x="38" y="12" width="12" height="7" rx="2" fill="#8e8e93"/>
       ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<circle cx="${17 + c * 15}" cy="${33 + r * 10}" r="4" fill="#f2f2f7"/>`).join('')).join('')}
       <circle cx="47" cy="33" r="4" fill="#ff9f0a"/><circle cx="47" cy="43" r="4" fill="#ff9f0a"/>`);
    case 'terminal': return tile('#3a3a3c', '#141416',
      `<path d="M16 22l9 9-9 9" stroke="#30d158" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
       <path d="M31 42h16" stroke="#f5f5f7" stroke-width="4" stroke-linecap="round"/>`);
    case 'browser': return tile('#5fc0ff', '#0a6cff',
      `<circle cx="32" cy="32" r="19" fill="none" stroke="#fff" stroke-width="3.4"/>
       <ellipse cx="32" cy="32" rx="8.5" ry="19" fill="none" stroke="#fff" stroke-width="3"/>
       <path d="M14 26h36M14 38h36" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
    case 'settings': return tile('#a1a1a6', '#636366',
      (() => {
        let teeth = '';
        for (let i = 0; i < 8; i++) teeth += `<rect x="29.5" y="6" width="5" height="11" rx="2" fill="#f2f2f7" transform="rotate(${i * 45} 32 32)"/>`;
        return teeth
          + `<circle cx="32" cy="32" r="15" fill="#f2f2f7"/><circle cx="32" cy="32" r="7" fill="#636366"/>`;
      })());
    case 'calendar': {
      const now = new Date();
      const wd = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][now.getDay()];
      return tile('#ffffff', '#f2f2f7',
        `<rect width="64" height="17" fill="#ff3b30"/>
         <text x="32" y="13" font-family="Helvetica,Arial,sans-serif" font-size="10" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing="1">${wd}</text>
         <text x="32" y="52" font-family="Helvetica,Arial,sans-serif" font-size="26" font-weight="400" fill="#1d1d1f" text-anchor="middle">${now.getDate()}</text>`);
    }
    case 'paint': return tile('#ffffff', '#e9e9ee',
      `<path d="M32 12c12 0 21 8 21 18 0 6-5 8-9 8h-4c-3 0-5 2-5 4 0 3 2 4 2 7 0 4-3 7-5 7-12 0-21-9-21-21s9-23 21-23z" fill="#f2f2f7" stroke="#c7c7cc" stroke-width="1.5"/>
       <circle cx="22" cy="26" r="3.6" fill="#ff3b30"/><circle cx="33" cy="21" r="3.6" fill="#ffcc00"/>
       <circle cx="44" cy="27" r="3.6" fill="#34c759"/><circle cx="21" cy="39" r="3.6" fill="#0a84ff"/>`);
    case 'tictactoe': return tile('#ffffff', '#f2f2f7',
      `<path d="M24 12v40M40 12v40M12 24h40M12 40h40" stroke="#c7c7cc" stroke-width="3.2" stroke-linecap="round"/>
       <path d="M15 15l6 6M21 15l-6 6" stroke="#ff3b30" stroke-width="3.2" stroke-linecap="round"/>
       <circle cx="49" cy="18" r="4" fill="none" stroke="#0a84ff" stroke-width="3.2"/>`);
    case 'snake': return tile('#4cd964', '#0a8f3c',
      `<path d="M14 46c0-12 8-18 16-18s12-2 12-9" stroke="#06331a" stroke-width="7.5" fill="none" stroke-linecap="round"/>
       <circle cx="42" cy="16" r="4.6" fill="#06331a"/>
       <circle cx="21" cy="49" r="4.4" fill="#ff3b30"/>`);
    case 'systemmonitor': return tile('#2c2c2e', '#141416',
      `<polyline points="8,46 18,34 26,39 36,22 46,29 56,15" fill="none" stroke="#30d158" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
       <path d="M8 54h48" stroke="#48484a" stroke-width="2.4" stroke-linecap="round"/>
       <path d="M8 12v42" stroke="#48484a" stroke-width="2.4" stroke-linecap="round"/>`);
    case 'clock': return tile('#2c2c2e', '#101012',
      `<circle cx="32" cy="32" r="20" fill="#f5f5f7"/>
       <path d="M32 19v13l9 6" stroke="#1d1d1f" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
       <circle cx="32" cy="32" r="2.6" fill="#ff3b30"/>
       <path d="M32 32l7-11" stroke="#ff3b30" stroke-width="1.8" stroke-linecap="round"/>`);
    case 'help': return tile('#5ac8fa', '#007aff',
      `<text x="32" y="47" font-family="Helvetica,Arial,sans-serif" font-size="36" font-weight="700" fill="#fff" text-anchor="middle">?</text>`);
    default: return tile('#8e8e93', '#48484a',
      `<rect x="18" y="18" width="28" height="28" rx="6" fill="none" stroke="#fff" stroke-width="3.4"/>`);
  }
};

/** Assigns a consistent SVG icon to every registered app (used by dock, launchpad, windows). */
VOS.iconifyApps = function () {
  (VOS.apps || []).forEach(app => {
    try {
      if (app.iconImg) return;
      const svg = VOS.buildAppIcon(app.id);
      app.iconImg = 'data:image/svg+xml,' + encodeURIComponent(svg.replace(/\s+/g, ' '));
    } catch (e) { console.warn('[VOS] icon build failed', app.id, e); }
  });
};

VOS.folderIconHtml = function () {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">`
    + `<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cbaff"/><stop offset="1" stop-color="#2f8fef"/></linearGradient></defs>`
    + `<path d="M6 16a4 4 0 0 1 4-4h13.4a4 4 0 0 1 2.9 1.2L29 20h25a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#2f8fef"/>`
    + `<path d="M6 26h52v20a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="url(#fg)"/>`
    + `<path d="M6 26h52v3H6z" fill="rgba(255,255,255,.28)"/></svg>`;
};

VOS.fileIconHtml = function (name) {
  const ext = (name || '').split('.').pop().toLowerCase();
  const doc = (linesColor, extra) => VOS._svgWrap(
    `<path d="M14 8h22l14 14v34a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" fill="#ffffff"/>
     <path d="M36 8l14 14h-10a4 4 0 0 1-4-4z" fill="#d1d1d6"/>
     ${extra || `<rect x="18" y="34" width="28" height="3" rx="1.5" fill="${linesColor}"/><rect x="18" y="42" width="28" height="3" rx="1.5" fill="${linesColor}"/><rect x="18" y="50" width="18" height="3" rx="1.5" fill="${linesColor}"/>`}`,
    { rx: 10, bg: '<rect width="64" height="64" fill="#f2f2f7"/>' });
  switch (ext) {
    case 'js': case 'json': return doc('#34c759', `<path d="M22 36l-6 6 6 6M42 36l6 6-6 6" stroke="#248a3d" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 33l-6 18" stroke="#8e8e93" stroke-width="3.4" stroke-linecap="round"/>`);
    case 'html': case 'css': return doc('#0a84ff', `<circle cx="32" cy="42" r="13" fill="none" stroke="#0a84ff" stroke-width="3"/><path d="M19 42h26M32 29c5 6 5 20 0 26-5-6-5-20 0-26" stroke="#0a84ff" stroke-width="2.6" fill="none"/>`);
    case 'png': case 'jpg': case 'jpeg': case 'gif': case 'webp': return doc('#ffcc00', `<rect x="12" y="26" width="40" height="28" rx="4" fill="#5ac8fa"/><circle cx="24" cy="36" r="4" fill="#ffd60a"/><path d="M14 50l10-11 8 8 6-5 10 8z" fill="#34c759"/>`);
    case 'mp3': case 'wav': case 'm4a': return doc('#af52de', `<path d="M28 46a5 5 0 1 0 5 5V30l12-3v13" fill="none" stroke="#8944ab" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`);
    case 'mp4': case 'mov': return doc('#ff375f', `<path d="M26 32l16 9-16 9z" fill="#ff2d55"/>`);
    case 'pdf': return doc('#ff3b30', `<text x="32" y="49" font-family="Helvetica,Arial,sans-serif" font-size="14" font-weight="700" fill="#ff3b30" text-anchor="middle">PDF</text>`);
    case 'zip': return doc('#8e8e93', `<rect x="28" y="24" width="8" height="10" rx="2" fill="#8e8e93"/><rect x="28" y="38" width="8" height="10" rx="2" fill="#aeaeb2"/>`);
    default: return doc('#aeaeb2');
  }
};

VOS.getIconForFile = function (name) {
  return VOS.fileIconHtml(name);
};

/** Unified node icon (folder / shortcut / file) as HTML. */
VOS.nodeIconHtml = function (node) {
  if (!node) return VOS.fileIconHtml('');
  if (node.type === 'folder') return VOS.folderIconHtml();
  if (node.type === 'shortcut') {
    const app = VOS.appById(node.appId);
    return app && app.iconImg ? `<img src="${app.iconImg}" alt="">` : (app ? VOS.escapeHtml(app.icon) : VOS.fileIconHtml(''));
  }
  return VOS.fileIconHtml(node.name);
};

VOS.appById = (id) => VOS.apps.find(a => a.id === id);

VOS.addToRecents = function (appId) {
  const list = VOS.state.recents || [];
  const filtered = list.filter(x => x !== appId);
  filtered.unshift(appId);
  VOS.state.recents = filtered.slice(0, 8);
  VOS.saveState();
};

/* ---------- Window Manager ---------- */
VOS.focusWindow = function (idOrEl) {
  const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl;
  if (!el) return;
  VOS.qsa('.window').forEach(w => w.classList.remove('active'));
  el.classList.add('active');
  VOS.zCounter = Math.min(VOS.zCounter + 1, 4900);
  el.style.zIndex = VOS.zCounter;
  const info = VOS.windows.get(el.id);
  if (info && info.minimized) {
    info.minimized = false;
    el.style.display = 'flex';
  }
  const menuAppName = VOS.qs('#menu-app-name');
  if (menuAppName) {
    const app = info && info.appId ? VOS.appById(info.appId) : null;
    menuAppName.textContent = app ? app.name : 'Finder';
  }
  VOS.updateTaskbar();
};

VOS.createWindow = function (opts) {
  opts = opts || {};
  VOS.state.winCounter = (VOS.state.winCounter || 0) + 1;
  const id = 'win-' + VOS.state.winCounter;
  VOS.saveState();
  const desktop = VOS.qs('#desktop');
  const container = VOS.qs('#windows-container');
  const maxWidth = Math.max(280, desktop.clientWidth - 24);
  const maxHeight = Math.max(200, desktop.clientHeight - 24);
  const w = Math.min(opts.width || 760, maxWidth);
  const h = Math.min(opts.height || 520, maxHeight);
  const maxX = Math.max(40, desktop.clientWidth - w - 20);
  const maxY = Math.max(40, desktop.clientHeight - h - 20);
  const x = opts.x != null ? opts.x : Math.min(60 + (VOS.windows.size * 24) % maxX, maxX);
  const y = opts.y != null ? opts.y : Math.min(60 + (VOS.windows.size * 24) % maxY, maxY);

  const el = document.createElement('div');
  el.className = 'window';
  el.id = id;
  el.style.width = w + 'px';
  el.style.height = h + 'px';
  el.style.left = x + 'px';
  el.style.top = y + 'px';

  const icon = opts.icon || '📦';
  const title = opts.title || 'Window';
  el.innerHTML = `
    <div class="title-bar" data-drag="true">
      <div class="title-bar-left"><span class="window-icon">${icon}</span><span class="window-title">${VOS.escapeHtml(title)}</span></div>
      <div class="controls">
        <button class="minimize" title="Minimize" aria-label="Minimize">—</button>
        <button class="maximize" title="Maximize" aria-label="Maximize">□</button>
        <button class="close" title="Close" aria-label="Close">×</button>
      </div>
    </div>
    <div class="window-content" id="${id}-content"></div>
    <div class="resize-handle" data-resize="true"></div>
  `;
  /* Hidden until the open animation's first frame — same task as the append,
     so no unstyled frame can ever paint (see VOS.motion.openWindow). */
  el.style.opacity = '0';
  container.appendChild(el);

  const info = { id, el, appId: opts.appId || null, title, icon, minimized: false, maximized: false };
  VOS.windows.set(id, info);

  // content
  const contentEl = el.querySelector('.window-content');
  if (opts.contentNode) contentEl.appendChild(opts.contentNode);
  else if (typeof opts.content === 'string') contentEl.innerHTML = opts.content;
  else if (opts.content instanceof HTMLElement) contentEl.appendChild(opts.content);

  // control bindings
  el.querySelector('.close').addEventListener('click', (e) => { e.stopPropagation(); VOS.closeWindow(id); });
  el.querySelector('.minimize').addEventListener('click', (e) => { e.stopPropagation(); VOS.minimizeWindow(id); });
  el.querySelector('.maximize').addEventListener('click', (e) => { e.stopPropagation(); VOS.toggleMaximize(id); });
  el.addEventListener('mousedown', () => VOS.focusWindow(id));

  // title bar drag handled by global delegation? We'll attach
  const tb = el.querySelector('.title-bar');
  tb.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    VOS.startDrag(e, el);
  });
  const rh = el.querySelector('.resize-handle');
  rh.addEventListener('mousedown', (e) => { e.stopPropagation(); VOS.startResize(e, el); });

  el.style.display = 'flex';
  VOS.focusWindow(id);
  VOS.updateTaskbar();
  if (typeof opts.onMount === 'function') {
    try { opts.onMount({ windowId: id, contentEl, windowEl: el }); } catch (e) { console.error(e); }
  }
  /* Open animation runs after content mount so the very first painted frame
     is already mid-animation. Launch origin (Dock icon, desktop icon,
     Spotlight result…) is consumed once, then falls back to a gentle rise. */
  VOS.motion.openWindow(el, opts.origin !== undefined ? opts.origin : VOS.motion.consumeOrigin());
  return id;
};

/** Focus the topmost normal window (used after close/minimize). */
VOS.focusTopWindow = function () {
  const rest = [...VOS.windows.values()].filter(w => !w.minimized && w.anim !== 'closing');
  if (!rest.length) {
    const menuAppName = VOS.qs('#menu-app-name');
    if (menuAppName) menuAppName.textContent = 'Finder';
    return;
  }
  rest.sort((a, b) => (parseInt(b.el.style.zIndex, 10) || 0) - (parseInt(a.el.style.zIndex, 10) || 0));
  VOS.focusWindow(rest[0].id);
};

VOS.startDrag = function (e, el) {
  if (el.classList.contains('maximized') || el.dataset.busy) return;
  const rect = el.getBoundingClientRect();
  const parent = VOS.qs('#desktop').getBoundingClientRect();
  VOS.drag = { el, offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top, parent };
  el.classList.add('dragging');
  try { el.setPointerCapture && e.pointerId && el.setPointerCapture(e.pointerId); } catch (e) { }
};

VOS.startResize = function (e, el) {
  if (el.dataset.busy) return;
  const rect = el.getBoundingClientRect();
  VOS.resize = { el, startX: e.clientX, startY: e.clientY, w: rect.width, h: rect.height };
};

document.addEventListener('mousemove', (e) => {
  if (VOS.drag) {
    const d = VOS.drag;
    const parent = VOS.qs('#desktop').getBoundingClientRect();
    let x = e.clientX - d.offsetX - parent.left;
    let y = e.clientY - d.offsetY - parent.top;
    const maxX = parent.width - d.el.offsetWidth;
    const maxY = parent.height - d.el.offsetHeight;
    x = Math.max(0, Math.min(x, maxX));
    y = Math.max(0, Math.min(y, maxY));
    d.el.style.left = x + 'px';
    d.el.style.top = y + 'px';
  }
  if (VOS.resize) {
    const r = VOS.resize;
    const nw = Math.max(320, r.w + (e.clientX - r.startX));
    const nh = Math.max(200, r.h + (e.clientY - r.startY));
    r.el.style.width = nw + 'px';
    r.el.style.height = nh + 'px';
  }
});
document.addEventListener('mouseup', () => {
  if (VOS.drag) { VOS.drag.el.classList.remove('dragging'); VOS.drag = null; }
  VOS.resize = null;
});

/* ------------------------------------------------------------
   Window lifecycle transitions.
   Each window carries info.anim: null | 'closing' | 'minimizing' |
   'restoring' | 'maximizing' — conflicting transitions are ignored,
   and every transition has an idempotent finisher + a safety timeout
   so an interrupted animation can never strand a window.
   ------------------------------------------------------------ */

VOS.closeWindow = function (id) {
  const info = VOS.windows.get(id);
  if (!info || info.anim === 'closing') return; /* no duplicate close ops */
  const el = info.el;
  let closed = false;
  const finishClose = () => {
    if (closed) return;
    closed = true;
    info.anim = null;
    el.remove();
    VOS.windows.delete(id);
    VOS.updateTaskbar();
    const app = info.appId ? VOS.appById(info.appId) : null;
    if (app && typeof app.onClose === 'function') try { app.onClose(id); } catch (e) { }
    /* macOS behavior: the window beneath becomes active */
    VOS.focusTopWindow();
  };
  const visible = el.style.display !== 'none' && !info.minimized;
  if (VOS.reducedMotion() || !visible) { finishClose(); return; }
  info.anim = 'closing';
  VOS.motion.settle(el, 'lifecycle');   /* cancel a still-running open anim */
  el.style.pointerEvents = 'none';      /* closing windows ignore input */
  const a = VOS.motion.animate(el, [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: 'scale(.965) translateY(8px)' }
  ], { duration: VOS.motion.D.windowOut, easing: VOS.motion.E.out, track: 'lifecycle', keepFill: true, onFinish: finishClose });
  if (!a) { finishClose(); return; }
  setTimeout(finishClose, VOS.motion.D.windowOut + 200);
};

VOS.minimizeWindow = function (id) {
  const info = VOS.windows.get(id);
  if (!info || info.minimized || info.anim === 'closing' || info.anim === 'minimizing' || info.anim === 'restoring') return;
  const el = info.el;
  const finishMin = () => {
    if (info.anim !== 'minimizing') return;
    info.anim = null;
    info.minimized = true;
    el.style.display = 'none';
    el.style.pointerEvents = '';
    VOS.motion.settle(el, 'lifecycle');
    el.style.transform = '';
    el.style.opacity = '';
    VOS.updateTaskbar();
    VOS.focusTopWindow();
  };
  info.anim = 'minimizing';
  if (VOS.reducedMotion() || el.style.display === 'none') { finishMin(); return; }
  el.style.pointerEvents = 'none'; /* a flying window ignores input */
  const r = el.getBoundingClientRect();
  const target = VOS.motion.dockTargetRect(info.appId);
  const dx = target.x - (r.left + r.width / 2);
  const dy = target.y - (r.top + r.height / 2);
  const s = Math.max(.04, Math.min(.9, (target.w * .8) / Math.max(1, r.width)));
  const a = VOS.motion.animate(el, [
    { opacity: 1, transform: 'none' },
    { opacity: .15, transform: `translate(${dx}px, ${dy}px) scale(${s})` }
  ], { duration: VOS.motion.D.minimize, easing: VOS.motion.E.inOut, track: 'lifecycle', keepFill: true, onFinish: finishMin });
  if (!a) { finishMin(); return; }
  setTimeout(finishMin, VOS.motion.D.minimize + 220);
};

VOS.toggleMaximize = function (id) {
  const info = VOS.windows.get(id);
  if (!info || info.anim === 'closing' || info.anim === 'minimizing' || info.anim === 'restoring' || info.anim === 'maximizing') return;
  const el = info.el;
  const btn = el.querySelector('.maximize');
  /* FLIP: snapshot the frame, swap the class, animate old→new geometry */
  const before = { l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, br: parseFloat(getComputedStyle(el).borderRadius) || 0 };
  if (info.maximized) {
    el.classList.remove('maximized');
    el.style.width = info.oldW || '760px';
    el.style.height = info.oldH || '520px';
    el.style.top = info.oldT || '80px';
    el.style.left = info.oldL || '120px';
    info.maximized = false;
    if (btn) btn.textContent = '□';
  } else {
    info.oldW = el.style.width;
    info.oldH = el.style.height;
    info.oldT = el.style.top;
    info.oldL = el.style.left;
    el.classList.add('maximized');
    info.maximized = true;
    if (btn) btn.textContent = '❐';
  }
  VOS.focusWindow(id);
  if (VOS.reducedMotion()) return;
  const after = { l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, br: parseFloat(getComputedStyle(el).borderRadius) || 0 };
  if (before.l === after.l && before.t === after.t && before.w === after.w && before.h === after.h && before.br === after.br) return;
  info.anim = 'maximizing';
  el.dataset.busy = '1'; /* block drag/resize while the frame morphs */
  const done = () => { if (info.anim !== 'maximizing') return; info.anim = null; delete el.dataset.busy; };
  const a = VOS.motion.animate(el, [
    { left: before.l + 'px', top: before.t + 'px', width: before.w + 'px', height: before.h + 'px', borderRadius: before.br + 'px' },
    { left: after.l + 'px', top: after.t + 'px', width: after.w + 'px', height: after.h + 'px', borderRadius: after.br + 'px' }
  ], { duration: VOS.motion.D.frame, easing: VOS.motion.E.inOut, track: 'frame', onFinish: done, onCancel: done });
  if (!a) { done(); return; }
  setTimeout(done, VOS.motion.D.frame + 220);
};

VOS.restoreWindow = function (id) {
  const info = VOS.windows.get(id);
  if (!info) return;
  if (info.anim === 'closing' || info.anim === 'restoring' || info.anim === 'minimizing') return;
  if (!info.minimized) { VOS.focusWindow(id); return; } /* never duplicates a window */
  const el = info.el;
  info.minimized = false;
  el.style.display = 'flex';
  if (VOS.reducedMotion()) { VOS.focusWindow(id); VOS.updateTaskbar(); return; }
  info.anim = 'restoring';
  el.style.pointerEvents = 'none';
  const r = el.getBoundingClientRect();
  const target = VOS.motion.dockTargetRect(info.appId);
  const dx = target.x - (r.left + r.width / 2);
  const dy = target.y - (r.top + r.height / 2);
  const s = Math.max(.04, Math.min(.9, (target.w * .8) / Math.max(1, r.width)));
  const done = () => {
    if (info.anim !== 'restoring') return;
    info.anim = null;
    el.style.pointerEvents = '';
    el.style.transform = '';
    el.style.opacity = '';
  };
  const a = VOS.motion.animate(el, [
    { opacity: .15, transform: `translate(${dx}px, ${dy}px) scale(${s})` },
    { opacity: 1, transform: 'none' }
  ], { duration: VOS.motion.D.minimize, easing: VOS.motion.E.inOut, track: 'lifecycle', onFinish: done, onCancel: done });
  if (a) setTimeout(done, VOS.motion.D.minimize + 220);
  VOS.focusWindow(id);
  VOS.updateTaskbar();
};

VOS.getWindowContent = function (id) {
  const el = document.getElementById(id + '-content');
  return el;
};

/* ---------- Dock ---------- */
VOS.appIconHtml = function (app) {
  if (!app) return '';
  if (app.iconImg) return `<img src="${app.iconImg}" alt="">`;
  return `<span class="glyph">${VOS.escapeHtml(app.icon || '')}</span>`;
};

/** Dock launch semantics: focus/restore an existing window before opening a new one. */
VOS.dockLaunch = function (appId) {
  const wins = [...VOS.windows.values()].filter(w => w.appId === appId);
  if (wins.length) {
    wins.sort((a, b) => (parseInt(b.el.style.zIndex, 10) || 0) - (parseInt(a.el.style.zIndex, 10) || 0));
    const top = wins[0];
    if (top.minimized) VOS.restoreWindow(top.id); else VOS.focusWindow(top.id);
    return top.id;
  }
  return VOS.launchApp(appId);
};

VOS.renderPinnedTaskbar = function () {
  const container = VOS.qs('#taskbar-pinned');
  if (!container) return;
  container.innerHTML = '';
  (VOS.state.pinnedApps || []).forEach(appId => {
    const app = VOS.appById(appId);
    if (!app) return;
    const btn = document.createElement('button');
    btn.className = 'taskbar-icon';
    btn.dataset.appId = appId;
    btn.dataset.tip = app.name;
    btn.setAttribute('aria-label', app.name);
    btn.innerHTML = VOS.appIconHtml(app);
    btn.addEventListener('click', () => VOS.dockLaunch(appId));
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation();
      VOS.hideDockTooltip();
      VOS.showContextMenu(e, [
        { label: 'Open', action: () => VOS.dockLaunch(appId) },
        { label: 'Show in Finder', action: () => VOS.launchApp('fileexplorer') },
        { separator: true },
        {
          label: 'Keep in Dock', action: () => {
            if (!(VOS.state.pinnedApps || []).includes(appId)) {
              VOS.state.pinnedApps = (VOS.state.pinnedApps || []).concat(appId);
              VOS.saveState(); VOS.updateTaskbar();
            }
          }
        },
        {
          label: 'Remove from Dock', danger: true, action: () => {
            VOS.state.pinnedApps = (VOS.state.pinnedApps || []).filter(x => x !== appId);
            VOS.saveState(); VOS.updateTaskbar();
          }
        }
      ]);
    });
    // running indicator
    const hasOpen = [...VOS.windows.values()].some(w => w.appId === appId);
    if (hasOpen) btn.classList.add('running');
    // active if focused window belongs
    const focused = VOS.qs('.window.active');
    const info = focused ? VOS.windows.get(focused.id) : null;
    if (info && info.appId === appId) btn.classList.add('active');
    container.appendChild(btn);
  });
};

VOS.renderRunningTaskbar = function () {
  const container = VOS.qs('#taskbar-running');
  if (!container) return;
  container.innerHTML = '';
  const pinned = new Set(VOS.state.pinnedApps || []);
  // distinct apps with open windows that are not pinned
  const appsWithWindows = new Set();
  VOS.windows.forEach(w => { if (w.appId && !pinned.has(w.appId)) appsWithWindows.add(w.appId); });
  appsWithWindows.forEach(appId => {
    const app = VOS.appById(appId);
    if (!app) return;
    const btn = document.createElement('button');
    btn.className = 'taskbar-icon running';
    btn.dataset.appId = appId;
    btn.dataset.tip = app.name;
    btn.setAttribute('aria-label', app.name);
    btn.innerHTML = VOS.appIconHtml(app);
    btn.addEventListener('click', () => VOS.dockLaunch(appId));
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation();
      const win = [...VOS.windows.values()].find(w => w.appId === appId);
      VOS.showContextMenu(e, [
        { label: 'Open / Focus', action: () => win ? VOS.focusWindow(win.id) : VOS.launchApp(appId) },
        { label: 'Minimize', action: () => win && VOS.minimizeWindow(win.id) },
        { label: 'Close', danger: true, action: () => win && VOS.closeWindow(win.id) }
      ]);
    });
    const focused = VOS.qs('.window.active');
    const info = focused ? VOS.windows.get(focused.id) : null;
    if (info && info.appId === appId) btn.classList.add('active');
    container.appendChild(btn);
  });
  // separator + Trash (always present, macOS style)
  const sep = document.createElement('div');
  sep.className = 'dock-sep';
  sep.setAttribute('aria-hidden', 'true');
  container.appendChild(sep);
  const trash = document.createElement('button');
  const trashCount = (VOS.state.trash || []).length;
  trash.className = 'taskbar-icon dock-trash' + (trashCount ? ' has-trash' : '');
  trash.dataset.tip = trashCount ? `Trash (${trashCount})` : 'Trash';
  trash.setAttribute('aria-label', 'Trash');
  trash.innerHTML = '<span class="trash-body" aria-hidden="true"></span>';
  trash.addEventListener('click', () => VOS.openTrash());
  trash.addEventListener('contextmenu', (e) => {
    e.preventDefault(); e.stopPropagation();
    VOS.showContextMenu(e, [
      { label: 'Open', action: () => VOS.openTrash() },
      { label: 'Empty Trash…', danger: true, disabled: !trashCount, action: () => VOS.emptyTrash() }
    ]);
  });
  container.appendChild(trash);
};

VOS.updateTaskbar = function () { VOS.renderPinnedTaskbar(); VOS.renderRunningTaskbar(); };

/* ---------- Dock magnification, tooltips ---------- */
VOS.initDock = function () {
  const dock = VOS.qs('#taskbar');
  if (!dock || VOS._dockBound) return;
  VOS._dockBound = true;

  let raf = null, lastX = 0, inside = false;
  const MAG_RANGE = 150;   /* px falloff distance */
  const MAG_MAX = 0.5;     /* max extra scale */
  const items = () => VOS.qsa('.taskbar-icon, .start-button', dock);

  const apply = (clientX) => {
    items().forEach(el => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const d = Math.abs(clientX - (r.left + r.width / 2));
      let t = Math.max(0, 1 - d / MAG_RANGE);
      t = t * t * (3 - 2 * t); /* smoothstep — no neighbours snap, no layout shift */
      const scale = 1 + MAG_MAX * t;
      el.style.transform = t > 0.002 ? `scale(${scale.toFixed(3)})` : '';
    });
  };
  const reset = () => items().forEach(el => { el.style.transform = ''; });

  dock.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !VOS.sessionIs('desktop')) return;
    inside = true;
    lastX = e.clientX;
    if (raf != null) return;
    raf = requestAnimationFrame(() => { raf = null; if (inside) apply(lastX); });
  });
  dock.addEventListener('pointerleave', () => {
    inside = false;
    if (raf != null) { cancelAnimationFrame(raf); raf = null; }
    reset();
    VOS.hideDockTooltip();
  });
  dock.addEventListener('pointerenter', () => { inside = true; });

  /* tooltips */
  let tipEl = null;
  const tip = () => {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'dock-tooltip'; document.body.appendChild(tipEl); }
    return tipEl;
  };
  let tipTarget = null;
  dock.addEventListener('pointerover', (e) => {
    const el = e.target.closest('.taskbar-icon, .start-button');
    if (!el || !dock.contains(el)) return;
    const label = el.dataset.tip || el.getAttribute('aria-label');
    if (!label || el === tipTarget) return;
    tipTarget = el;
    const t = tip();
    t.textContent = label;
    const r = el.getBoundingClientRect();
    t.style.left = (r.left + r.width / 2) + 'px';
    t.style.top = (r.top - 10) + 'px';
    t.classList.add('visible');
  });
  dock.addEventListener('pointerout', (e) => {
    const el = e.target.closest('.taskbar-icon, .start-button');
    if (!el) return;
    const to = e.relatedTarget && dock.contains(e.relatedTarget) ? e.relatedTarget.closest('.taskbar-icon, .start-button') : null;
    if (to === el) return;
    if (tipTarget === el) { VOS.hideDockTooltip(); tipTarget = null; }
  });
  VOS.hideDockTooltip = function () {
    if (tipEl) tipEl.classList.remove('visible');
  };
};

/* ---------- Trash ---------- */
VOS.openTrash = function () {
  const items = (VOS.state.trash || []);
  if (!items.length) { VOS.notify({ title: 'Trash is empty', body: 'Deleted items appear here.' }); return; }
  const rows = items.map(it => `
    <div class="trash-row" data-id="${VOS.escapeHtml(it.id)}">
      <div class="trash-row-name">${VOS.escapeHtml(it.name || it.rootId)}</div>
      <div class="trash-row-meta">${it.count || 1} item${(it.count || 1) > 1 ? 's' : ''} · ${VOS.formatTime(it.deleted)}</div>
      <button class="trash-row-restore" data-act="restore">Put Back</button>
    </div>`).join('');
  const backdrop = document.createElement('div');
  backdrop.className = 'vos-modal-backdrop';
  backdrop.innerHTML = `<div class="vos-modal" style="width:420px">
      <h4>Trash</h4>
      <div class="trash-list">${rows}</div>
      <div class="actions"><button data-act="empty">Empty Trash</button><button class="primary" data-act="close">Done</button></div>
    </div>`;
  document.body.appendChild(backdrop);
  const close = () => VOS.motion.dismissModal(backdrop);
  backdrop.querySelector('[data-act="close"]').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  backdrop.querySelector('[data-act="empty"]').addEventListener('click', () => { close(); VOS.emptyTrash(); });
  backdrop.querySelectorAll('.trash-row-restore').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.closest('.trash-row').dataset.id;
      close();
      VOS.restoreTrashItem(id);
    });
  });
};

VOS.emptyTrash = async function () {
  const n = (VOS.state.trash || []).length;
  if (!n) return;
  const yes = await VOS.confirm(`Delete ${n} item${n > 1 ? 's' : ''} permanently?`);
  if (!yes) return;
  VOS.state.trash = [];
  VOS.saveState();
  VOS.updateTaskbar();
  VOS.notify({ title: 'Trash emptied', body: `${n} item${n > 1 ? 's' : ''} removed` });
};

VOS.restoreTrashItem = function (trashId) {
  const list = VOS.state.trash || [];
  const entry = list.find(x => x.id === trashId);
  if (!entry) return;
  const nodes = entry.nodes || {};
  Object.values(nodes).forEach(n => {
    if (!n) return;
    if (n.id === entry.rootId) {
      const parent = (n.parentId && VOS.fs.get(n.parentId)) ? n.parentId : VOS.fs.desktopId();
      n.parentId = parent;
      n.name = VOS.fs.uniqueName(parent, n.name);
    }
    VOS.state.fs[n.id] = n;
  });
  VOS.state.trash = list.filter(x => x.id !== trashId);
  VOS.saveState();
  VOS.renderDesktop();
  VOS.updateTaskbar();
  VOS.notify({ title: 'Restored', body: entry.name || 'Item', type: 'success' });
};

/* ---------- Subtle interface sounds (original, synthesized) ---------- */
VOS.audioCtx = null;
VOS.playSound = function (kind) {
  try {
    const settings = (VOS.state && VOS.state.settings) || {};
    if (settings.uiSounds === false) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!VOS.audioCtx) VOS.audioCtx = new AC();
    const ctx = VOS.audioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const vol = Math.max(0, Math.min(0.4, ((VOS.state && VOS.state.volume != null ? VOS.state.volume : 75) / 100) * 0.18));
    if (vol <= 0) return;
    const now = ctx.currentTime;
    const notes = {
      unlock: [[659.25, 0, 0.13], [987.77, 0.10, 0.20]],
      lock: [[523.25, 0, 0.14]],
      notify: [[783.99, 0, 0.18], [1046.5, 0.09, 0.24]],
      click: [[880, 0, 0.05]]
    }[kind];
    if (!notes) return;
    notes.forEach(([freq, t, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + t);
      gain.gain.exponentialRampToValueAtTime(vol, now + t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + dur + 0.03);
    });
  } catch (e) { /* audio is optional */ }
};

VOS.launchApp = function (appId) {
  const app = VOS.appById(appId);
  if (!app) { VOS.notify({ title: 'App not found', body: appId, type: 'error' }); return null; }
  const menuAppName = VOS.qs('#menu-app-name');
  if (menuAppName) menuAppName.textContent = app.name;
  // single instance
  const existing = [...VOS.windows.values()].find(w => w.appId === appId);
  if (existing && app.singleInstance !== false && VOS.windows.size > 0 && existing.minimized !== undefined) {
    // allow multiple for some apps; check property
  }
  if (app.singleInstance && existing) {
    if (existing.minimized) VOS.restoreWindow(existing.id); else VOS.focusWindow(existing.id);
    VOS.addToRecents(appId);
    return existing.id;
  }
  const winId = VOS.createWindow({
    appId,
    title: app.name,
    icon: app.iconImg ? `<img src="${app.iconImg}" alt="">` : app.icon,
    width: app.defaultWidth || 760,
    height: app.defaultHeight || 520
  });
  const info = VOS.windows.get(winId);
  const contentEl = VOS.qs('#' + winId + '-content');
  const ctx = {
    windowId: winId,
    appId,
    contentEl,
    windowEl: info.el,
    app,
    state: VOS.state,
    fs: VOS.fs,
    notify: VOS.notify,
    closeWindow: () => VOS.closeWindow(winId),
    focusWindow: () => VOS.focusWindow(winId),
    setTitle: (t) => { const title = info.el.querySelector('.window-title'); if (title) title.textContent = t; info.title = t; },
    launchApp: VOS.launchApp,
    saveState: VOS.saveState,
    ask: VOS.ask,
    confirm: VOS.confirm
  };
  info.ctx = ctx;
  try { app.open(ctx); }
  catch (e) { console.error('app open failed', e); contentEl.innerHTML = '<div style="padding:16px;color:#c00">Failed to open app: ' + VOS.escapeHtml(String(e)) + '</div>'; }
  VOS.addToRecents(appId);
  VOS.updateTaskbar();
  VOS.updateStartMenu();
  /* Dock launch feedback — only on a real new window (never on focus),
     and never while an existing window is merely being restored. */
  if (!VOS.reducedMotion()) {
    const dockIcon = document.querySelector('#taskbar .taskbar-icon[data-app-id="' + appId + '"]');
    if (dockIcon) {
      dockIcon.classList.remove('launching');
      void dockIcon.offsetWidth; /* restart the CSS pulse */
      dockIcon.classList.add('launching');
      clearTimeout(VOS._launchPulseT);
      VOS._launchPulseT = setTimeout(() => dockIcon.classList.remove('launching'), 640);
    }
  }
  return winId;
};

/* ---------- Notifications ---------- */
VOS.notify = function (opts) {
  opts = opts || {};
  /* "Notification banners" setting: banners are suppressed, but notifications
     are still recorded and shown in Notification Center (like macOS Focus). */
  const bannerOff = VOS.state && VOS.state.settings && VOS.state.settings.banners === false;
  if (!bannerOff) {
    const container = VOS.qs('#toast-container');
    if (container) {
      const toast = document.createElement('div');
      toast.className = 'toast ' + (opts.type || 'info');
      toast.innerHTML = `<div class="title">${VOS.escapeHtml(opts.title || 'Notification')}</div><div class="body">${VOS.escapeHtml(opts.body || '')}</div>`;
      container.appendChild(toast);
      setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(120%)'; toast.style.transition = 'all .3s ease'; setTimeout(() => toast.remove(), 320); }, 4000);
    }
  }
  const note = { id: 'n-' + Date.now(), title: opts.title || 'Notification', body: opts.body || '', type: opts.type || 'info', time: Date.now(), read: false };
  VOS.state.notifications = [note].concat(VOS.state.notifications || []).slice(0, 60);
  VOS.saveState();
  VOS.updateNotificationBadge();
  VOS.renderNotificationCenter();
};

VOS.updateNotificationBadge = function () {
  const badge = VOS.qs('#notification-badge');
  if (!badge) return;
  const unread = (VOS.state.notifications || []).filter(n => !n.read).length;
  if (unread > 0) { badge.textContent = unread > 9 ? '9+' : unread; badge.classList.remove('hidden'); }
  else badge.classList.add('hidden');
};

VOS.renderNotificationCenter = function () {
  const list = VOS.qs('#notification-list');
  const empty = VOS.qs('#notification-empty');
  if (!list) return;
  list.innerHTML = '';
  const notifs = VOS.state.notifications || [];
  if (notifs.length === 0) { empty && empty.classList.remove('hidden'); return; }
  empty && empty.classList.add('hidden');
  notifs.forEach(n => {
    const item = document.createElement('div');
    item.className = 'notification-item';
    item.innerHTML = `<button class="notif-close" aria-label="Dismiss">×</button><div class="title">${VOS.escapeHtml(n.title)}</div><div class="body">${VOS.escapeHtml(n.body)}</div><div class="time">${VOS.formatTime(n.time)}</div>`;
    item.querySelector('.notif-close').addEventListener('click', (e) => {
      e.stopPropagation();
      VOS.state.notifications = (VOS.state.notifications || []).filter(x => x.id !== n.id);
      VOS.saveState();
      VOS.updateNotificationBadge();
      VOS.renderNotificationCenter();
    });
    list.appendChild(item);
  });
};

VOS.formatTime = function (ts) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

/* ---------- Clock ---------- */
VOS.timeOptions = function () {
  const settings = (VOS.state && VOS.state.settings) || {};
  const opts = { hour: 'numeric', minute: '2-digit' };
  if (typeof settings.hour12 === 'boolean') opts.hour12 = settings.hour12;
  return opts;
};

VOS.updateClock = function () {
  const now = new Date();
  let timeStr = '';
  try { timeStr = now.toLocaleTimeString([], VOS.timeOptions()); }
  catch (e) { timeStr = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0'); }
  let longDate = '', shortDate = '';
  try { longDate = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }); }
  catch (e) { longDate = now.toDateString(); }
  try { shortDate = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }); }
  catch (e) { shortDate = now.toDateString(); }

  const setText = (sel, txt) => { const el = VOS.qs(sel); if (el) el.textContent = txt; };
  setText('#clock-time', timeStr);
  setText('#clock-date-text', shortDate);
  setText('#menu-clock', shortDate + '  ' + timeStr);
  setText('#lock-time', timeStr);
  setText('#lock-date', longDate);
};

VOS.updateSystemStatus = function () {
  const battery = (VOS.state && VOS.state.battery != null) ? VOS.state.battery : 87;
  setTextSafe('#menu-battery-pct', battery + '%');
  setTextSafe('#battery-text', battery + '%');
  const fill = VOS.qs('#battery-fill');
  if (fill) fill.style.width = battery + '%';
  const mfill = VOS.qs('#menu-battery-fill');
  if (mfill) mfill.setAttribute('width', String(Math.max(1, 18 * battery / 100)));
  const wifi = VOS.qs('#toggle-network');
  const netIcon = VOS.qs('#menu-status-group .menu-status');
  if (netIcon) netIcon.style.opacity = (VOS.state && VOS.state.network === false) ? '.35' : '';
  if (wifi) wifi.checked = (VOS.state.network !== false);
  const vol = VOS.qs('#cc-volume-value'); if (vol) vol.textContent = ((VOS.state && VOS.state.volume) || 75) + '%';
  const bri = VOS.qs('#cc-brightness-value'); if (bri) bri.textContent = ((VOS.state && VOS.state.brightness) || 80) + '%';
  const sounds = VOS.qs('#toggle-sounds');
  if (sounds) sounds.checked = !(VOS.state && VOS.state.settings && VOS.state.settings.uiSounds === false);
  VOS.syncCCTiles();
};
function setTextSafe(sel, txt) { const el = VOS.qs(sel); if (el) el.textContent = txt; }

/** Keeps Control Center tile visuals in sync with their switches. */
VOS.syncCCTiles = function () {
  const map = { 'toggle-network': 'cc-wifi', 'toggle-bluetooth': 'cc-bt', 'toggle-darkmode': 'cc-appearance', 'toggle-sounds': 'cc-sounds' };
  Object.keys(map).forEach(cbId => {
    const cb = VOS.qs('#' + cbId);
    const tile = VOS.qs('#' + map[cbId]);
    if (!cb || !tile) return;
    tile.classList.toggle('is-off', !cb.checked);
    tile.setAttribute('aria-pressed', String(!!cb.checked));
  });
};

VOS.startClock = function () {
  if (VOS._clockTimer) clearTimeout(VOS._clockTimer);
  const tick = () => {
    VOS.updateClock();
    /* re-sync exactly on the minute boundary */
    VOS._clockTimer = setTimeout(tick, 60000 - (Date.now() % 60000) + 250);
  };
  tick();
  VOS.updateSystemStatus();
};

/* ---------- Unlock / Boot ---------- */
/** Populates the lock screen from state (name, avatar, status, PIN UI). */
VOS.renderLockAuth = function () {
  const user = (VOS.state && VOS.state.user) || {};
  const name = user.name || 'User';
  const initial = (name[0] || 'V').toUpperCase();
  setTextSafe('#lock-name', name);
  setTextSafe('#lock-status', user.status || 'Available');
  const av = VOS.qs('#lock-avatar');
  if (av && av.textContent !== initial) av.textContent = initial;
  setTextSafe('#start-username', name);
  setTextSafe('#start-user-status', user.status || 'Available');
  setTextSafe('#menu-avatar-initial', initial);
  setTextSafe('#lock-battery-pct', ((VOS.state && VOS.state.battery != null) ? VOS.state.battery : 87) + '%');
  const sav = VOS.qs('#start-avatar');
  if (sav && sav.textContent !== initial) sav.textContent = initial;

  const hasPin = !!user.pin;
  const input = VOS.qs('#pin-input');
  const hint = VOS.qs('#lock-hint');
  const submit = VOS.qs('#lock-submit');
  if (input) { input.value = ''; input.disabled = false; }
  if (hint) { hint.classList.remove('is-error'); hint.textContent = hasPin ? 'Press Enter to log in' : 'Press Enter to continue'; }
  if (submit) { submit.classList.remove('is-active', 'is-busy'); submit.disabled = false; }
  VOS.updatePinDots('');
};

/** Redraws the PIN dot row. */
VOS.updatePinDots = function (value) {
  const dots = VOS.qs('#pin-dots');
  if (!dots) return;
  const v = value || '';
  dots.innerHTML = Array.from({ length: Math.max(4, v.length) })
    .map((_, i) => `<div class="pin-dot${i < v.length ? ' filled' : ''}"></div>`).join('');
};

/** Clears every inline style left behind by a session animation. */
VOS.resetLockVisuals = function () {
  const lock = VOS.qs('#lock-screen');
  if (!lock) return;
  lock.classList.remove('hidden', 'fade-out', 'unlocking', 'locking', 'is-visible');
  ['#lock-screen', '#lock-scrim'].forEach(sel => {
    const el = VOS.qs(sel);
    if (el) { el.style.opacity = ''; el.style.transform = ''; el.style.filter = ''; el.style.transition = ''; }
  });
  VOS.qsa('.lock-layer', lock).forEach(el => {
    el.style.opacity = ''; el.style.transform = ''; el.style.filter = ''; el.style.transition = '';
  });
};

/** Shows the lock screen in its resting state (entrance animation runs via CSS). */
VOS.showLockScreen = function () {
  const lock = VOS.qs('#lock-screen');
  const desktop = VOS.qs('#desktop');
  const menubar = VOS.qs('#menu-bar');
  const taskbar = VOS.qs('#taskbar');
  VOS.renderLockAuth();
  VOS.resetLockVisuals();
  if (desktop) { desktop.classList.add('hidden'); desktop.classList.remove('unlocking', 'locking'); }
  if (menubar) menubar.classList.add('hidden');
  if (taskbar) taskbar.classList.add('hidden');
  VOS.toggleSpotlight(false);
  VOS.toggleStartMenu(false);
  VOS.toggleQuickSettings(false);
  VOS.toggleNotificationCenter(false);
  VOS.togglePowerMenu(false);
  if (lock) {
    requestAnimationFrame(() => { if (lock) lock.classList.add('is-visible'); });
    if (!VOS.reducedMotion()) {
      setTimeout(() => {
        const input = VOS.qs('#pin-input');
        if (input && VOS.sessionIs('lockscreen')) input.focus();
      }, 430);
    }
  }
};

/** Lock the machine. `{ immediate: true }` skips animation (boot path). */
VOS.lock = function (opts) {
  opts = opts || {};
  const st = VOS.session.state;
  if (opts.immediate) {
    VOS.session.token++;
    VOS.cancelSessionAnims();
    if (st === 'desktop' || st === 'unlocking') VOS.setSession('locking');
    VOS.setSession('lockscreen');
    VOS.showLockScreen();
    return true;
  }
  if (st !== 'desktop') return false;
  if (!VOS.setSession('locking')) return false;
  const token = ++VOS.session.token;
  VOS.cancelSessionAnims();
  VOS.runLockAnimation(token);
  return true;
};

/**
 * Lock animation — menu bar retracts, Dock slides away, desktop contents
 * dissolve. The shared wallpaper layer never moves, so the reveal is
 * pixel-continuous with the lock screen behind it.
 */
VOS.runLockAnimation = async function (token) {
  const alive = () => token === VOS.session.token;
  const lock = VOS.qs('#lock-screen');
  const desktop = VOS.qs('#desktop');
  const menubar = VOS.qs('#menu-bar');
  const taskbar = VOS.qs('#taskbar');
  const reduced = VOS.reducedMotion();

  VOS.playSound('lock');
  VOS.toggleSpotlight(false);
  VOS.toggleStartMenu(false);
  VOS.toggleQuickSettings(false);
  VOS.toggleNotificationCenter(false);
  VOS.togglePowerMenu(false);
  const cs = VOS.qs('#context-menu'); if (cs) cs.classList.add('hidden');

  if (reduced) {
    if (desktop) desktop.classList.add('hidden');
    if (menubar) menubar.classList.add('hidden');
    if (taskbar) taskbar.classList.add('hidden');
    VOS.showLockScreen();
    VOS.setSession('lockscreen');
    return;
  }

  if (menubar) VOS.trackAnim(menubar, [
    { opacity: 1, transform: 'translateY(0)' },
    { opacity: 0, transform: 'translateY(-100%)' }
  ], { duration: 240, easing: 'cubic-bezier(.4,0,1,1)' });
  if (taskbar) VOS.trackAnim(taskbar, [
    { opacity: 1, transform: 'translate(-50%, 0)' },
    { opacity: 0, transform: 'translate(-50%, 130%)' }
  ], { duration: 300, delay: 40, easing: 'cubic-bezier(.4,0,1,1)' });
  if (desktop) VOS.trackAnim(desktop, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 60, easing: 'ease' });
  await VOS.delay(430);
  if (!alive()) return;

  VOS.cancelSessionAnims();
  if (menubar) menubar.classList.add('hidden');
  if (taskbar) taskbar.classList.add('hidden');
  if (desktop) { desktop.classList.add('hidden'); desktop.classList.remove('locking'); }
  VOS.showLockScreen();
  await VOS.delay(80);
  if (!alive()) return;
  VOS.setSession('lockscreen');
};

/** Shakes the password field and flags the hint after a failed sign-in. */
VOS.indicateAuthFailure = function () {
  const pin = VOS.qs('#lock-pin');
  const input = VOS.qs('#pin-input');
  const hint = VOS.qs('#lock-hint');
  if (pin) {
    pin.classList.remove('shake');
    void pin.offsetWidth; /* restart the CSS shake */
    pin.classList.add('shake');
    setTimeout(() => pin.classList.remove('shake'), 440);
  }
  if (hint) { hint.classList.add('is-error'); hint.textContent = 'Incorrect password. Try again.'; }
  if (input) { input.value = ''; input.disabled = false; input.focus(); }
  VOS.updatePinDots('');
  const submit = VOS.qs('#lock-submit');
  if (submit) { submit.classList.remove('is-active', 'is-busy'); submit.disabled = false; }
};

/**
 * Sign in.
 * Stage 1 (activation) → 2 (lock content exits with blur + scale) →
 * 3 (shared wallpaper desktop reveal) → 4 (staggered menu bar / Dock) →
 * 5 (interaction restored).
 */
VOS.unlock = function () {
  const st = VOS.session.state;
  if (st !== 'lockscreen') return false;
  const user = (VOS.state && VOS.state.user) || {};
  const input = VOS.qs('#pin-input');
  if (user.pin && (!input || input.value !== user.pin)) {
    VOS.indicateAuthFailure();
    return false;
  }
  if (input) input.value = '';
  VOS.updatePinDots('');
  if (!VOS.setSession('authenticating')) return false;
  const token = ++VOS.session.token;
  VOS.cancelSessionAnims();
  VOS.runUnlockAnimation(token);
  return true;
};

VOS.runUnlockAnimation = async function (token) {
  const alive = () => token === VOS.session.token;
  const lock = VOS.qs('#lock-screen');
  const desktop = VOS.qs('#desktop');
  const menubar = VOS.qs('#menu-bar');
  const taskbar = VOS.qs('#taskbar');
  const reduced = VOS.reducedMotion();
  const submit = VOS.qs('#lock-submit');
  const input = VOS.qs('#pin-input');

  /* Stage 1 — activation feedback while the (simulated) credential is checked */
  if (submit) { submit.classList.add('is-active', 'is-busy'); submit.disabled = true; }
  if (input) input.disabled = true;
  VOS.playSound('unlock');
  await VOS.delay(reduced ? 0 : 170);
  if (!alive()) return;
  if (!VOS.setSession('unlocking')) return;

  /* Stage 2 — lock content exits: blur + scale + fade, staggered per layer */
  if (!reduced) {
    if (lock) lock.classList.remove('is-visible');
    const layers = VOS.qsa('.lock-layer', lock);
    layers.forEach((el, i) => {
      VOS.trackAnim(el, [
        { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0px)' },
        { opacity: 0, transform: 'translateY(-16px) scale(.965)', filter: 'blur(12px)' }
      ], { duration: 400, delay: i * 40, easing: 'cubic-bezier(.4,0,.25,1)' });
    });
    const auth = VOS.qs('#lock-auth');
    if (auth && layers.indexOf(auth) === -1 && !auth.classList.contains('lock-layer')) {
      VOS.trackAnim(auth, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease' });
    }
    const scrim = VOS.qs('#lock-scrim');
    if (scrim) VOS.trackAnim(scrim, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease' });
    await VOS.delay(470);
    if (!alive()) return;
  }

  /* Stage 3 — desktop reveal over the same shared wallpaper layer */
  VOS.cancelSessionAnims();
  if (lock) { lock.classList.add('hidden'); lock.classList.remove('unlocking'); }
  if (desktop) {
    desktop.classList.remove('hidden', 'locking');
    if (!reduced) VOS.trackAnim(desktop, [{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' });
  }
  VOS.updateClock();
  VOS.updateSystemStatus();
  await VOS.delay(reduced ? 0 : 300);
  if (!alive()) return;

  /* Stage 4 — menu bar slides down, then the Dock rises (staggered) */
  if (menubar) {
    menubar.classList.remove('hidden');
    if (!reduced) VOS.trackAnim(menubar, [
      { opacity: 0, transform: 'translateY(-100%)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 320, easing: 'cubic-bezier(.22,.61,.36,1)' });
  }
  await VOS.delay(reduced ? 0 : 150);
  if (!alive()) return;
  if (taskbar) {
    taskbar.classList.remove('hidden');
    if (!reduced) VOS.trackAnim(taskbar, [
      { opacity: 0, transform: 'translate(-50%, 130%)' },
      { opacity: 1, transform: 'translate(-50%, 0)' }
    ], { duration: 420, delay: 40, easing: 'cubic-bezier(.22,.61,.36,1)' });
  }
  await VOS.delay(reduced ? 0 : 460);
  if (!alive()) return;

  /* Stage 5 — interaction restored */
  VOS.cancelSessionAnims();
  if (submit) { submit.classList.remove('is-active', 'is-busy'); submit.disabled = false; }
  if (input) input.disabled = false;
  if (!VOS.setSession('desktop')) return;
  if (desktop) desktop.classList.remove('unlocking', 'locking');
  if (VOS.focusWindow && VOS.qs('.window.active')) VOS.focusWindow(VOS.qs('.window.active'));
  VOS.toggleSpotlight(false);
  VOS.updateTaskbar();
  if (!VOS._welcomed) {
    VOS._welcomed = true;
    setTimeout(() => {
      if (VOS.sessionIs('desktop')) VOS.notify({ title: 'Welcome to VOS', body: 'Double-click an icon to get started.', type: 'success' });
    }, 500);
  }
};

/**
 * Startup progress runs on its own clock — it is deliberately decoupled from
 * initialization, and it NEVER reports 100% while init is still running.
 * `initPromise` gates completion; `FLOOR` keeps the animation from flashing by.
 */
VOS.runStartupProgress = async function (initPromise, opts) {
  opts = opts || {};
  const bar = VOS.qs('#boot-progress-bar');
  const wrap = VOS.qs('.boot-progress');
  const FLOOR = opts.floor || 1500;   /* minimum time the bar animates for */
  const CAP = 92;                     /* ceiling until init completes */
  const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let initDone = false;
  Promise.resolve(initPromise).then(() => { initDone = true; }, () => { initDone = true; });
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const set = p => {
    p = Math.max(0, Math.min(100, Math.round(p)));
    if (bar) bar.style.width = p + '%';
    if (wrap) wrap.setAttribute('aria-valuenow', String(p));
  };
  let p = 0;
  for (; ;) {
    const el = now() - t0;
    const t = Math.min(1, el / FLOOR);
    /* ease-out crawl: quick start, slows as it approaches the cap */
    p = Math.max(p, (1 - Math.pow(1 - t, 2.2)) * CAP);
    set(p);
    if (initDone && el >= FLOOR) break;
    await VOS.delay(80);
  }
  /* only now is it allowed to complete */
  for (const v of [Math.max(p, 97), 100]) { set(v); await VOS.delay(130); }
};

VOS.boot = async function () {
  document.documentElement.dataset.session = 'booting';
  VOS.loadState();
  VOS.ensureState();
  /* --- migrations: additive only, never resets existing user data --- */
  if (!VOS.state.pinnedApps) VOS.state.pinnedApps = ['fileexplorer', 'browser', 'notepad', 'calculator', 'settings'];
  if (!VOS.state.startPinned) VOS.state.startPinned = ['fileexplorer', 'browser', 'notepad', 'calculator', 'settings', 'terminal', 'paint', 'calendar'];
  if (!VOS.state.recents) VOS.state.recents = [];
  if (!VOS.state.notifications) VOS.state.notifications = [];
  if (!VOS.state.fs) VOS.state.fs = makeDefaultState().fs;
  if (!Array.isArray(VOS.state.trash)) VOS.state.trash = [];
  if (!VOS.state.windowPositions) VOS.state.windowPositions = {};
  if (VOS.state.winCounter == null) VOS.state.winCounter = 0;
  if (!VOS.state.settings) VOS.state.settings = {};
  if (VOS.state.settings.uiSounds === undefined) VOS.state.settings.uiSounds = true;
  if (VOS.state.settings.animations === undefined) VOS.state.settings.animations = true;
  if (!VOS.state.wallpaper) VOS.state.wallpaper = 'dark.jpg';

  VOS.el.boot = VOS.qs('#boot-screen');
  VOS.el.bootBar = VOS.qs('#boot-progress-bar');
  VOS.el.bootStatus = VOS.qs('#boot-status');
  VOS.el.lock = VOS.qs('#lock-screen');
  VOS.el.desktop = VOS.qs('#desktop');
  VOS.el.taskbar = VOS.qs('#taskbar');
  VOS.el.menuBar = VOS.qs('#menu-bar');

  VOS.applyTheme();
  VOS.applyWallpaper();
  VOS.startClock();
  VOS.renderLockAuth();

  /* Initialization runs concurrently with the independent progress clock. */
  const initPromise = (async () => {
    VOS.ensureAppShortcuts();
    VOS.iconifyApps();
    VOS.renderDesktop();
    VOS.bindUI();
    VOS.bindMenuBarExtras();
    VOS.updateTaskbar();
    VOS.updateNotificationBadge();
    VOS.initDock();
    VOS.updateClock();
    VOS.saveState();
    return true;
  })();

  await VOS.runStartupProgress(initPromise);
  try { await initPromise; }
  catch (e) { console.error('[VOS] initialization error', e); }

  if (VOS.el.bootStatus) VOS.el.bootStatus.textContent = 'Ready';
  if (VOS.el.boot) VOS.el.boot.classList.add('fade-out');
  await VOS.delay(VOS.reducedMotion() ? 90 : 640);
  if (VOS.el.boot) VOS.el.boot.classList.add('hidden');

  VOS.setSession('lockscreen');
  VOS.showLockScreen();
  VOS.booted = true;
};

VOS.ensureState = function () {
  if (!VOS.state) VOS.loadState();
  if (!VOS.state.fs) VOS.state.fs = makeDefaultState().fs;
  if (!VOS.state.desktopFolderId) VOS.state.desktopFolderId = 'folder-desktop';
  if (!VOS.state.fs[VOS.state.desktopFolderId]) {
    const d = makeDefaultState().fs['folder-desktop'];
    VOS.state.fs[VOS.state.desktopFolderId] = d;
  }
  // ensure root
  if (!VOS.state.fs.root) VOS.state.fs.root = makeDefaultState().fs.root;
};

VOS.ensureAppShortcuts = function () {
  const deskId = VOS.fs.desktopId();
  const existing = new Set(VOS.fs.list(deskId).filter(n => n.type === 'shortcut').map(n => n.appId));
  VOS.apps.forEach(app => {
    if (app.desktopShortcut && !existing.has(app.id)) {
      VOS.fs.createShortcut(deskId, app.name, app.id);
    }
  });
};

/* ---------- Theme / Wallpaper ---------- */
VOS.applyTheme = function () {
  const settings = (VOS.state && VOS.state.settings) ? VOS.state.settings : {};
  const darkMode = !!settings.darkMode;
  const theme = (VOS.state && VOS.state.theme) || '';
  if (darkMode) {
    document.documentElement.setAttribute('data-theme', 'midnight');
  } else if (theme) {
    document.documentElement.setAttribute('data-theme', theme);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  document.documentElement.style.colorScheme = (darkMode || theme !== 'light') ? 'dark' : 'light';
  if (VOS.state && VOS.state.accent) document.documentElement.style.setProperty('--accent', VOS.state.accent);
  /* Transparency setting drives the reduced-glass mode in css/apps.css */
  document.documentElement.dataset.transparency = (settings.transparency === false) ? 'off' : 'on';
  /* Animations setting drives the CSS dampener in css/glass.css */
  document.documentElement.dataset.motion = (settings.animations === false) ? 'off' : 'on';
};

/** Applies the wallpaper to the single shared `#wallpaper` layer (lock + desktop). */
VOS.applyWallpaper = function () {
  const wp = VOS.qs('#wallpaper');
  const state = VOS.state || {};
  const brightness = Math.max(0.5, (state.brightness != null ? state.brightness : 80) / 100);
  const w = state.wallpaper || 'dark.jpg';
  const isImage = w && w.endsWith && (w.endsWith('.jpg') || w.endsWith('.png') || w.endsWith('.jpeg') || w.startsWith('data:'));
  if (wp) {
    if (isImage) {
      wp.style.backgroundImage = `url('${w}')`;
      wp.style.backgroundSize = 'cover';
      wp.style.backgroundPosition = 'center';
      wp.style.backgroundRepeat = 'no-repeat';
    } else {
      const presets = {
        aurora: 'linear-gradient(135deg,#0f2027,#203a43,#2c5364)',
        sunset: 'linear-gradient(135deg,#2d1b2e,#6a3093,#a044ff)',
        ocean: 'linear-gradient(135deg,#0c1d2b,#112a3a,#153a4a)',
        midnight: 'linear-gradient(135deg,#0d1117,#161b22,#21262d)',
        default: 'linear-gradient(135deg,#1a1a2e,#16213e)'
      };
      wp.style.backgroundImage = presets[w] || presets.default;
      wp.style.backgroundSize = '';
      wp.style.backgroundPosition = '';
    }
    wp.style.filter = `brightness(${brightness})`;
  }
  const desktop = VOS.qs('#desktop');
  if (desktop) {
    const dim = desktop.querySelector('.desktop-dim');
    if (dim) dim.style.opacity = Math.max(0, (100 - (state.brightness != null ? state.brightness : 80)) / 200);
  }
};

/* ---------- Desktop ---------- */
VOS.renderDesktop = function () {
  const container = VOS.qs('#desktop-icons');
  if (!container) return;
  container.innerHTML = '';
  const deskId = VOS.fs.desktopId();
  VOS.fs.list(deskId).forEach(node => {
    const icon = document.createElement('div');
    icon.className = 'desktop-icon';
    icon.dataset.nodeId = node.id;
    let imgHtml = '';
    if (node.type === 'shortcut') {
      const app = VOS.appById(node.appId);
      const ico = app && app.iconImg ? `<img src="${app.iconImg}" alt="">` : VOS.nodeIconHtml(node);
      imgHtml = `<div class="desktop-icon-img">${ico}</div>`;
    } else {
      imgHtml = `<div class="desktop-icon-img">${VOS.nodeIconHtml(node)}</div>`;
    }
    icon.innerHTML = `${imgHtml}<div class="desktop-icon-label">${VOS.escapeHtml(node.name)}</div>`;
    icon.addEventListener('dblclick', () => VOS.openNode(node));
    icon.addEventListener('contextmenu', (e) => VOS.showIconContextMenu(e, node.id));
    // single click select
    icon.addEventListener('click', () => {
      VOS.qsa('.desktop-icon').forEach(i => i.classList.remove('selected'));
      icon.classList.add('selected');
    });
    container.appendChild(icon);
  });
};

VOS.openNode = function (node) {
  if (!node) return;
  if (node.type === 'shortcut') {
    VOS.launchApp(node.appId);
  } else if (node.type === 'folder') {
    VOS.launchApp('fileexplorer');
    // tell explorer to navigate? set global
    VOS.state.currentFolder = node.id;
    VOS.saveState();
  } else {
    // open file by extension
    const name = node.name.toLowerCase();
    if (name.endsWith('.txt') || name.endsWith('.md') || name.endsWith('.json') || name.endsWith('.js')) {
      VOS.launchApp('notepad');
      // inject open? not immediate; load via recents? We'll set a pending file
      VOS.pendingOpenFile = node.id;
    } else {
      VOS.notify({ title: 'Cannot open file', body: node.name, type: 'warning' });
    }
  }
};

/* ---------- Desktop Context Menu ---------- */
VOS.showDesktopContextMenu = function (e) {
  VOS.showContextMenu(e, [
    {
      label: 'New Folder', icon: '📁', action: async () => {
        const name = await VOS.ask('New Folder', 'New Folder');
        if (name) { VOS.fs.createFolder(VOS.fs.desktopId(), name); VOS.renderDesktop(); VOS.notify({ title: 'Created', body: name }); }
      }
    },
    {
      label: 'New Text File', icon: '📄', action: async () => {
        const name = await VOS.ask('New Text File', 'New Text.txt');
        if (name) { VOS.fs.createFile(VOS.fs.desktopId(), name, ''); VOS.renderDesktop(); }
      }
    },
    { separator: true },
    { label: 'Sort by Name', icon: '↓', action: () => { VOS.renderDesktop(); } },
    { label: 'Refresh', icon: '↻', action: () => { VOS.renderDesktop(); VOS.notify({ title: 'Refreshed', body: 'Desktop updated', type: 'success' }); } },
    { label: 'Change Wallpaper', icon: '🖼️', action: () => VOS.launchApp('settings') },
    { label: 'Liquid Glass Lens', icon: '🔍', action: () => { if (VOS.liquidGlass && VOS.liquidGlass.toggleLens) VOS.liquidGlass.toggleLens(); } },
    { separator: true },
    { label: 'Display Settings', icon: '⚙️', action: () => VOS.launchApp('settings') }
  ]);
};

VOS.showIconContextMenu = function (e, nodeId) {
  const node = VOS.fs.get(nodeId);
  if (!node) return;
  const items = [
    { label: 'Open', icon: '▶', action: () => VOS.openNode(node) },
    {
      label: 'Rename', icon: '✏️', action: async () => {
        const name = await VOS.ask('Rename', node.name);
        if (name && name !== node.name) { VOS.fs.rename(nodeId, name); VOS.renderDesktop(); }
      }
    },
    {
      label: 'Delete', icon: '🗑️', danger: true, action: async () => {
        const yes = await VOS.confirm(`Delete "${node.name}"?`);
        if (yes) { VOS.fs.deleteNode(nodeId); VOS.renderDesktop(); VOS.notify({ title: 'Deleted', body: node.name }); }
      }
    },
    { separator: true },
    {
      label: 'Properties', icon: 'ℹ️', action: () => {
        const info = `Name: ${node.name}\nType: ${node.type}\nPath: ${VOS.fs.path(nodeId)}\nSize: ${node.content ? node.content.length + ' bytes' : '-'}`;
        VOS.alertDialog(info, 'Properties');
      }
    }
  ];
  if (node.type === 'shortcut') {
    // maybe remove pin
    items.splice(2, 0, { label: 'Unpin from desktop', icon: '📌', action: () => { VOS.fs.deleteNode(nodeId); VOS.renderDesktop(); } });
  }
  VOS.showContextMenu(e, items);
};

/* ---------- Generic Context Menu ---------- */
/** Small SVG glyphs for context menus (keeps menus off emoji). */
VOS._menuSvg = (inner, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || '0 0 16 16'}" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
VOS.menuIcon = function (name) {
  const s = VOS._menuSvg;
  switch (name) {
    case 'check': return s('<path d="M3.4 8.4 6.4 11.4 12.6 4.9"/>');
    case 'open': return s('<path d="M3 8h8M8.5 4.5 12 8l-3.5 3.5"/>');
    case 'new': return s('<path d="M8 3v10M3 8h10"/>');
    case 'folder': return s('<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.2l1.4 1.6h5.4A1.5 1.5 0 0 1 14 6.1v5.4A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5z"/>');
    case 'file': return s('<path d="M4 2.5h5l3 3v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z"/><path d="M9 2.5v3h3"/>');
    case 'rename': return s('<path d="M11.2 2.8a1.4 1.4 0 0 1 2 2L6.4 11.6l-2.9.9.9-2.9z"/>');
    case 'copy': return s('<rect x="5.5" y="5.5" width="8" height="8" rx="1.2"/><path d="M10.5 5.5v-2A1 1 0 0 0 9.5 2.5h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>');
    case 'trash': return s('<path d="M3 4.5h10M6.5 4.5v-1a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1M4.5 4.5l.6 8a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.6-8"/>');
    case 'info': return s('<circle cx="8" cy="8" r="5.7"/><path d="M8 7.4v3.2M8 5.3v.1"/>');
    case 'pin': return s('<path d="M6 2.5h4l-.6 4 2.1 2.2H4.5L6.6 6.5z"/><path d="M8 8.8v4.7"/>');
    case 'up': return s('<path d="M8 13V4M4.5 7.5 8 4l3.5 3.5"/>');
    case 'down': return s('<path d="M8 3v9M4.5 8.5 8 12l3.5-3.5"/>');
    case 'sort': return s('<path d="M4.5 4.5h8M4.5 8h5.5M4.5 11.5h3"/>');
    case 'refresh': return s('<path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.6V5h-2.4"/>');
    case 'grid': return s('<rect x="2.6" y="2.6" width="4.4" height="4.4" rx="1"/><rect x="9" y="2.6" width="4.4" height="4.4" rx="1"/><rect x="2.6" y="9" width="4.4" height="4.4" rx="1"/><rect x="9" y="9" width="4.4" height="4.4" rx="1"/>');
    case 'list': return s('<path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.8 4h.1M2.8 8h.1M2.8 12h.1"/>');
    case 'search': return s('<circle cx="7.2" cy="7.2" r="4"/><path d="M10.2 10.2 13.4 13.4"/>');
    case 'back': return s('<path d="M10 3 5.5 8l4.5 5"/>');
    case 'fwd': return s('<path d="M6 3l4.5 5L6 13"/>');
    case 'save': return s('<path d="M3.5 3.5h7l3 3v7a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><path d="M5.5 3.5v3.5h5M5.5 13.5V9.8h5"/>');
    case 'plus': return s('<path d="M8 3v10M3 8h10"/>');
    case 'play': return s('<path d="M5.5 3.8 12 8l-6.5 4.2z"/>');
    case 'star': return s('<path d="m8 3 1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 11.8l-3.4 1.7.7-3.8-2.8-2.7 3.8-.5z"/>');
    case 'download': return s('<path d="M8 2.6v7M5 7l3 3 3-3M3 12.8h10"/>');
    case 'edit': return s('<path d="M9.8 3.2a1.4 1.4 0 0 1 2 2L6 11l-3 .9.9-3z"/>');
    case 'share': return s('<path d="M8 10.5V2.8M5.4 5.4 8 2.8l2.6 2.6M4 8.5H3.2a.7.7 0 0 0-.7.7v3.6a.7.7 0 0 0 .7.7h9.6a.7.7 0 0 0 .7-.7V9.2a.7.7 0 0 0-.7-.7H12"/>');
    default: return s('<circle cx="8" cy="8" r="5.5"/>');
  }
};

VOS.showContextMenu = function (e, items) {
  e.preventDefault();
  e.stopPropagation();
  // use #context-menu
  const menu = VOS.qs('#context-menu');
  if (!menu) return;
  /* clear any lingering exit state before rebuilding */
  VOS.motion.prepareMenu(menu);
  menu.innerHTML = '';
  items.forEach(it => {
    if (it.separator) {
      const sep = document.createElement('div');
      sep.className = 'context-menu-separator';
      menu.appendChild(sep);
      return;
    }
    const el = document.createElement('div');
    el.className = 'context-menu-item' + (it.danger ? ' danger' : '');
    const glyph = it.iconHtml || (it.icon ? `<span>${it.icon}</span>` : '');
    el.innerHTML = `${glyph}<span>${VOS.escapeHtml(it.label)}</span>`;
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      menu.classList.add('hidden');
      if (it.action) try { it.action(); } catch (err) { console.error(err); }
    });
    menu.appendChild(el);
  });
  // position
  const x = e.clientX;
  const y = e.clientY;
  menu.style.left = '0px';
  menu.style.top = '0px';
  menu.classList.remove('hidden');
  const rect = menu.getBoundingClientRect();
  const mx = Math.min(x, window.innerWidth - rect.width - 8);
  const my = Math.min(y, window.innerHeight - rect.height - 8);
  menu.style.left = Math.max(8, mx) + 'px';
  menu.style.top = Math.max(8, my) + 'px';

  const hide = () => {
    document.removeEventListener('click', hide);
    document.removeEventListener('contextmenu', hide);
    VOS.motion.hideMenu(menu); /* animated exit for outside dismissal */
  };
  setTimeout(() => { document.addEventListener('click', hide); document.addEventListener('contextmenu', hide); }, 10);
};

/* ---------- Dialogs ---------- */
VOS.ask = function (title, defaultValue) {
  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = 'vos-modal-backdrop';
    backdrop.innerHTML = `<div class="vos-modal"><h4>${VOS.escapeHtml(title || 'Input')}</h4><input type="text" value="${VOS.escapeHtml(defaultValue || '')}"><div class="actions"><button data-act="cancel">Cancel</button><button class="primary" data-act="ok">OK</button></div></div>`;
    document.body.appendChild(backdrop);
    const input = backdrop.querySelector('input');
    input.focus();
    input.select();
    const close = (val) => { VOS.motion.dismissModal(backdrop); resolve(val); };
    // keep raw input value
    backdrop.querySelector('[data-act="ok"]').onclick = () => close(input.value);
    backdrop.querySelector('[data-act="cancel"]').addEventListener('click', () => close(null));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') close(input.value);
      if (e.key === 'Escape') close(null);
    });
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(null); });
  });
};

VOS.confirm = function (message) {
  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = 'vos-modal-backdrop';
    backdrop.innerHTML = `<div class="vos-modal"><h4>Confirm</h4><div style="font-size:13px;opacity:.85">${VOS.escapeHtml(message)}</div><div class="actions"><button data-act="cancel">Cancel</button><button class="primary" data-act="ok">OK</button></div></div>`;
    document.body.appendChild(backdrop);
    const close = (v) => { VOS.motion.dismissModal(backdrop); resolve(v); };
    backdrop.querySelector('[data-act="ok"]').addEventListener('click', () => close(true));
    backdrop.querySelector('[data-act="cancel"]').addEventListener('click', () => close(false));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(false); });
    const esc = (e) => { if (e.key === 'Escape') { close(false); document.removeEventListener('keydown', esc); } };
    document.addEventListener('keydown', esc);
  });
};

VOS.alertDialog = function (message, title) {
  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = 'vos-modal-backdrop';
    backdrop.innerHTML = `<div class="vos-modal"><h4>${VOS.escapeHtml(title || 'Info')}</h4><div style="font-size:13px;opacity:.85;white-space:pre-wrap">${VOS.escapeHtml(message)}</div><div class="actions"><button class="primary" data-act="ok">OK</button></div></div>`;
    document.body.appendChild(backdrop);
    const close = () => { backdrop.remove(); resolve(); };
    backdrop.querySelector('[data-act="ok"]').addEventListener('click', close);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  });
};

/* ---------- Start Menu ---------- */
VOS.updateStartMenu = function () {
  // pinned tiles (left)
  const pinnedEl = VOS.qs('#start-pinned');
  if (pinnedEl) {
    pinnedEl.innerHTML = '';
    (VOS.state.startPinned || []).forEach(appId => {
      const app = VOS.appById(appId);
      if (!app) return;
      const tile = document.createElement('div');
      tile.className = 'start-tile';
      tile.title = app.name;
      tile.innerHTML = `<div class="icon">${app.iconImg ? `<img src="${app.iconImg}" style="width:24px;height:24px">` : app.icon}</div><div class="label">${VOS.escapeHtml(app.name)}</div>`;
      tile.addEventListener('click', () => { VOS.launchApp(appId); VOS.toggleStartMenu(false); });
      pinnedEl.appendChild(tile);
    });
  }
  // recommended
  const recEl = VOS.qs('#start-recommended');
  if (recEl) {
    const recents = (VOS.state.recents || []).slice(0, 6);
    recEl.innerHTML = `<h4>Recommended</h4>`;
    if (recents.length === 0) {
      recEl.innerHTML += `<div style="opacity:.5;font-size:12px;padding:8px">No recent apps</div>`;
    } else {
      recents.forEach(appId => {
        const app = VOS.appById(appId);
        if (!app) return;
        const item = document.createElement('div');
        item.className = 'start-app-item';
        item.style.gridTemplateColumns = 'none';
        item.style.flexDirection = 'row';
        item.style.justifyContent = 'flex-start';
        item.style.padding = '6px 8px';
        item.innerHTML = `<div class="icon" style="width:28px;height:28px;font-size:16px">${app.iconImg ? `<img src="${app.iconImg}" style="width:22px;height:22px">` : app.icon}</div><div class="label" style="font-size:12px">${VOS.escapeHtml(app.name)}</div>`;
        item.addEventListener('click', () => { VOS.launchApp(appId); VOS.toggleStartMenu(false); });
        recEl.appendChild(item);
      });
    }
  }
  // all apps grid
  VOS.renderStartAppsGrid();
};

VOS.renderStartAppsGrid = function (filter) {
  const grid = VOS.qs('#start-apps-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const q = (filter || '').toLowerCase().trim();
  const apps = (VOS.apps || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  apps.forEach(app => {
    if (q && !app.name.toLowerCase().includes(q) && !(app.category || '').toLowerCase().includes(q)) return;
    const item = document.createElement('div');
    item.className = 'start-app-item';
    item.innerHTML = `<div class="icon">${app.iconImg ? `<img src="${app.iconImg}" alt="">` : app.icon}</div><div class="label">${VOS.escapeHtml(app.name)}</div>`;
    item.addEventListener('click', () => { VOS.launchApp(app.id); VOS.toggleStartMenu(false); });
    grid.appendChild(item);
  });
};

VOS.toggleStartMenu = function (show) {
  const menu = VOS.qs('#start-menu');
  if (!menu) return;
  const exit = () => VOS.motion.hideOverlay(menu, '.start-menu-panel', { down: true });
  if (show === true) {
    VOS.motion.prepareOverlay(menu, '.start-menu-panel');
    menu.classList.remove('hidden');
    VOS.updateStartMenu();
    const search = VOS.qs('#start-search-input');
    if (search) { search.value = ''; search.focus(); }
  } else if (show === false) {
    exit();
  } else {
    if (menu.classList.contains('hidden') || menu._panelExiting) VOS.toggleStartMenu(true);
    else exit();
  }
};

/* ---------- Search ---------- */
VOS.performSearch = function (q) {
  const container = VOS.qs('#search-results');
  if (!container) return;
  q = (q || '').trim().toLowerCase();
  if (!q) { container.classList.add('hidden'); return; }
  container.innerHTML = '';
  container.classList.remove('hidden');

  // Apps
  const apps = VOS.apps.filter(a => a.name.toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q));
  if (apps.length) {
    const g = document.createElement('div');
    g.className = 'search-result-group';
    g.textContent = 'Apps';
    container.appendChild(g);
    apps.slice(0, 8).forEach(a => {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      item.innerHTML = `<div class="icon">${a.iconImg ? `<img src="${a.iconImg}" style="width:24px;height:24px">` : a.icon}</div><div>${VOS.escapeHtml(a.name)}<div style="opacity:.5;font-size:11px">${VOS.escapeHtml(a.category || '')}</div></div>`;
      item.addEventListener('click', () => { VOS.launchApp(a.id); container.classList.add('hidden'); const si = VOS.qs('#search-input'); if (si) si.value = ''; });
      container.appendChild(item);
    });
  }
  // Files
  const files = Object.values(VOS.state.fs || {}).filter(n => n.name.toLowerCase().includes(q) && n.type !== 'folder').slice(0, 8);
  if (files.length) {
    const g = document.createElement('div');
    g.className = 'search-result-group';
    g.textContent = 'Files';
    container.appendChild(g);
    files.forEach(n => {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      item.innerHTML = `<div class="icon">${VOS.nodeIconHtml(n)}</div><div>${VOS.escapeHtml(n.name)}<div style="opacity:.5;font-size:11px">${VOS.escapeHtml(VOS.fs.path(n.id))}</div></div>`;
      item.addEventListener('click', () => { VOS.openNode(n); container.classList.add('hidden'); const si = VOS.qs('#search-input'); if (si) si.value = ''; });
      container.appendChild(item);
    });
  }
  // Settings shortcuts
  const settingsOpts = ['theme', 'wallpaper', 'dark mode', 'about', 'users', 'personalization'];
  const matches = settingsOpts.filter(s => s.includes(q));
  if (matches.length) {
    const g = document.createElement('div');
    g.className = 'search-result-group';
    g.textContent = 'Settings';
    container.appendChild(g);
    matches.forEach(s => {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      item.innerHTML = `<div class="icon">⚙️</div><div>${VOS.escapeHtml(s)}</div>`;
      item.addEventListener('click', () => { VOS.launchApp('settings'); container.classList.add('hidden'); });
      container.appendChild(item);
    });
  }
  if (!container.hasChildNodes()) {
    container.innerHTML = `<div style="padding:12px;opacity:.6;font-size:13px">No results for "${VOS.escapeHtml(q)}"</div>`;
  }
};

/* ---------- Spotlight ---------- */
VOS.toggleSpotlight = function (show) {
  const el = VOS.qs('#spotlight');
  if (!el) return;
  const exit = () => VOS.motion.hideOverlay(el, '.spotlight-panel');
  if (show === true) {
    VOS.motion.prepareOverlay(el, '.spotlight-panel');
    el.classList.remove('hidden');
    const input = VOS.qs('#spotlight-input');
    if (input) { input.value = ''; input.focus(); }
    const results = VOS.qs('#spotlight-results');
    if (results) results.innerHTML = '';
  } else if (show === false) {
    exit();
  } else {
    if (el.classList.contains('hidden') || el._panelExiting) VOS.toggleSpotlight(true);
    else exit();
  }
};
VOS.spotlightSearch = function (q) {
  const container = VOS.qs('#spotlight-results');
  if (!container) return;
  q = (q || '').trim().toLowerCase();
  if (!q) { container.innerHTML = ''; return; }
  container.innerHTML = '';
  const apps = (VOS.apps || []).filter(a => a.name.toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q)).slice(0, 10);
  apps.forEach(a => {
    const item = document.createElement('div');
    item.className = 'search-result-item';
    item.innerHTML = `<div class="icon">${a.iconImg ? `<img src="${a.iconImg}" style="width:24px;height:24px">` : a.icon}</div><div>${VOS.escapeHtml(a.name)} <span style="opacity:.45;font-size:11px">${VOS.escapeHtml(a.category || '')}</span></div>`;
    item.addEventListener('click', () => { VOS.launchApp(a.id); VOS.toggleSpotlight(false); });
    container.appendChild(item);
  });
  const files = Object.values(VOS.state.fs || {}).filter(n => n.type !== 'folder' && n.name.toLowerCase().includes(q)).slice(0, 10);
  if (files.length) {
    if (apps.length) {
      const g = document.createElement('div');
      g.className = 'search-result-group';
      g.textContent = 'Files';
      container.appendChild(g);
    }
    files.forEach(n => {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      item.innerHTML = `<div class="icon">${VOS.nodeIconHtml(n)}</div><div>${VOS.escapeHtml(n.name)} <span style="opacity:.45;font-size:11px">${VOS.escapeHtml(VOS.fs.path(n.id))}</span></div>`;
      item.addEventListener('click', () => { VOS.openNode(n); VOS.toggleSpotlight(false); });
      container.appendChild(item);
    });
  }
  if (!container.hasChildNodes()) {
    container.innerHTML = `<div style="padding:12px;opacity:.6;font-size:13px">No results for "${VOS.escapeHtml(q)}"</div>`;
  }
};

/* ---------- UI Binding ---------- */
VOS.bindUI = function () {
  const bind = (id, event, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(event, fn); };

  // Start menu
  bind('start-button', 'click', (e) => { e.stopPropagation(); VOS.toggleStartMenu(); });
  const startMenu = VOS.qs('#start-menu');
  if (startMenu) {
    const backdrop = VOS.qs('#start-menu-backdrop');
    if (backdrop) backdrop.addEventListener('click', () => VOS.toggleStartMenu(false));
    startMenu.addEventListener('click', (e) => e.stopPropagation());
  }
  const startSearchInput = VOS.qs('#start-search-input');
  if (startSearchInput) startSearchInput.addEventListener('input', (e) => VOS.renderStartAppsGrid(e.target.value));

  // start menu bottom buttons
  bind('btn-settings', 'click', () => { VOS.launchApp('settings'); VOS.toggleStartMenu(false); });
  bind('btn-lock', 'click', () => { VOS.toggleStartMenu(false); VOS.lock(); });
  bind('btn-power', 'click', () => { VOS.toggleStartMenu(false); VOS.togglePowerMenu(); });

  // Spotlight
  const appleBtn = VOS.qs('#apple-menu-btn');
  if (appleBtn) appleBtn.addEventListener('click', (e) => { e.stopPropagation(); VOS.showMenuBarMenu('Apple', appleBtn); });
  VOS.showAppMenus();
  const spotlightBtn = VOS.qs('#menu-spotlight-btn');
  if (spotlightBtn) spotlightBtn.addEventListener('click', (e) => { e.stopPropagation(); VOS.toggleSpotlight(); });
  const avatarBtn = VOS.qs('#menu-avatar-btn');
  if (avatarBtn) avatarBtn.addEventListener('click', (e) => { e.stopPropagation(); VOS.showMenuBarMenu('Apple', avatarBtn); });
  const spotlightBackdrop = VOS.qs('#spotlight-backdrop');
  if (spotlightBackdrop) spotlightBackdrop.addEventListener('click', () => VOS.toggleSpotlight(false));
  const spotlightInput = VOS.qs('#spotlight-input');
  if (spotlightInput) {
    spotlightInput.addEventListener('input', (e) => VOS.spotlightSearch(e.target.value));
    spotlightInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') VOS.toggleSpotlight(false);
      const items = () => Array.from(VOS.qsa('#spotlight-results .search-result-item'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const list = items();
        if (!list.length) return;
        let idx = list.findIndex(it => it.classList.contains('selected'));
        list.forEach(it => it.classList.remove('selected'));
        if (e.key === 'ArrowDown') idx = (idx + 1 + list.length) % list.length; else idx = (idx - 1 + list.length) % list.length;
        if (idx < 0) idx = 0;
        list[idx].classList.add('selected');
        list[idx].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter') {
        const sel = VOS.qs('#spotlight-results .search-result-item.selected') || VOS.qs('#spotlight-results .search-result-item');
        if (sel) sel.click();
      }
    });
  }
  const ccBtn = VOS.qs('#menu-control-center-btn');
  if (ccBtn) ccBtn.addEventListener('click', (e) => { e.stopPropagation(); VOS.toggleQuickSettings(); });
  const notifBtn = VOS.qs('#menu-notification-btn');
  if (notifBtn) notifBtn.addEventListener('click', (e) => { e.stopPropagation(); VOS.toggleNotificationCenter(); });

  // taskbar search (legacy hidden dock)
  const searchInput = VOS.qs('#search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => VOS.performSearch(e.target.value));
    searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) VOS.performSearch(searchInput.value); });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { const r = VOS.qs('#search-results'); if (r) r.classList.add('hidden'); searchInput.blur(); }
      if (e.key === 'Enter') {
        const first = VOS.qs('#search-results .search-result-item');
        if (first) first.click();
      }
    });
  }
  document.addEventListener('click', (e) => {
    const r = VOS.qs('#search-results');
    if (r && !r.contains(e.target) && e.target !== searchInput) r.classList.add('hidden');
  });

  // Notification center
  bind('tray-notifications', 'click', (e) => { e.stopPropagation(); VOS.toggleNotificationCenter(); });
  const notifBackdrop = VOS.qs('#notification-backdrop');
  if (notifBackdrop) notifBackdrop.addEventListener('click', () => VOS.toggleNotificationCenter(false));
  bind('clear-notifications', 'click', () => {
    VOS.state.notifications = [];
    VOS.saveState();
    VOS.updateNotificationBadge();
    VOS.renderNotificationCenter();
  });

  // Quick settings
  bind('tray-quick-settings', 'click', (e) => { e.stopPropagation(); VOS.toggleQuickSettings(); });
  const qsBackdrop = VOS.qs('#quick-settings-backdrop');
  if (qsBackdrop) qsBackdrop.addEventListener('click', () => VOS.toggleQuickSettings(false));

  const bindToggle = (id, cb) => {
    const el = VOS.qs('#' + id);
    if (!el) return;
    el.addEventListener('change', (e) => {
      try { cb(e.target.checked); } finally { VOS.syncCCTiles(); }
    });
  };
  bindToggle('toggle-network', (v) => { VOS.state.network = v; VOS.state.settings.wifi = v; VOS.saveState(); VOS.notify({ title: 'Network', body: v ? 'Connected' : 'Disconnected', type: v ? 'success' : 'warning' }); });
  bindToggle('toggle-bluetooth', (v) => { VOS.state.bluetooth = v; VOS.state.settings.bluetooth = v; VOS.saveState(); });
  bindToggle('toggle-darkmode', (v) => { VOS.state.settings.darkMode = v; VOS.applyTheme(); VOS.saveState(); });
  bindToggle('toggle-sounds', (v) => { VOS.state.settings.uiSounds = v; VOS.saveState(); if (v) VOS.playSound('click'); });
  const vol = VOS.qs('#slider-volume');
  if (vol) vol.addEventListener('input', (e) => {
    VOS.state.volume = +e.target.value; VOS.state.settings.sound = +e.target.value; VOS.saveState();
    setTextSafe('#cc-volume-value', e.target.value + '%');
  });
  const bri = VOS.qs('#slider-brightness');
  if (bri) bri.addEventListener('input', (e) => {
    VOS.state.brightness = +e.target.value; VOS.applyWallpaper(); VOS.saveState();
    setTextSafe('#cc-brightness-value', e.target.value + '%');
  });
  /* clicking a Control Center card toggles its switch */
  VOS.qsa('.cc-tile[data-toggle]').forEach(tile => {
    tile.addEventListener('click', (e) => {
      if (e.target.closest && e.target.closest('.cc-toggle')) return;
      const cb = VOS.qs('#' + tile.dataset.toggle);
      if (cb) { cb.checked = !cb.checked; cb.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });
  VOS.syncCCTiles();
  /* menu bar clock opens Notification Center */
  const menuClock = VOS.qs('#menu-clock');
  if (menuClock) menuClock.addEventListener('click', (e) => { e.stopPropagation(); VOS.toggleNotificationCenter(); });

  // power menu
  const pmBackdrop = VOS.qs('#power-menu-backdrop');
  if (pmBackdrop) pmBackdrop.addEventListener('click', () => VOS.togglePowerMenu(false));
  bind('power-sleep', 'click', () => { VOS.togglePowerMenu(false); VOS.lock(); });
  bind('power-restart', 'click', () => { location.reload(); });
  bind('power-shutdown', 'click', () => { VOS.togglePowerMenu(false); VOS.shutdown(); });

  // sync quick settings checkboxes with state
  const tn = VOS.qs('#toggle-network'); if (tn) tn.checked = (VOS.state.network !== false);
  const tb = VOS.qs('#toggle-bluetooth'); if (tb) tb.checked = (VOS.state.bluetooth !== false);
  const tdm = VOS.qs('#toggle-darkmode'); if (tdm) tdm.checked = !!(VOS.state.settings && VOS.state.settings.darkMode);
  const sv = VOS.qs('#slider-volume'); if (sv) sv.value = VOS.state.volume || 75;
  const sb = VOS.qs('#slider-brightness'); if (sb) sb.value = VOS.state.brightness || 80;
  const batteryFill = VOS.qs('#battery-fill'); if (batteryFill) batteryFill.style.width = (VOS.state.battery || 87) + '%';
  const batteryText = VOS.qs('#battery-text'); if (batteryText) batteryText.textContent = (VOS.state.battery || 87) + '%';

  // desktop context menu
  const desktop = VOS.qs('#desktop');
  if (desktop) {
    desktop.addEventListener('contextmenu', (e) => {
      if (e.target === desktop || e.target.classList.contains('desktop-bg') || e.target.classList.contains('desktop-icons') || e.target.id === 'desktop') {
        VOS.showDesktopContextMenu(e);
      }
    });
  }
  const desktopIcons = VOS.qs('#desktop-icons');
  if (desktopIcons) desktopIcons.addEventListener('contextmenu', (e) => {
    if (e.target === desktopIcons) {
      e.preventDefault();
      VOS.showDesktopContextMenu(e);
    }
  });

  // lock screen
  const lockForm = VOS.qs('#lock-auth');
  if (lockForm) {
    lockForm.addEventListener('submit', (e) => { e.preventDefault(); VOS.unlock(); });
    lockForm.addEventListener('click', (e) => e.stopPropagation());
  }
  const lockScreen = VOS.qs('#lock-screen');
  if (lockScreen) {
    lockScreen.addEventListener('click', (e) => {
      if (e.target.closest && e.target.closest('.lock-pill, #lock-auth')) return;
      const input = VOS.qs('#pin-input');
      if (input && !input.disabled) { input.focus(); input.select(); }
    });
  }
  const pinInput = VOS.qs('#pin-input');
  if (pinInput) {
    pinInput.addEventListener('input', () => {
      VOS.updatePinDots(pinInput.value);
      const hint = VOS.qs('#lock-hint');
      if (hint && hint.classList.contains('is-error')) {
        hint.classList.remove('is-error');
        hint.textContent = (VOS.state.user && VOS.state.user.pin) ? 'Press Enter to log in' : 'Press Enter to continue';
      }
    });
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); VOS.unlock(); }
    });
  }
  const lockHint = VOS.qs('#lock-hint');
  if (lockHint) lockHint.addEventListener('click', (e) => { e.stopPropagation(); VOS.unlock(); });
  VOS.qsa('.lock-pill[data-lock-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const act = btn.dataset.lockAction;
      if (act === 'sleep') VOS.sleepDisplay();
      else if (act === 'restart') location.reload();
      else if (act === 'shutdown') VOS.shutdown();
    });
  });

  // Power menu toggle button in start (already)
  // icon context menus etc handled individually.

  // global keyboard shortcuts
  document.addEventListener('keydown', VOS.handleKeydown);

  // window focus tasks
  VOS.updateTaskbar();

  // apply volume ui?
};

VOS.toggleNotificationCenter = function (show) {
  const el = VOS.qs('#notification-center');
  if (!el) return;
  const hide = () => VOS.motion.hideOverlay(el, '.notification-panel');
  if (show === true) { VOS.motion.prepareOverlay(el, '.notification-panel'); el.classList.remove('hidden'); VOS.renderNotificationCenter(); }
  else if (show === false) { hide(); }
  else {
    if (el.classList.contains('hidden') || el._panelExiting) { VOS.motion.prepareOverlay(el, '.notification-panel'); el.classList.remove('hidden'); VOS.renderNotificationCenter(); }
    else hide();
  }
  // mark read
  (VOS.state.notifications || []).forEach(n => n.read = true);
  VOS.updateNotificationBadge();
};

VOS.toggleQuickSettings = function (show) {
  const el = VOS.qs('#quick-settings');
  if (!el) return;
  const hide = () => VOS.motion.hideOverlay(el, '.quick-settings-panel');
  if (show === true) { VOS.motion.prepareOverlay(el, '.quick-settings-panel'); el.classList.remove('hidden'); }
  else if (show === false) { hide(); }
  else if (el.classList.contains('hidden') || el._panelExiting) { VOS.motion.prepareOverlay(el, '.quick-settings-panel'); el.classList.remove('hidden'); }
  else hide();
};

VOS.togglePowerMenu = function (show) {
  const el = VOS.qs('#power-menu');
  if (!el) return;
  const hide = () => VOS.motion.hideOverlay(el, '.power-menu-panel', { down: true });
  if (show === true) { VOS.motion.prepareOverlay(el, '.power-menu-panel'); el.classList.remove('hidden'); }
  else if (show === false) { hide(); }
  else if (el.classList.contains('hidden') || el._panelExiting) { VOS.motion.prepareOverlay(el, '.power-menu-panel'); el.classList.remove('hidden'); }
  else hide();
};

VOS.shutdown = function () {
  const desktop = VOS.qs('#desktop');
  const taskbar = VOS.qs('#taskbar');
  const menubar = VOS.qs('#menu-bar');
  const lock = VOS.qs('#lock-screen');
  VOS.session.token++;
  VOS.cancelSessionAnims();
  if (desktop) { desktop.classList.add('hidden'); desktop.classList.remove('unlocking', 'locking'); }
  if (taskbar) taskbar.classList.add('hidden');
  if (menubar) menubar.classList.add('hidden');
  if (lock) lock.classList.add('hidden');
  VOS.toggleSpotlight(false);
  VOS.toggleStartMenu(false);
  VOS.toggleQuickSettings(false);
  VOS.toggleNotificationCenter(false);
  VOS.togglePowerMenu(false);
  VOS.setSession('off');
  let overlay = document.getElementById('shutdown-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'shutdown-overlay';
    overlay.className = 'shutdown-overlay';
    overlay.innerHTML = '<div class="shutdown-glyph" aria-hidden="true">'
      + '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 3v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M17.7 6.3a9 9 0 1 1-11.4 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'
      + '</div><div class="shutdown-text">VOS is off</div>'
      + '<button id="power-on-btn" type="button">Power On</button>'
      + '<div class="shutdown-note">Simulated power state — nothing was deleted.</div>';
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('on'));
    document.getElementById('power-on-btn').addEventListener('click', () => location.reload());
  }
};

/** Simulated display sleep: the screen goes dark until the user moves/clicks. */
VOS.sleepDisplay = function () {
  if (document.getElementById('sleep-overlay')) return;
  const ov = document.createElement('div');
  ov.id = 'sleep-overlay';
  ov.className = 'sleep-overlay';
  ov.title = 'Move the pointer or click to wake';
  ov.setAttribute('role', 'button');
  ov.setAttribute('aria-label', 'Display asleep — click to wake');
  document.body.appendChild(ov);
  const t0 = Date.now();
  requestAnimationFrame(() => ov.classList.add('on'));
  const wake = () => {
    if (Date.now() - t0 < 500) return;
    ov.classList.remove('on');
    ['click', 'keydown', 'pointermove', 'pointerdown'].forEach(ev => ov.removeEventListener(ev, wake));
    setTimeout(() => ov.remove(), 450);
  };
  ['click', 'keydown', 'pointermove', 'pointerdown'].forEach(ev => ov.addEventListener(ev, wake));
};

VOS.handleKeydown = function (e) {
  /* Session-gated shortcuts: desktop keys only work once unlocked. */
  if (VOS.sessionIs('lockscreen', 'authenticating', 'unlocking')) {
    if (e.key === 'Escape') {
      const input = VOS.qs('#pin-input');
      if (input && !input.disabled) { input.value = ''; VOS.updatePinDots(''); input.focus(); }
    }
    return;
  }
  if (!VOS.sessionIs('desktop')) return;
  // Alt+Tab
  if (e.altKey && e.key === 'Tab') {
    e.preventDefault();
    VOS.showAppSwitcher();
    return;
  }
  // Ctrl+Alt+T terminal
  if (e.ctrlKey && e.altKey && (e.key === 't' || e.key === 'T')) {
    e.preventDefault();
    VOS.launchApp('terminal');
    return;
  }
  // Ctrl+Alt+L lock screen
  if (e.ctrlKey && e.altKey && (e.key === 'l' || e.key === 'L')) {
    e.preventDefault();
    VOS.lock();
    return;
  }
  // Escape closes menus (animated exits via the motion system)
  if (e.key === 'Escape') {
    VOS.toggleStartMenu(false);
    VOS.toggleNotificationCenter(false);
    VOS.toggleQuickSettings(false);
    VOS.togglePowerMenu(false);
    const cs = VOS.qs('#context-menu'); if (cs) VOS.motion.hideMenu(cs);
    const mb = VOS.qs('#menu-bar-dropdown'); if (mb) VOS.motion.hideMenu(mb);
    VOS._menuBarAnchor = null;
    const r = VOS.qs('#search-results'); if (r) r.classList.add('hidden');
    const sw = VOS.qs('#app-switcher'); if (sw) sw.classList.add('hidden');
    VOS.toggleSpotlight(false);
  }
  // Spotlight (Cmd/Ctrl + Space)
  if (e.code === 'Space' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    VOS.toggleSpotlight();
    return;
  }
  // Start menu / Launchpad on Super/Win key
  if (e.key === 'Meta') {
    e.preventDefault();
    VOS.toggleStartMenu();
  }
  // Hide spotlight on Escape already handled below
};

VOS.showAppSwitcher = function () {
  const switcher = VOS.qs('#app-switcher');
  const panel = VOS.qs('#app-switcher-panel');
  if (!switcher || !panel) return;
  panel.innerHTML = '';
  const wins = [...VOS.windows.values()];
  if (wins.length === 0) return;
  wins.forEach(w => {
    const app = w.appId ? VOS.appById(w.appId) : null;
    const card = document.createElement('div');
    card.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 16px;border-radius:8px;background:rgba(255,255,255,.1);cursor:pointer;min-width:90px;';
    card.innerHTML = `<div style="font-size:28px">${app ? (app.iconImg ? `<img src="${app.iconImg}" style="width:32px;height:32px">` : app.icon) : w.icon}</div><div style="font-size:12px">${VOS.escapeHtml(w.title)}</div>`;
    card.addEventListener('click', () => { switcher.classList.add('hidden'); VOS.focusWindow(w.id); });
    panel.appendChild(card);
  });
  switcher.classList.remove('hidden');
  // hide on click backdrop/esc
  const bd = switcher.querySelector('.app-switcher-backdrop');
  if (bd) bd.onclick = () => switcher.classList.add('hidden');
  // auto hide after 3s
  clearTimeout(VOS._switchTimer);
  VOS._switchTimer = setTimeout(() => switcher.classList.add('hidden'), 3000);
};
VOS.bindMenuBarExtras = function () { /* reserved */ };
console.log('VOS core loaded');/* ---------- Menu Bar Menus ---------- */
VOS._menuBarAnchor = null;
VOS.menuBarItems = function (name) {
  const activeWin = VOS.qs('.window.active');
  const activeInfo = activeWin ? VOS.windows.get(activeWin.id) : null;
  const items = [];
  switch (name) {
    case 'Apple': case '': case '?':
      items.push({ label: 'About VOS', action: () => VOS.launchApp('help') });
      items.push({ separator: true });
      items.push({ label: 'System Settings...', action: () => VOS.launchApp('settings') });
      items.push({ label: 'Lock Screen', action: () => VOS.lock() });
      items.push({ separator: true });
      items.push({ label: 'Restart', action: async () => { if (await VOS.confirm('Restart VOS?')) location.reload(); } });
      items.push({ label: 'Shut Down', danger: true, action: () => VOS.shutdown() });
      break;
    case 'File':
      items.push({
        label: 'New Folder', action: async () => {
          const name = await VOS.ask('New Folder', 'New Folder');
          if (name) { VOS.fs.createFolder(VOS.fs.desktopId(), name); VOS.renderDesktop(); VOS.notify({ title: 'Created', body: name, type: 'success' }); }
        }
      });
      items.push({
        label: 'New Text File', action: async () => {
          const name = await VOS.ask('New Text File', 'New Text.txt');
          if (name) { VOS.fs.createFile(VOS.fs.desktopId(), name, ''); VOS.renderDesktop(); }
        }
      });
      items.push({ separator: true });
      (VOS.state.recents || []).slice(0, 5).forEach(appId => {
        const app = VOS.appById(appId); if (!app) return;
        items.push({ label: 'Open Recent ' + app.name, action: () => VOS.launchApp(appId) });
      });
      if (!(VOS.state.recents || []).length) items.push({ label: 'No Recent Items', disabled: true });
      items.push({ separator: true });
      items.push({ label: 'Close Window', danger: false, action: () => { if (activeWin) VOS.closeWindow(activeWin.id); } });
      break;
    case 'Edit':
      items.push({ label: 'Undo', shortcut: '⌘Z', action: () => document.execCommand('undo') });
      items.push({ label: 'Redo', shortcut: '⇧⌘Z', action: () => document.execCommand('redo') });
      items.push({ separator: true });
      items.push({ label: 'Cut', shortcut: '⌘X', action: () => document.execCommand('cut') });
      items.push({ label: 'Copy', shortcut: '⌘C', action: () => document.execCommand('copy') });
      items.push({ label: 'Paste', shortcut: '⌘V', action: () => document.execCommand('paste') });
      items.push({ label: 'Select All', shortcut: '⌘A', action: () => document.execCommand('selectAll') });
      break;
    case 'View':
      items.push({ label: 'Show Desktop', action: () => { [...VOS.windows.keys()].forEach(id => VOS.minimizeWindow(id)); } });
      items.push({ label: 'Reload Desktop', action: () => { VOS.renderDesktop(); VOS.updateTaskbar(); VOS.notify({ title: 'Desktop Refreshed', type: 'success' }); } });
      items.push({ separator: true });
      items.push({
        label: (VOS.state.settings && VOS.state.settings.darkMode) ? 'Use Light Appearance' : 'Use Dark Appearance', action: () => {
          VOS.state.settings.darkMode = !(VOS.state.settings.darkMode);
          VOS.applyTheme();
          VOS.saveState();
          const tdm = VOS.qs('#toggle-darkmode'); if (tdm) tdm.checked = VOS.state.settings.darkMode;
        }
      });
      break;
    case 'Go':
      items.push({ label: 'Desktop', shortcut: '⇧⌘D', action: () => { VOS.state.currentFolder = VOS.fs.desktopId(); VOS.saveState(); VOS.launchApp('fileexplorer'); } });
      items.push({ label: 'Documents', shortcut: '⇧⌘O', action: () => { VOS.state.currentFolder = 'folder-documents'; VOS.saveState(); VOS.launchApp('fileexplorer'); } });
      items.push({ label: 'Downloads', shortcut: '⌥⌘L', action: () => { VOS.state.currentFolder = 'folder-downloads'; VOS.saveState(); VOS.launchApp('fileexplorer'); } });
      items.push({ separator: true });
      items.push({ label: 'Applications', shortcut: '⇧⌘A', action: () => VOS.toggleStartMenu(true) });
      items.push({ label: 'Utilities', shortcut: '⇧⌘U', action: () => VOS.launchApp('terminal') });
      break;
    case 'Window':
      items.push({ label: 'Minimize', shortcut: '⌘M', action: () => { if (activeWin) VOS.minimizeWindow(activeWin.id); } });
      items.push({ label: 'Maximize', action: () => { if (activeWin) { const info = VOS.windows.get(activeWin.id); if (info && info.maximized) VOS.toggleMaximize(activeWin.id); else VOS.toggleMaximize(activeWin.id); } } });
      items.push({ separator: true });
      [...VOS.windows.values()].forEach(w => {
        const app = w.appId ? VOS.appById(w.appId) : null;
        items.push({ label: (w.id === (activeWin && activeWin.id) ? '✓ ' : '') + (w.title || 'Window'), action: () => VOS.focusWindow(w.id) });
      });
      if (VOS.windows.size === 0) items.push({ label: 'No Open Windows', disabled: true });
      break;
    case 'Help':
      items.push({ label: 'VOS Help', action: () => VOS.launchApp('help') });
      items.push({ label: 'Keyboard Shortcuts', action: () => VOS.alertDialog('Alt+Tab Switcher\nCtrl+Alt+T Terminal\nCmd/Ctrl+Space Spotlight\nEsc Close Menus', 'Shortcuts') });
      items.push({ label: 'About VOS', action: () => VOS.launchApp('settings') });
      break;
    default:
      items.push({ label: name, disabled: true });
  }
  return items;
};

VOS.showMenuBarMenu = function (name, anchor) {
  const dropdown = VOS.qs('#menu-bar-dropdown');
  if (!dropdown) return;
  /* mid-exit dropdown counts as closed so a quick re-click reopens it */
  const closing = !dropdown.classList.contains('hidden') && dropdown.style.pointerEvents === 'none';
  if (!dropdown.classList.contains('hidden') && VOS._menuBarAnchor === anchor && !closing) {
    VOS.motion.hideMenu(dropdown); /* animated close */
    VOS._menuBarAnchor = null;
    return;
  }
  const items = VOS.menuBarItems(name);
  VOS.motion.prepareMenu(dropdown); /* invalidate pending exit + clear fills */
  dropdown.innerHTML = '';
  items.forEach(it => {
    if (it.separator) {
      const sep = document.createElement('div');
      sep.className = 'menu-bar-dropdown-separator';
      dropdown.appendChild(sep);
      return;
    }
    const el = document.createElement('div');
    el.className = 'menu-bar-dropdown-item' + (it.danger ? ' danger' : '') + (it.disabled ? ' disabled' : '');
    if (it.disabled) el.style.opacity = '.45';
    el.innerHTML = `<span>${VOS.escapeHtml(it.label)}</span>` + (it.shortcut ? `<span class="menu-bar-dropdown-shortcut">${VOS.escapeHtml(it.shortcut)}</span>` : '');
    if (!it.disabled) {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.add('hidden');
        VOS._menuBarAnchor = null;
        try { if (it.action) it.action(); } catch (err) { console.error(err); }
      });
    }
    dropdown.appendChild(el);
  });
  dropdown.classList.remove('hidden');
  const rect = anchor.getBoundingClientRect();
  dropdown.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - dropdown.offsetWidth - 8)) + 'px';
  dropdown.style.top = '32px';
  VOS._menuBarAnchor = anchor;
  const hide = (e) => {
    if (!dropdown.contains(e.target) && e.target !== anchor) {
      VOS.motion.hideMenu(dropdown); /* animated close */
      VOS._menuBarAnchor = null;
      document.removeEventListener('click', hide);
      document.removeEventListener('contextmenu', hide);
    }
  };
  setTimeout(() => { document.addEventListener('click', hide); document.addEventListener('contextmenu', hide); }, 10);
};
VOS.showAppMenus = function () {
  VOS.qsa('.menu-bar-menus .menu-bar-btn').forEach(btn => {
    const name = btn.textContent.trim();
    btn.onclick = (e) => {
      e.stopPropagation();
      VOS.showMenuBarMenu(name, btn);
    };
  });
};
