/* ===== VOS Apps ===== */

// ---------- Helper: pick a file ----------
VOS.pickFile = function (exts) {
  return new Promise(resolve => {
    const files = Object.values(VOS.state.fs || {}).filter(n => n.type === 'file' && (!exts || exts.some(e => n.name.toLowerCase().endsWith(e))));
    const backdrop = document.createElement('div');
    backdrop.className = 'vos-modal-backdrop';
    let listHtml = files.length
      ? files.map(f => `<div class="fm-item" data-id="${f.id}" style="justify-content:flex-start;gap:8px"><span class="ico">${VOS.nodeIconHtml(f)}</span><span class="name" style="text-align:left">${VOS.escapeHtml(f.name)} <small style="opacity:.5">(${VOS.fs.path(f.id)})</small></span></div>`).join('')
      : '<div style="opacity:.6;padding:12px;font-size:13px">No matching files</div>';
    backdrop.innerHTML = `<div class="vos-modal" style="width:420px"><h4>Open File</h4><div style="max-height:300px;overflow:auto;display:flex;flex-direction:column;gap:4px">${listHtml}</div><div class="actions"><button data-act="cancel">Cancel</button></div></div>`;
    document.body.appendChild(backdrop);
    backdrop.querySelectorAll('.fm-item').forEach(el => {
      el.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px;border-radius:6px;cursor:pointer;border:1px solid transparent;';
      el.addEventListener('mouseenter', () => { el.style.background = 'rgba(255,255,255,.08)'; });
      el.addEventListener('mouseleave', () => { el.style.background = ''; });
      el.addEventListener('click', () => {
        const node = VOS.fs.get(el.dataset.id);
        backdrop.remove();
        resolve(node);
      });
    });
    const close = () => { backdrop.remove(); resolve(null); };
    backdrop.querySelector('[data-act="cancel"]').addEventListener('click', close);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  });
};

// ============================================================
// File Explorer
// ============================================================
VOS.apps.push({
  id: 'fileexplorer', name: 'Files', icon: '📁', category: 'System', defaultWidth: 880, defaultHeight: 560, desktopShortcut: true, singleInstance: false,
  open(ctx) {
    const $ = (s) => ctx.contentEl.querySelector(s);
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    const DESK = () => VOS.fs.desktopId();
    const VIRTUAL = ['recents', 'applications'];
    const SYSTEM_FOLDERS = ['root', 'folder-desktop', 'folder-documents', 'folder-downloads', 'folder-pictures', 'folder-music'];
    const isVirtual = (id) => VIRTUAL.includes(id);

    let current = (VOS.state.currentFolder && VOS.fs.get(VOS.state.currentFolder)) ? VOS.state.currentFolder : DESK();
    let view = (VOS.state.settings && VOS.state.settings.fmView === 'list') ? 'list' : 'icon';
    let sortBy = 'name', sortDesc = false, query = '';
    let selected = new Set(), lastId = null;
    let hist = [current], histAt = 0;

    const G = {
      clock: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="5.6"/><path d="M8 4.6V8l2.3 1.4"/></svg>',
      monitor: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="2" y="3" width="12" height="8" rx="1.4"/><path d="M6 13.4h4M8 11.2v2.2"/></svg>',
      doc: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4 2.4h5l3 3v8.2H4z"/><path d="M9 2.4v3h3"/></svg>',
      download: svg('download'),
      disk: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="4.5" width="12" height="7" rx="1.6"/><circle cx="11.2" cy="8" r=".9" fill="currentColor" stroke="none"/></svg>',
      photo: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="2" y="3.4" width="12" height="9.2" rx="1.6"/><circle cx="5.8" cy="6.6" r="1.1"/><path d="M3.4 11.2 6.6 8l2.1 2 1.7-1.4 2.2 2.6"/></svg>',
      music: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12V4l7-1.4v7.8"/><circle cx="4.4" cy="12" r="1.7"/><circle cx="11.4" cy="10.4" r="1.7"/></svg>'
    };

    ctx.contentEl.innerHTML = `
      <div class="app fin">
        <div class="tb fin-tb">
          <button class="tb-btn" data-act="back" title="Back" aria-label="Back">${svg('back')}</button>
          <button class="tb-btn" data-act="fwd" title="Forward" aria-label="Forward">${svg('fwd')}</button>
          <div class="tb-sep"></div>
          <div class="tb-crumb" id="${uid('-crumb')}"></div>
          <div class="tb-spacer"></div>
          <div class="seg tb-hide-sm" role="group" aria-label="View">
            <button class="seg-btn" data-view="icon" title="Icon view" aria-label="Icon view">${svg('grid')}</button>
            <button class="seg-btn" data-view="list" title="List view" aria-label="List view">${svg('list')}</button>
          </div>
          <button class="tb-btn tb-hide-sm" data-act="sort" title="Sort" aria-label="Sort">${svg('sort')}</button>
          <button class="tb-btn" data-act="new-folder" title="New Folder" aria-label="New Folder">${svg('new')}</button>
          <label class="search-field tb-hide-sm" id="${uid('-search')}">
            ${svg('search')}
            <input type="search" id="${uid('-q')}" placeholder="Search" spellcheck="false" autocomplete="off">
            <button class="clear" title="Clear search" aria-label="Clear search">×</button>
          </label>
        </div>
        <div class="body-split">
          <aside class="side" id="${uid('-sb')}" aria-label="Places"></aside>
          <div class="main fin-main">
            <div class="fin-view" id="${uid('-view')}" tabindex="0"></div>
            <div class="status-bar split" id="${uid('-status')}"></div>
          </div>
        </div>
      </div>`;

    const elCrumb = $('#' + uid('-crumb'));
    const elView = $('#' + uid('-view'));
    const elSb = $('#' + uid('-sb'));
    const elStatus = $('#' + uid('-status'));
    const elQ = $('#' + uid('-q'));

    /* ---------- data ---------- */
    function appItems() {
      return (VOS.apps || []).slice().sort((a, b) => a.name.localeCompare(b.name)).map(a => ({
        id: 'app:' + a.id, name: a.name, kind: 'app', appId: a.id,
        iconHtml: a.iconImg ? `<img src="${a.iconImg}" alt="">` : `<span style="font-size:40px">${VOS.escapeHtml(a.icon || '')}</span>`
      }));
    }
    function recentItems() {
      return Object.values(VOS.state.fs || {})
        .filter(n => n.id !== 'root' && n.type !== 'shortcut')
        .sort((a, b) => (b.modified || 0) - (a.modified || 0))
        .slice(0, 40)
        .map(node => ({ id: node.id, name: node.name, kind: node.type, node, iconHtml: VOS.nodeIconHtml(node) }));
    }
    function currentItems() {
      let items;
      if (current === 'recents') items = recentItems();
      else if (current === 'applications') items = appItems();
      else items = VOS.fs.list(current).map(n => ({ id: n.id, name: n.name, kind: n.type, node: n, iconHtml: VOS.nodeIconHtml(n) }));
      if (query) items = items.filter(i => i.name.toLowerCase().includes(query));
      const dir = sortDesc ? -1 : 1;
      const rank = (x) => x.kind === 'folder' ? 0 : x.kind === 'app' ? 1 : x.kind === 'shortcut' ? 2 : 3;
      items.sort((a, b) => {
        if (sortBy === 'kind' && rank(a) !== rank(b)) return (rank(a) - rank(b)) * dir;
        if (sortBy === 'date') return (((a.node && a.node.modified) || 0) - ((b.node && b.node.modified) || 0)) * dir;
        if (sortBy === 'size') return (((a.node && a.node.content) || '').length - ((b.node && b.node.content) || '').length) * dir;
        if (sortBy === 'name' && sortBy !== 'kind') {
          if (rank(a) !== rank(b)) return rank(a) - rank(b);
        }
        return a.name.localeCompare(b.name) * dir;
      });
      return items;
    }
    function fmtSize(node) {
      if (!node) return '—';
      if (node.type === 'folder') { const c = VOS.fs.list(node.id).length; return c + (c === 1 ? ' item' : ' items'); }
      const len = (node.content || '').length;
      if (len < 1024) return len + ' B';
      return (len / 1024).toFixed(1) + ' KB';
    }
    function fmtDate(ts) {
      if (!ts) return '—';
      return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    }

    /* ---------- navigation ---------- */
    function setCurrent(id, push) {
      current = id;
      if (!isVirtual(id)) { VOS.state.currentFolder = id; VOS.saveState(); }
      if (push !== false) {
        hist = hist.slice(0, histAt + 1);
        if (hist[hist.length - 1] !== id) { hist.push(id); histAt = hist.length - 1; }
      }
      selected.clear(); lastId = null;
      render();
    }
    function goBack() {
      if (histAt <= 0) return;
      histAt--; current = hist[histAt];
      if (!isVirtual(current)) { VOS.state.currentFolder = current; VOS.saveState(); }
      selected.clear(); render();
    }
    function goFwd() {
      if (histAt >= hist.length - 1) return;
      histAt++; current = hist[histAt];
      if (!isVirtual(current)) { VOS.state.currentFolder = current; VOS.saveState(); }
      selected.clear(); render();
    }

    /* ---------- open / ops ---------- */
    function openItem(it) {
      if (!it) return;
      if (it.kind === 'app') { VOS.launchApp(it.appId); return; }
      const n = it.node;
      if (!n) return;
      if (n.type === 'folder') { setCurrent(n.id); return; }
      if (n.type === 'shortcut') { VOS.launchApp(n.appId); return; }
      const lower = n.name.toLowerCase();
      if (/\.(txt|md|json|js|html|css|log|csv|yml|yaml)$/.test(lower)) {
        VOS.pendingOpenFile = n.id;
        VOS.launchApp('notepad');
      } else {
        VOS.notify({ title: 'No app for this file', body: n.name, type: 'warning' });
      }
    }
    function itemById(id) {
      return currentItems().find(i => i.id === id) || null;
    }
    function newFolder() {
      if (isVirtual(current)) { VOS.notify({ title: 'Not available here', body: 'Open a folder to create items.', type: 'warning' }); return; }
      VOS.ask('New Folder', 'New Folder').then(name => {
        if (!name) return;
        VOS.fs.createFolder(current, name);
        VOS.renderDesktop(); render();
      });
    }
    function newFile() {
      if (isVirtual(current)) { VOS.notify({ title: 'Not available here', body: 'Open a folder to create items.', type: 'warning' }); return; }
      VOS.ask('New File', 'New File.txt').then(name => {
        if (!name) return;
        VOS.fs.createFile(current, name, '');
        VOS.renderDesktop(); render();
      });
    }
    function renameItem(it) {
      if (!it || !it.node || isVirtual(current)) return;
      VOS.ask('Rename', it.node.name).then(name => {
        if (!name || name === it.node.name) return;
        const ok = VOS.fs.rename(it.id, name);
        if (ok === null) { VOS.notify({ title: 'Rename failed', body: 'A file with that name already exists.', type: 'error' }); return; }
        VOS.renderDesktop(); render();
      });
    }
    function duplicateItem(it) {
      if (!it || !it.node || isVirtual(current)) return;
      const src = it.node;
      if (src.type === 'folder') VOS.fs.createFolder(src.parentId, src.name + ' copy');
      else VOS.fs.createFile(src.parentId, src.name.replace(/(\.[^.]+)?$/, ' copy$1'), src.content || '');
      VOS.renderDesktop(); render();
    }
    function trashSelection() {
      const ids = [...selected].filter(id => !id.startsWith('app:'));
      if (!ids.length) return;
      ids.forEach(id => { const n = VOS.fs.get(id); if (n && !SYSTEM_FOLDERS.includes(id)) VOS.fs.deleteNode(id); });
      selected.clear(); lastId = null;
      VOS.renderDesktop(); render();
      VOS.notify({ title: ids.length > 1 ? `${ids.length} items moved to Trash` : 'Moved to Trash', body: '' });
    }
    function infoItem(it) {
      if (!it) return;
      if (it.kind === 'app') {
        const a = VOS.appById(it.appId);
        VOS.alertDialog(`Name: ${it.name}\nCategory: ${(a && a.category) || '—'}\nID: ${it.appId}\nWindows open: ${[...VOS.windows.values()].filter(w => w.appId === it.appId).length}`, 'Get Info');
        return;
      }
      const n = it.node;
      if (!n) return;
      VOS.alertDialog(
        `Name: ${n.name}\nKind: ${n.type}\nWhere: ${VOS.fs.path(n.parentId)}\nSize: ${fmtSize(n)}` +
        (n.content ? ` (${(n.content || '').length} bytes)` : '') +
        `\nCreated: ${fmtDate(n.created)}\nModified: ${fmtDate(n.modified)}`, 'Get Info');
    }

    /* ---------- selection ---------- */
    function select(id, evt) {
      const items = currentItems();
      const ids = items.map(i => i.id);
      const meta = evt && (evt.metaKey || evt.ctrlKey);
      const range = evt && evt.shiftKey;
      if (range && lastId && ids.includes(lastId)) {
        const a = ids.indexOf(lastId), b = ids.indexOf(id);
        selected = new Set(ids.slice(Math.min(a, b), Math.max(a, b) + 1));
      } else if (meta) {
        if (selected.has(id)) selected.delete(id); else selected.add(id);
        lastId = id;
      } else {
        selected = new Set([id]);
        lastId = id;
      }
      updateSelection();
      elView.focus({ preventScroll: true });
    }
    function updateSelection() {
      elView.querySelectorAll('[data-id]').forEach(el => {
        el.classList.toggle('selected', selected.has(el.dataset.id));
      });
      renderStatus();
    }

    /* ---------- context menus ---------- */
    function itemMenu(e, it) {
      if (!selected.has(it.id)) { selected = new Set([it.id]); lastId = it.id; updateSelection(); }
      const many = selected.size > 1;
      const isApp = it.kind === 'app';
      const items = [];
      items.push({ label: many ? `Open ${selected.size} Items` : 'Open', iconHtml: svg('open'), action: () => [...selected].map(itemById).forEach(openItem) });
      if (it.node && it.node.type === 'folder' && !many) {
        items.push({ label: 'Open in New Window', iconHtml: svg('folder'), action: () => { VOS.state.currentFolder = it.node.id; VOS.saveState(); VOS.launchApp('fileexplorer'); } });
      }
      if (isApp) items.push({
        label: 'Keep in Dock', iconHtml: svg('star'), action: () => {
          if (!(VOS.state.pinnedApps || []).includes(it.appId)) { VOS.state.pinnedApps = (VOS.state.pinnedApps || []).concat(it.appId); VOS.saveState(); VOS.updateTaskbar(); }
        }
      });
      items.push({ separator: true });
      if (!isApp && !many) items.push({ label: 'Rename', iconHtml: svg('rename'), action: () => renameItem(it) });
      if (!isApp) {
        items.push({ label: 'Duplicate', iconHtml: svg('copy'), action: () => duplicateItem(it) });
        items.push({ label: many ? `Move ${selected.size} Items to Trash` : 'Move to Trash', iconHtml: svg('trash'), danger: true, action: trashSelection });
        items.push({ separator: true });
      }
      items.push({ label: 'Get Info', iconHtml: svg('info'), action: () => infoItem(it) });
      VOS.showContextMenu(e, items);
    }
    function bgMenu(e) {
      if (e.target.closest('.fin-item, .fin-lrow, .fin-up')) return;
      const sortItem = (key, label) => ({
        label: (sortBy === key ? (sortDesc ? label + ' ↓' : label + ' ↑') : label),
        iconHtml: sortBy === key ? svg('check') : '<span style="width:14px;display:inline-block"></span>',
        action: () => { if (sortBy === key) sortDesc = !sortDesc; else { sortBy = key; sortDesc = false; } render(); }
      });
      VOS.showContextMenu(e, [
        { label: 'New Folder', iconHtml: svg('folder'), action: newFolder },
        { label: 'New File', iconHtml: svg('file'), action: newFile },
        { separator: true },
        { label: 'Sort by Name', iconHtml: sortBy === 'name' && !sortDesc ? svg('check') : '<span style="width:14px;display:inline-block"></span>', action: () => { sortBy = 'name'; sortDesc = false; render(); } },
        { label: 'Sort by Date Modified', iconHtml: sortBy === 'date' ? svg('check') : '<span style="width:14px;display:inline-block"></span>', action: () => { sortBy = 'date'; sortDesc = true; render(); } },
        { label: 'Sort by Size', iconHtml: sortBy === 'size' ? svg('check') : '<span style="width:14px;display:inline-block"></span>', action: () => { sortBy = 'size'; sortDesc = true; render(); } },
        { separator: true },
        { label: view === 'icon' ? 'Show as List' : 'Show as Icons', iconHtml: svg(view === 'icon' ? 'list' : 'grid'), action: () => setView(view === 'icon' ? 'list' : 'icon') },
        { label: 'Refresh', iconHtml: svg('refresh'), action: () => render() }
      ]);
    }

    /* ---------- rendering ---------- */
    function renderSidebar() {
      const groups = [
        {
          head: 'Favorites', items: [
            { id: 'recents', label: 'Recents', glyph: G.clock },
            { id: 'applications', label: 'Applications', glyph: svg('grid') },
            { id: 'folder-desktop', label: 'Desktop', glyph: G.monitor },
            { id: 'folder-documents', label: 'Documents', glyph: G.doc },
            { id: 'folder-downloads', label: 'Downloads', glyph: G.download }
          ]
        },
        {
          head: 'Locations', items: [
            { id: 'root', label: 'VOS', glyph: G.disk },
            { id: 'folder-pictures', label: 'Pictures', glyph: G.photo },
            { id: 'folder-music', label: 'Music', glyph: G.music }
          ]
        }
      ];
      elSb.innerHTML = groups.map(g => {
        const rows = g.items.filter(i => isVirtual(i.id) || VOS.fs.get(i.id)).map(i => {
          const active = current === i.id ? ' active' : '';
          return `<button class="side-item${active}" data-id="${i.id}"><span class="side-ico">${i.glyph}</span><span>${VOS.escapeHtml(i.label)}</span></button>`;
        }).join('');
        return `<div class="side-h">${g.head}</div>${rows}`;
      }).join('');
      elSb.querySelectorAll('.side-item').forEach(b => {
        b.addEventListener('click', () => { hist = hist.slice(0, histAt + 1); setCurrent(b.dataset.id); });
      });
    }
    function renderCrumb() {
      let html = '';
      if (current === 'recents' || current === 'applications') {
        html = `<span class="crumb-ico">${current === 'recents' ? G.clock : svg('grid')}</span><span>${current === 'recents' ? 'Recents' : 'Applications'}</span>`;
      } else {
        const chain = [];
        let n = VOS.fs.get(current);
        while (n) { chain.unshift(n); n = n.parentId ? VOS.fs.get(n.parentId) : null; }
        html = `<span class="crumb-ico">${G.disk}</span>` + chain.map((c, i) =>
          (i ? '<span class="seg-char">›</span>' : '') +
          `<button class="crumb" data-goto="${c.id}">${VOS.escapeHtml(c.name)}</button>`
        ).join('');
      }
      elCrumb.innerHTML = html;
      elCrumb.querySelectorAll('[data-goto]').forEach(b => {
        b.addEventListener('click', () => { hist = hist.slice(0, histAt + 1); setCurrent(b.dataset.goto); });
      });
    }
    function bindItem(el, it) {
      el.dataset.id = it.id;
      if (selected.has(it.id)) el.classList.add('selected');
      el.addEventListener('click', (e) => select(it.id, e));
      el.addEventListener('dblclick', () => openItem(it));
      el.addEventListener('contextmenu', (e) => itemMenu(e, it));
    }
    function renderIconView(items) {
      const frag = document.createDocumentFragment();
      if (!isVirtual(current)) {
        const node = VOS.fs.get(current);
        if (node && node.parentId) {
          const up = document.createElement('button');
          up.className = 'fin-up';
          up.innerHTML = `${svg('up')}<span>..</span>`;
          up.addEventListener('click', () => { hist = hist.slice(0, histAt + 1); setCurrent(node.parentId); });
          frag.appendChild(up);
        }
      }
      items.forEach(it => {
        const el = document.createElement('div');
        el.className = 'fin-item';
        el.innerHTML = `<div class="ico">${it.iconHtml}</div><div class="name">${VOS.escapeHtml(it.name)}</div>`;
        bindItem(el, it);
        frag.appendChild(el);
      });
      elView.innerHTML = '';
      elView.appendChild(frag);
      if (!items.length) renderEmpty();
    }
    function renderListView(items) {
      const frag = document.createDocumentFragment();
      const head = document.createElement('div');
      head.className = 'fin-lrow head';
      head.innerHTML = `<div class="c-name">Name</div><div class="c-date">Date Modified</div><div class="c-dim">Size</div>`;
      frag.appendChild(head);
      items.forEach(it => {
        const el = document.createElement('div');
        el.className = 'fin-lrow';
        el.innerHTML = `<div class="c-name">${it.iconHtml}<span>${VOS.escapeHtml(it.name)}</span></div>` +
          `<div class="c-date">${fmtDate(it.node && it.node.modified)}</div>` +
          `<div class="c-dim">${it.kind === 'app' ? 'Application' : fmtSize(it.node)}</div>`;
        bindItem(el, it);
        frag.appendChild(el);
      });
      elView.innerHTML = '';
      elView.appendChild(frag);
      if (!items.length) renderEmpty();
    }
    function renderEmpty() {
      const box = document.createElement('div');
      box.className = 'empty';
      box.innerHTML = query
        ? `${svg('search')}<div class="empty-t">No Results</div><div class="empty-d">No items in this location match “${VOS.escapeHtml(query)}”.</div>`
        : `${svg('folder')}<div class="empty-t">This folder is empty</div><div class="empty-d">Right-click to create a new folder or file.</div>`;
      elView.appendChild(box);
    }
    function renderStatus(items) {
      items = items || currentItems();
      const sel = selected.size;
      const loc = current === 'recents' ? 'Recents' : current === 'applications' ? 'Applications' : (VOS.fs.get(current) ? VOS.fs.path(current) : '—');
      const itemWord = items.length === 1 ? '1 item' : items.length + ' items';
      const selWord = sel > 1 ? `, ${sel} selected` : sel === 1 ? ', 1 selected' : '';
      elStatus.innerHTML = `<span class="grow">${itemWord}${selWord}</span><span>${VOS.escapeHtml(loc)}</span>`;
    }
    function setView(v) {
      view = v;
      if (VOS.state.settings) { VOS.state.settings.fmView = v; VOS.saveState(); }
      ctx.contentEl.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === v));
      render();
    }
    function render() {
      ctx.contentEl.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === view));
      $('[data-act="back"]').disabled = histAt <= 0;
      $('[data-act="fwd"]').disabled = histAt >= hist.length - 1;
      renderSidebar();
      renderCrumb();
      const items = currentItems();
      elView.className = view === 'icon' ? 'fin-view fin-grid' : 'fin-view fin-list';
      if (view === 'icon') renderIconView(items); else renderListView(items);
      renderStatus(items);
    }

    /* ---------- bindings ---------- */
    $('[data-act="back"]').addEventListener('click', goBack);
    $('[data-act="fwd"]').addEventListener('click', goFwd);
    $('[data-act="new-folder"]').addEventListener('click', newFolder);
    $('[data-act="sort"]').addEventListener('click', (e) => {
      const sortItem = (key, label) => ({
        label: sortBy === key ? label + (sortDesc ? ' ↓' : ' ↑') : label,
        iconHtml: sortBy === key ? svg('check') : '<span style="width:14px;display:inline-block"></span>',
        action: () => { if (sortBy === key) sortDesc = !sortDesc; else { sortBy = key; sortDesc = false; } render(); }
      });
      VOS.showContextMenu(e, [sortItem('name', 'Name'), sortItem('kind', 'Kind'), sortItem('date', 'Date Modified'), sortItem('size', 'Size')]);
    });
    ctx.contentEl.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    elView.addEventListener('contextmenu', bgMenu);
    elView.addEventListener('click', (e) => {
      if (e.target === elView || e.target.classList.contains('empty')) { selected.clear(); lastId = null; updateSelection(); }
    });
    elQ.addEventListener('input', () => {
      query = elQ.value.trim().toLowerCase();
      elQ.closest('.search-field').classList.toggle('has-value', !!elQ.value);
      selected.clear(); lastId = null;
      render();
    });
    elQ.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { elQ.value = ''; query = ''; elQ.closest('.search-field').classList.remove('has-value'); render(); elQ.blur(); }
    });
    ctx.contentEl.tabIndex = 0;
    ctx.contentEl.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      const ids = [...selected];
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (e.key === 'Backspace' && !ids.length) { goBack(); e.preventDefault(); return; }
        if (ids.length) { trashSelection(); e.preventDefault(); }
      } else if (e.key === 'Enter') {
        if (ids.length) { openItem(itemById(ids[ids.length - 1])); e.preventDefault(); }
      } else if (e.key === 'Escape') {
        selected.clear(); lastId = null; updateSelection();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
        selected = new Set(currentItems().map(i => i.id)); updateSelection(); e.preventDefault();
      } else if ((e.metaKey || e.ctrlKey) && e.key === '[') {
        goBack(); e.preventDefault();
      } else if ((e.metaKey || e.ctrlKey) && e.key === ']') {
        goFwd(); e.preventDefault();
      }
    });

    render();
  }
});

// ============================================================
// Notepad
// ============================================================
VOS.apps.push({
  id: 'notepad', name: 'Notepad', icon: '📝', category: 'Productivity', defaultWidth: 720, defaultHeight: 500, desktopShortcut: true, singleInstance: false,
  open(ctx) {
    let currentFileId = null;
    let dirty = false;
    const svg = VOS.menuIcon;
    const uid = (s) => ctx.windowId + s;
    ctx.contentEl.innerHTML = `
      <div class="app tex">
        <div class="tb">
          <button class="tb-btn wide" data-act="new" title="New document">${svg('file')}<span>New</span></button>
          <button class="tb-btn wide" data-act="open" title="Open…">${svg('folder')}<span>Open</span></button>
          <div class="tb-sep"></div>
          <button class="tb-btn pri wide" data-act="save" title="Save (⌘S)">${svg('save')}<span>Save</span></button>
          <div class="tb-spacer"></div>
          <span class="tb-chip" title="Document type">${svg('file')}<span>Plain Text</span></span>
        </div>
        <div class="tex-wrap" id="${uid('-wrap')}">
          <div class="tex-doc">
            <textarea id="${uid('-ta')}" class="tex-ta" placeholder="Start typing…" spellcheck="false" autocomplete="off"></textarea>
          </div>
        </div>
        <div class="status-bar split">
          <span class="grow tex-name" id="${uid('-file')}">Untitled</span>
          <span id="${uid('-stats')}">0 words · 0 characters</span>
          <span id="${uid('-caret')}">Ln 1, Col 1</span>
        </div>
      </div>`;
    const ta = ctx.contentEl.querySelector('#' + uid('-ta'));
    const wrap = ctx.contentEl.querySelector('#' + uid('-wrap'));
    const fileLbl = ctx.contentEl.querySelector('#' + uid('-file'));
    const stats = ctx.contentEl.querySelector('#' + uid('-stats'));
    const caret = ctx.contentEl.querySelector('#' + uid('-caret'));

    function autosize() {
      ta.style.height = 'auto';
      ta.style.height = Math.max(ta.scrollHeight, wrap.clientHeight) + 'px';
    }
    function updateStats() {
      const text = ta.value;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const chars = text.length;
      stats.textContent = `${words} ${words === 1 ? 'word' : 'words'} · ${chars} ${chars === 1 ? 'character' : 'characters'}`;
      const upto = text.slice(0, ta.selectionStart);
      const line = upto.split('\n').length;
      const col = upto.length - upto.lastIndexOf('\n');
      caret.textContent = `Ln ${line}, Col ${col}`;
      autosize();
    }
    function setFileLabel(name, saved) {
      fileLbl.textContent = (name || 'Untitled') + (dirty ? ' — Edited' : saved ? ' — Saved' : '');
    }
    function loadFile(id) {
      const node = VOS.fs.get(id);
      if (!node) return;
      currentFileId = id;
      ta.value = node.content || '';
      dirty = false;
      setFileLabel(node.name, true);
      ctx.setTitle('Notepad — ' + node.name);
      updateStats();
    }
    function doSave() {
      if (currentFileId) {
        VOS.fs.write(currentFileId, ta.value);
        const n = VOS.fs.get(currentFileId);
        dirty = false;
        setFileLabel(n.name, true);
        VOS.notify({ title: 'Saved', body: n.name, type: 'success' });
      } else {
        VOS.ask('Save As', 'Untitled.txt').then(name => {
          if (!name) return;
          const parentId = (VOS.state.currentFolder && VOS.fs.get(VOS.state.currentFolder) && VOS.state.currentFolder.indexOf('folder-') === 0) ? VOS.state.currentFolder : VOS.fs.desktopId();
          const node = VOS.fs.createFile(parentId, name, ta.value);
          currentFileId = node.id;
          dirty = false;
          setFileLabel(node.name, true);
          ctx.setTitle('Notepad — ' + node.name);
          VOS.renderDesktop();
          VOS.notify({ title: 'Saved', body: node.name, type: 'success' });
        });
      }
    }

    if (VOS.pendingOpenFile) { loadFile(VOS.pendingOpenFile); VOS.pendingOpenFile = null; }

    ctx.contentEl.querySelector('[data-act="new"]').onclick = () => {
      currentFileId = null; ta.value = ''; dirty = false;
      setFileLabel(null, false); ctx.setTitle('Notepad — Untitled'); updateStats(); ta.focus();
    };
    ctx.contentEl.querySelector('[data-act="open"]').onclick = () => {
      VOS.pickFile(null).then(node => { if (node) loadFile(node.id); });
    };
    ctx.contentEl.querySelector('[data-act="save"]').onclick = doSave;

    ta.addEventListener('input', () => { dirty = true; setFileLabel(currentFileId ? VOS.fs.get(currentFileId).name : null, false); updateStats(); });
    ['keyup', 'click', 'select'].forEach(ev => ta.addEventListener(ev, updateStats));
    ta.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); e.stopPropagation(); doSave(); }
    });
    ctx.contentEl.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); e.stopPropagation(); doSave(); }
    });
    window.addEventListener('resize', autosize);
    setTimeout(autosize, 0);
    updateStats();
  }
});

// ============================================================
// Calculator
// ============================================================
VOS.apps.push({
  id: 'calculator', name: 'Calculator', icon: '🧮', category: 'Utilities', defaultWidth: 340, defaultHeight: 500, desktopShortcut: true, singleInstance: true,
  open(ctx) {
    const uid = (s) => ctx.windowId + s;
    const KEYS = [
      ['C', 'k-fn'], ['±', 'k-fn'], ['%', 'k-fn'], ['/', 'k-op'],
      ['7', ''], ['8', ''], ['9', ''], ['*', 'k-op'],
      ['4', ''], ['5', ''], ['6', ''], ['-', 'k-op'],
      ['1', ''], ['2', ''], ['3', ''], ['+', 'k-op'],
      ['0', 'k-zero'], ['.', ''], ['=', 'k-op']
    ];
    const label = (k) => k === '/' ? '÷' : k === '*' ? '×' : k === '-' ? '−' : k === 'C' ? 'AC' : k === '±' ? '+/−' : k;
    ctx.contentEl.innerHTML = `
      <div class="app calc-app">
        <div class="calc-display" id="${uid('-disp')}" role="status" aria-live="polite">0</div>
        <div class="calc-keys" id="${uid('-keys')}">
          ${KEYS.map(([k, cls]) => `<button type="button" data-k="${k}" class="${cls}" aria-label="${label(k)}">${label(k)}</button>`).join('')}
        </div>
      </div>`;
    const disp = ctx.contentEl.querySelector('#' + uid('-disp'));
    const acBtn = ctx.contentEl.querySelector('[data-k="C"]');
    let expr = '';
    let justEvaluated = false;

    function update() {
      disp.textContent = expr || '0';
      disp.classList.toggle('small', expr.length > 12 && expr.length <= 18);
      disp.classList.toggle('tiny', expr.length > 18);
      if (acBtn) acBtn.textContent = expr ? 'C' : 'AC';
    }
    function evaluate() {
      try {
        const sanitized = expr.replace(/[^0-9+\-*/.() ]/g, '');
        if (!sanitized.trim()) return;
        // eslint-disable-next-line no-new-func
        const res = Function('"use strict";return (' + sanitized + ')')();
        if (res === undefined || res === null || Number.isNaN(res)) throw new Error('bad');
        expr = String(Math.round((res + Number.EPSILON) * 1e10) / 1e10);
        justEvaluated = true;
      } catch (e) {
        expr = 'Error';
        justEvaluated = true;
        setTimeout(() => { if (expr === 'Error') { expr = ''; update(); } }, 1200);
      }
      update();
    }
    function press(k) {
      if (k === 'C') { expr = ''; justEvaluated = false; update(); return; }
      if (k === '±') {
        const m = expr.match(/(-?\d*\.?\d+)$/);
        if (m) {
          const num = m[0];
          expr = expr.slice(0, expr.length - num.length) + (num.startsWith('-') ? num.slice(1) : '-' + num);
        } else if (expr && !justEvaluated) {
          try { expr = String(-(parseFloat(expr))); } catch (e) { }
        }
        update(); return;
      }
      if (k === '%') { expr += '/100'; update(); return; }
      if (k === '=') { evaluate(); return; }
      if (k === 'Backspace') {
        if (justEvaluated) { justEvaluated = false; }
        expr = expr.slice(0, -1);
        update(); return;
      }
      if (justEvaluated && /[0-9.]/.test(k)) { expr = ''; justEvaluated = false; }
      justEvaluated = false;
      if (/[0-9]/.test(k) && expr === '0') expr = '';
      expr += k;
      update();
    }

    ctx.contentEl.querySelectorAll('[data-k]').forEach(btn => {
      btn.addEventListener('click', () => press(btn.dataset.k));
    });
    const keyHandler = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); }
      else if (['+', '-', '*', '/', '.', '%'].includes(e.key)) { press(e.key); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === '=') { press('='); e.preventDefault(); }
      else if (e.key === 'Escape') { press('C'); e.preventDefault(); }
      else if (e.key === 'Backspace') { press('Backspace'); e.preventDefault(); }
      else if (e.key === 'Delete') { press('C'); e.preventDefault(); }
    };
    ctx.contentEl.tabIndex = 0;
    ctx.contentEl.addEventListener('keydown', keyHandler);
    update();
  }
});

// ============================================================
// Terminal
// ============================================================
VOS.apps.push({
  id: 'terminal', name: 'Terminal', icon: '💻', category: 'System', defaultWidth: 700, defaultHeight: 440, desktopShortcut: true, singleInstance: false,
  open(ctx) {
    let cwd = VOS.fs.desktopId();
    const HOST = 'tahoe';
    const uid = (s) => ctx.windowId + s;
    ctx.contentEl.innerHTML = `
      <div class="app term">
        <div class="term-output" id="${uid('-out')}" role="log" aria-label="Terminal output"></div>
        <div class="term-input-row">
          <span class="term-prompt" id="${uid('-prompt')}"></span>
          <input class="term-input" id="${uid('-in')}" autocomplete="off" spellcheck="false" aria-label="Terminal input">
        </div>
      </div>`;
    const out = ctx.contentEl.querySelector('#' + uid('-out'));
    const input = ctx.contentEl.querySelector('#' + uid('-in'));
    const prompt = ctx.contentEl.querySelector('#' + uid('-prompt'));
    function println(text, cls) {
      const line = document.createElement('div');
      line.className = 'term-line' + (cls ? ' ' + cls : '');
      line.textContent = text;
      out.appendChild(line);
      out.scrollTop = out.scrollHeight;
    }
    function pathStr() {
      const name = VOS.fs.get(cwd) ? VOS.fs.get(cwd).name : cwd;
      return cwd === VOS.fs.desktopId() ? '~' : '/' + name;
    }
    function promptStr() { return 'vos@' + HOST + ':' + pathStr() + ' $'; }
    function refreshPrompt() {
      prompt.innerHTML = `<span class="u">vos@${HOST}</span><span class="p">:${VOS.escapeHtml(pathStr())} $</span>`;
      try { ctx.setTitle('vos@' + HOST + ': ' + pathStr() + ' — Terminal'); } catch (e) { }
    }
    println('Last login: ' + new Date().toLocaleString() + ' on ttys001', 'muted');
    println('VOS Terminal v2.0 (Tahoe) — type "help" for commands.', 'term-banner');
    refreshPrompt();
    input.focus();
    const commands = {
      help: () => {
        println('Commands:');
        println('  help            Show this help');
        println('  ls              List directory contents');
        println('  cd <dir|..<|start|>/>   Change directory');
        println('  pwd             Print working directory');
        println('  cat <file>      Print file contents');
        println('  echo <text>     Print text');
        println('  mkdir <name>    Create directory');
        println('  touch <name>    Create empty file');
        println('  rm <name>       Delete file/folder');
        println('  mv <src> <dst>  Move/rename');
        println('  clear           Clear screen');
        println('  date            Show date/time');
        println('  whoami          Show current user');
        println('  uname           System info');
        println('  apps            List installed apps');
        println('  open <app>      Launch an app');
        println('  theme <name>    Change theme (dark, light, midnight, ocean, aurora, sunset)');
        println('  notify <text>   Send notification');
        println('  exit            Close terminal');
      },
      ls: (args) => {
        const target = args[0] ? resolvePath(args[0]) : cwd;
        const n = VOS.fs.get(target);
        if (!n) { println('ls: cannot access "' + args[0] + '": No such directory', 'err'); return; }
        if (n.type !== 'folder') { println(n.name); return; }
        const children = VOS.fs.list(target);
        if (children.length === 0) { println('(empty)'); return; }
        children.forEach(c => {
          println((c.type === 'folder' ? '📁 ' : c.type === 'shortcut' ? '🔗 ' : '📄 ') + c.name);
        });
      },
      cd: (args) => {
        if (!args[0] || args[0] === '~') { cwd = VOS.fs.desktopId(); refreshPrompt(); return; }
        if (args[0] === '/') { cwd = 'root'; refreshPrompt(); return; }
        const target = resolvePath(args[0]);
        const n = VOS.fs.get(target);
        if (!n) { println('cd: no such directory: ' + args[0]); return; }
        if (n.type !== 'folder') { println('cd: not a directory: ' + args[0]); return; }
        cwd = target; refreshPrompt();
      },
      pwd: () => println(VOS.fs.path(cwd)),
      cat: (args) => {
        if (!args[0]) { println('cat: missing operand'); return; }
        const target = resolvePath(args[0]);
        const n = VOS.fs.get(target);
        if (!n) { println('cat: ' + args[0] + ': No such file'); return; }
        if (n.type === 'folder') { println('cat: ' + args[0] + ': Is a directory'); return; }
        println(n.content || '');
      },
      echo: (args) => println(args.join(' ')),
      mkdir: async (args) => {
        if (!args[0]) { println('mkdir: missing operand'); return; }
        VOS.fs.createFolder(cwd, args[0]);
        println('created directory: ' + args[0]);
        VOS.renderDesktop();
      },
      touch: (args) => {
        if (!args[0]) { println('touch: missing operand'); return; }
        VOS.fs.createFile(cwd, args[0], '');
        println('created file: ' + args[0]);
        VOS.renderDesktop();
      },
      rm: (args) => {
        if (!args[0]) { println('rm: missing operand'); return; }
        const target = resolvePath(args[0]);
        const n = VOS.fs.get(target);
        if (!n) { println('rm: cannot remove "' + args[0] + '": No such file'); return; }
        if (['root', 'folder-desktop', 'folder-documents', 'folder-downloads', 'folder-pictures', 'folder-music'].includes(target)) { println('rm: cannot remove system directory'); return; }
        VOS.fs.deleteNode(target);
        println('removed: ' + args[0]);
        VOS.renderDesktop();
      },
      mv: (args) => {
        if (args.length < 2) { println('mv: missing operands'); return; }
        const src = resolvePath(args[0]);
        const dstName = args[1];
        const n = VOS.fs.get(src);
        if (!n) { println('mv: cannot stat "' + args[0] + '"'); return; }
        // if dst is existing folder, move into it; else rename
        const dstNode = VOS.fs.get(resolvePath(dstName));
        if (dstNode && dstNode.type === 'folder') {
          VOS.fs.move(src, dstNode.id);
          println('moved ' + args[0] + ' -> ' + args[1]);
        } else {
          VOS.fs.rename(src, dstName);
          println('renamed ' + args[0] + ' -> ' + dstName);
        }
        VOS.renderDesktop();
      },
      clear: () => { out.innerHTML = ''; },
      date: () => println(new Date().toString()),
      whoami: () => println(VOS.state.user.name),
      uname: () => println('VOS Virtual Operating System 2.0 (browser)'),
      apps: () => VOS.apps.forEach(a => println(`${a.id.padEnd(16)} ${a.name}  ${a.category}`)),
      open: (args) => {
        if (!args[0]) { println('open: missing app name'); return; }
        const app = VOS.appById(args[0]);
        if (!app) { println('open: unknown app "' + args[0] + '"'); return; }
        VOS.launchApp(args[0]);
        println('launched ' + args[0]);
      },
      theme: (args) => {
        const t = args[0] || '';
        if (!t) { println('current theme: ' + (VOS.state.theme || 'default')); return; }
        VOS.state.theme = (t === 'default' || t === 'dark') ? '' : t;
        VOS.state.settings.darkMode = (t === 'midnight');
        VOS.applyTheme();
        VOS.saveState();
        println('theme set to ' + (t));
      },
      notify: (args) => { VOS.notify({ title: 'Terminal', body: args.join(' ') || 'ping', type: 'info' }); },
      exit: () => ctx.closeWindow()
    };

    function resolvePath(p) {
      // simple resolver relative to cwd; supports .. and leading /
      let base = cwd;
      if (p.startsWith('/')) base = 'root';
      const stack = VOS.fs.path(base).split('/').filter(Boolean);
      // rebuild id by walking? easier: walk names
      // We'll implement name-based traversal from baseId
      let curId = p.startsWith('/') ? 'root' : cwd;
      const parts = p.split('/').filter(Boolean);
      for (const part of parts) {
        if (part === '.') continue;
        if (part === '..') {
          const n = VOS.fs.get(curId);
          if (n && n.parentId) curId = n.parentId;
          else if (curId !== 'root') curId = 'root';
        } else {
          const found = VOS.fs.list(curId).find(c => c.name.toLowerCase() === part.toLowerCase());
          if (found) curId = found.id;
          else return null;
        }
      }
      return curId;
    }

    input.addEventListener('keydown', async (e) => {
      if (e.key === 'Enter') {
        const val = input.value.trim();
        input.value = '';
        println(promptStr() + ' ' + val);
        if (val === '') return;
        const parts = val.match(/"([^"]*)"|(\S+)/g) || [];
        const tokens = parts.map(t => t.replace(/^"|"$/g, ''));
        const cmd = tokens[0].toLowerCase();
        const args = tokens.slice(1);
        if (commands[cmd]) {
          try { await commands[cmd](args); }
          catch (err) { println('error: ' + (err && err.message ? err.message : err)); }
        } else {
          println(cmd + ': command not found');
        }
        refreshPrompt();
        out.scrollTop = out.scrollHeight;
      }
    });
    ctx.contentEl.addEventListener('click', () => input.focus());
  }
});

// ============================================================
// Browser
// ============================================================
VOS.apps.push({
  id: 'browser', name: 'Browser', icon: '🌐', category: 'Internet', defaultWidth: 960, defaultHeight: 620, desktopShortcut: true, singleInstance: false,
  open(ctx) {
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    const START = 'about:start';
    const FAVS = [
      { title: 'Apple', url: 'https://www.apple.com', bg: 'linear-gradient(135deg,#9aa0a6,#3a3a3c)' },
      { title: 'Wikipedia', url: 'https://www.wikipedia.org', bg: 'linear-gradient(135deg,#4a5568,#161c26)' },
      { title: 'Example', url: 'https://example.com', bg: 'linear-gradient(135deg,#5ac8fa,#0a6cff)' },
      { title: 'MDN Docs', url: 'https://developer.mozilla.org', bg: 'linear-gradient(135deg,#2b2b33,#0d0d10)' },
      { title: 'Hacker News', url: 'https://news.ycombinator.com', bg: 'linear-gradient(135deg,#ff9f4d,#ff6a00)' },
      { title: 'OpenStreetMap', url: 'https://www.openstreetmap.org', bg: 'linear-gradient(135deg,#8bd07c,#3f8f47)' }
    ];
    let tabs = [{ id: 1, url: START, history: [START], at: 0 }];
    let activeId = 1, nextId = 2;

    ctx.contentEl.innerHTML = `
      <div class="app saf">
        <div class="tb">
          <button class="tb-btn" data-act="back" title="Show the previous page" aria-label="Back">${svg('back')}</button>
          <button class="tb-btn" data-act="fwd" title="Show the next page" aria-label="Forward">${svg('fwd')}</button>
          <button class="tb-btn" data-act="reload" title="Reload this page" aria-label="Reload">${svg('refresh')}</button>
          <label class="saf-addr">
            <span class="lock" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3.5" y="7" width="9" height="6.2" rx="1.4"/><path d="M5.8 7V5.4a2.2 2.2 0 0 1 4.4 0V7"/></svg></span>
            <input id="${uid('-url')}" type="text" placeholder="Search or enter website name" spellcheck="false" autocomplete="off" aria-label="Address and search">
            <button type="button" class="addr-btn" data-act="reload-addr" title="Reload this page" aria-label="Reload">${svg('refresh')}</button>
          </label>
          <button class="tb-btn" data-act="external" title="Open in a new browser tab" aria-label="Open externally">${svg('share')}</button>
          <button class="tb-btn" data-act="newtab" title="New Tab" aria-label="New Tab">${svg('plus')}</button>
        </div>
        <div class="saf-tabs" id="${uid('-tabs')}" role="tablist" aria-label="Open tabs"></div>
        <div class="saf-page">
          <iframe id="${uid('-frame')}" title="Web page"></iframe>
          <div class="saf-blank" id="${uid('-blank')}"></div>
        </div>
        <div class="status-bar split">
          <span class="grow" id="${uid('-status')}">Start Page</span>
          <span>Some sites refuse to be embedded</span>
        </div>
      </div>`;

    const tabsEl = ctx.contentEl.querySelector('#' + uid('-tabs'));
    const frame = ctx.contentEl.querySelector('#' + uid('-frame'));
    const blank = ctx.contentEl.querySelector('#' + uid('-blank'));
    const urlInput = ctx.contentEl.querySelector('#' + uid('-url'));
    const statusEl = ctx.contentEl.querySelector('#' + uid('-status'));
    const backBtn = ctx.contentEl.querySelector('[data-act="back"]');
    const fwdBtn = ctx.contentEl.querySelector('[data-act="fwd"]');

    blank.innerHTML = `
      <h3>Good ${(new Date().getHours() < 5 ? 'evening' : new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening')}, ${VOS.escapeHtml((VOS.state.user && VOS.state.user.name) || 'there')}</h3>
      <div class="saf-favs">
        ${FAVS.map(f => `<button type="button" class="saf-fav" data-url="${f.url}"><span class="fav-ico" style="background:${f.bg}">${f.title[0]}</span><span>${VOS.escapeHtml(f.title)}</span></button>`).join('')}
      </div>
      <div class="hint">Type a URL or search term above and press <kbd>Return</kbd>. Pages load inside an embedded frame — some websites (Google, YouTube, and others) refuse to be embedded and will show a blank frame; use ↗ to open those in a real tab.</div>`;

    const active = () => tabs.find(t => t.id === activeId);
    function normalize(v) {
      v = (v || '').trim();
      if (!v) return null;
      if (v === START) return START;
      if (/^https?:\/\//i.test(v)) return v;
      if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(v) || /^localhost/.test(v)) return 'https://' + v;
      return 'https://duckduckgo.com/?q=' + encodeURIComponent(v);
    }
    const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; } };

    function render(loadPage) {
      const t = active();
      if (!t) return;
      tabsEl.innerHTML = tabs.map(tb => `
        <button type="button" class="saf-tab${tb.id === activeId ? ' active' : ''}" data-tab="${tb.id}" role="tab" aria-selected="${tb.id === activeId}">
          <span class="t-fav"></span>
          <span class="t-title">${VOS.escapeHtml(tb.url === START ? 'Start Page' : hostOf(tb.url))}</span>
          <span class="t-close" data-close="${tb.id}" title="Close Tab" aria-label="Close Tab">×</span>
        </button>`).join('') +
        `<button type="button" class="saf-tab add" data-newtab="1" title="New Tab" aria-label="New Tab">${svg('plus')}</button>`;

      if (t.url === START) {
        blank.style.display = 'flex';
        frame.style.display = 'none';
      } else {
        blank.style.display = 'none';
        frame.style.display = 'block';
        if (loadPage !== false) frame.src = t.url;
      }
      if (document.activeElement !== urlInput) urlInput.value = t.url === START ? '' : t.url;
      backBtn.disabled = t.at <= 0;
      fwdBtn.disabled = t.at >= t.history.length - 1;
      statusEl.textContent = t.url === START ? 'Start Page' : t.url;
      try { ctx.setTitle((t.url === START ? 'Start Page' : hostOf(t.url)) + ' — Browser'); } catch (e) { }
    }
    function navigate(raw) {
      const t = active(); if (!t) return;
      const url = normalize(raw);
      if (!url) return;
      t.url = url;
      t.history = t.history.slice(0, t.at + 1);
      if (t.history[t.history.length - 1] !== url) { t.history.push(url); t.at = t.history.length - 1; }
      render(true);
    }
    function goBack() { const t = active(); if (t && t.at > 0) { t.at--; t.url = t.history[t.at]; render(true); } }
    function goFwd() { const t = active(); if (t && t.at < t.history.length - 1) { t.at++; t.url = t.history[t.at]; render(true); } }
    function reload() {
      const t = active(); if (!t || t.url === START) return;
      try { frame.contentWindow.location.reload(); } catch (e) { frame.src = t.url; }
    }
    function newTab() {
      const id = nextId++;
      tabs.push({ id, url: START, history: [START], at: 0 });
      activeId = id;
      render(false);
      urlInput.focus();
    }
    function closeTab(id) {
      if (tabs.length === 1) { ctx.closeWindow(); return; }
      const idx = tabs.findIndex(t => t.id === id);
      if (idx === -1) return;
      tabs.splice(idx, 1);
      if (activeId === id) activeId = tabs[Math.max(0, idx - 1)].id;
      render(true);
    }

    ctx.contentEl.querySelector('[data-act="back"]').addEventListener('click', goBack);
    ctx.contentEl.querySelector('[data-act="fwd"]').addEventListener('click', goFwd);
    ctx.contentEl.querySelector('[data-act="reload"]').addEventListener('click', reload);
    ctx.contentEl.querySelector('[data-act="reload-addr"]').addEventListener('click', (e) => { e.preventDefault(); reload(); });
    ctx.contentEl.querySelector('[data-act="external"]').addEventListener('click', () => {
      const t = active();
      if (t && t.url !== START) window.open(t.url, '_blank', 'noopener');
    });
    ctx.contentEl.querySelector('[data-act="newtab"]').addEventListener('click', newTab);
    urlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { navigate(urlInput.value); urlInput.blur(); }
      else if (e.key === 'Escape') { urlInput.value = active().url === START ? '' : active().url; urlInput.blur(); }
    });
    urlInput.addEventListener('focus', () => urlInput.select());
    tabsEl.addEventListener('click', (e) => {
      const close = e.target.closest('[data-close]');
      if (close) { e.stopPropagation(); closeTab(+close.dataset.close); return; }
      if (e.target.closest('[data-newtab]')) { newTab(); return; }
      const tab = e.target.closest('[data-tab]');
      if (tab) { activeId = +tab.dataset.tab; render(true); }
    });
    blank.addEventListener('click', (e) => {
      const f = e.target.closest('[data-url]');
      if (f) navigate(f.dataset.url);
    });
    ctx.contentEl.tabIndex = 0;
    ctx.contentEl.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 't') { e.preventDefault(); newTab(); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'w') { e.preventDefault(); closeTab(activeId); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'r') { e.preventDefault(); reload(); }
    });
    render(false);
  }
});

// ============================================================
// Settings
// ============================================================
VOS.apps.push({
  id: 'settings', name: 'Settings', icon: '⚙️', category: 'System', defaultWidth: 820, defaultHeight: 580, desktopShortcut: true, singleInstance: true,
  open(ctx) {
    const $ = (s) => ctx.contentEl.querySelector(s);
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    const st = () => (VOS.state.settings = VOS.state.settings || {});

    const G = {
      palette: '<path d="M8 2.6c-3 0-5.4 2.2-5.4 5 0 1.7 1 2.7 1.9 3.3.7.4 1.1.8 1.1 1.5v.6h4.8v-.6c0-.7.4-1.1 1.1-1.5.9-.6 1.9-1.6 1.9-3.3 0-2.8-2.4-5-5.4-5z"/><path d="M6.2 13.4h3.6"/>',
      image: '<rect x="2.2" y="3.2" width="11.6" height="9.6" rx="1.6"/><circle cx="5.6" cy="6.4" r="1.1"/><path d="M3.2 11 6.4 7.9l2.1 2 1.7-1.4 2.2 2.5"/>',
      display: '<rect x="1.8" y="3" width="12.4" height="8" rx="1.5"/><path d="M6 13.2h4M8 11v2.2"/>',
      sound: '<path d="M3 6.2h2.4L8.6 3.4v9.2L5.4 9.8H3z"/><path d="M10.8 6a3 3 0 0 1 0 4"/>',
      bell: '<path d="M8 2.4a3.6 3.6 0 0 0-3.6 3.6c0 3-1.2 4-1.2 4h9.6s-1.2-1-1.2-4A3.6 3.6 0 0 0 8 2.4z"/><path d="M6.7 12.4a1.5 1.5 0 0 0 2.6 0"/>',
      person: '<circle cx="8" cy="5.4" r="2.6"/><path d="M2.8 13.4c.4-2.4 2.6-3.8 5.2-3.8s4.8 1.4 5.2 3.8"/>',
      info: '<circle cx="8" cy="8" r="5.7"/><path d="M8 7.4v3.2M8 5.3v.1"/>'
    };
    const sq = (bg, glyph) => `<span class="side-ico sq" style="background:${bg}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph}</svg></span>`;

    const PANES = [
      { id: 'appearance', label: 'Appearance', group: 'Preferences', icon: sq('linear-gradient(135deg,#5e9cff,#7c3aed)', G.palette) },
      { id: 'wallpaper', label: 'Wallpaper', group: 'Preferences', icon: sq('linear-gradient(135deg,#5ac8fa,#0a84ff)', G.image) },
      { id: 'displays', label: 'Displays', group: 'Preferences', icon: sq('linear-gradient(135deg,#8e8e93,#3a3a3c)', G.display) },
      { id: 'sound', label: 'Sound', group: 'Preferences', icon: sq('linear-gradient(135deg,#ff6b6b,#ff2d55)', G.sound) },
      { id: 'notifications', label: 'Notifications', group: 'Preferences', icon: sq('linear-gradient(135deg,#ff7b54,#ff3b30)', G.bell) },
      { id: 'accounts', label: 'Users & Accounts', group: 'System', icon: sq('linear-gradient(135deg,#a78bfa,#7c3aed)', G.person) },
      { id: 'about', label: 'About', group: 'System', icon: sq('linear-gradient(135deg,#9aa0a6,#48484a)', G.info) }
    ];
    const ACCENTS = ['#0a84ff', '#5e5ce6', '#7c3aed', '#d6336c', '#ff375f', '#ff9f0a', '#ffd60a', '#30d158', '#64d2ff', '#8e8e93'];
    const WALLS = [
      { id: 'dark.jpg', label: 'Tahoe', css: "url('dark.jpg') center/cover" },
      { id: 'aurora', label: 'Aurora', css: 'linear-gradient(135deg,#0f3460,#1a1a2e 60%,#7c3aed)' },
      { id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg,#ff9f0a,#ff375f 55%,#2d1b2e)' },
      { id: 'ocean', label: 'Ocean', css: 'linear-gradient(135deg,#00b4d8,#0c1d2b)' },
      { id: 'midnight', label: 'Midnight', css: 'linear-gradient(135deg,#161b22,#0d1117 60%,#58a6ff)' },
      { id: 'default', label: 'Graphite', css: 'linear-gradient(135deg,#2a2a30,#101014)' }
    ];

    let pane = 'appearance', query = '';
    let hist = [pane], histAt = 0;

    ctx.contentEl.innerHTML = `
      <div class="app set">
        <div class="tb">
          <button class="tb-btn" data-act="back" title="Back" aria-label="Back">${svg('back')}</button>
          <button class="tb-btn" data-act="fwd" title="Forward" aria-label="Forward">${svg('fwd')}</button>
          <label class="search-field set-search">
            ${svg('search')}
            <input type="search" id="${uid('-q')}" placeholder="Search Settings" spellcheck="false" autocomplete="off" aria-label="Search settings">
          </label>
          <div class="tb-spacer"></div>
          <span class="tb-chip tb-hide-sm"><span class="dot"></span><span>VOS ${VOS.escapeHtml(VOS.version || '2.0')}</span></span>
        </div>
        <div class="body-split">
          <aside class="side set-side" id="${uid('-sb')}" aria-label="Settings categories"></aside>
          <div class="set-content" id="${uid('-content')}"></div>
        </div>
      </div>`;

    const elSb = $('#' + uid('-sb'));
    const elContent = $('#' + uid('-content'));
    const elQ = $('#' + uid('-q'));

    /* shared bits */
    const row = (title, desc, ctrl) => `<div class="row"><div class="row-main"><div class="row-t">${title}</div>${desc ? `<div class="row-d">${desc}</div>` : ''}</div><div class="row-ctrl">${ctrl == null ? '' : ctrl}</div></div>`;
    const toggle = (id, on, label) => `<label class="toggle-switch"${label ? ` title="${label}"` : ''}><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span class="toggle-slider"></span></label>`;
    const initial = (name) => ((name || 'V').trim()[0] || 'V').toUpperCase();

    function swatchesHtml() {
      const cur = (VOS.state.accent || '#0a84ff').toLowerCase();
      return `<div class="swatches">${ACCENTS.map(c => `<button type="button" class="sw${c.toLowerCase() === cur ? ' active' : ''}" data-accent="${c}" style="background:${c}" title="${c}" aria-label="Accent ${c}"></button>`).join('')}
        <input type="color" id="${uid('-accent')}" value="${VOS.state.accent || '#0a84ff'}" title="Custom accent" aria-label="Custom accent color"></div>`;
    }
    function setAccent(color) {
      VOS.state.accent = color;
      document.documentElement.style.setProperty('--accent', color);
      VOS.saveState();
    }

    /* pane renderers */
    function paneAppearance() {
      const theme = VOS.state.theme || '';
      const light = theme === 'light';
      elContent.innerHTML = `
        <div class="set-page center">
          <h2 class="set-title">Appearance</h2>
          <p class="set-sub">Choose how windows, menus, and Liquid Glass surfaces are rendered across VOS.</p>
          <div class="theme-cards">
            <button type="button" class="theme-card${light ? ' active' : ''}" data-settheme="light">
              <span class="tc-prev light"><span class="tc-side"><i></i><i></i><i></i></span><span class="tc-main"><i></i><i></i><i></i></span></span>
              <span class="tc-label"><span class="radio"></span>Light</span>
            </button>
            <button type="button" class="theme-card${!light ? ' active' : ''}" data-settheme="dark">
              <span class="tc-prev dark"><span class="tc-side"><i></i><i></i><i></i></span><span class="tc-main"><i></i><i></i><i></i></span></span>
              <span class="tc-label"><span class="radio"></span>Dark</span>
            </button>
          </div>
          <div class="card">
            ${row('Accent Color', 'Used for buttons, selection pills, and focus rings.', swatchesHtml())}
            ${row('Color Theme', 'Extra dark themes for the whole desktop shell.',
        `<select id="${uid('-theme')}" aria-label="Color theme">
                <option value="">Default Dark</option>
                <option value="midnight">Midnight</option>
                <option value="ocean">Ocean</option>
                <option value="aurora">Aurora</option>
                <option value="sunset">Sunset</option>
              </select>`)}
          </div>
          <div class="set-section">${svg('grid')}Interface</div>
          <div class="card">
            ${row('Animations', 'Window, Dock, and unlock motion effects.', toggle(uid('-anim'), st().animations !== false))}
            ${row('Transparency', 'Liquid Glass blur on windows, menus, and panels.', toggle(uid('-trans'), st().transparency !== false))}
          </div>
        </div>`;
      const sel = $('#' + uid('-theme'));
      sel.value = light ? '' : theme;
      sel.addEventListener('change', () => {
        VOS.state.theme = sel.value;
        if (st().darkMode) { st().darkMode = false; }
        VOS.applyTheme(); VOS.saveState();
        VOS.notify({ title: 'Theme applied', body: sel.options[sel.selectedIndex].text, type: 'success' });
        paneAppearance(); renderSidebar();
      });
      elContent.querySelectorAll('[data-settheme]').forEach(b => b.addEventListener('click', () => {
        const want = b.dataset.settheme;
        if (want === 'light') VOS.state.theme = 'light';
        else if (VOS.state.theme === 'light') VOS.state.theme = '';
        st().darkMode = false;
        VOS.applyTheme(); VOS.saveState();
        paneAppearance(); renderSidebar();
      }));
      elContent.querySelectorAll('[data-accent]').forEach(b => b.addEventListener('click', () => { setAccent(b.dataset.accent); paneAppearance(); }));
      const ac = $('#' + uid('-accent'));
      if (ac) ac.addEventListener('input', () => setAccent(ac.value));
      const anim = $('#' + uid('-anim'));
      if (anim) anim.addEventListener('change', () => { st().animations = anim.checked; VOS.saveState(); });
      const trans = $('#' + uid('-trans'));
      if (trans) trans.addEventListener('change', () => { st().transparency = trans.checked; VOS.applyTheme(); VOS.saveState(); });
    }

    function paneWallpaper() {
      const cur = VOS.state.wallpaper || 'dark.jpg';
      elContent.innerHTML = `
        <div class="set-page center">
          <h2 class="set-title">Wallpaper</h2>
          <p class="set-sub">The desktop picture is shared by the lock screen and the desktop for a continuous reveal.</p>
          <div class="wall-grid">
            ${WALLS.map(w => `<button type="button" class="wall-tile${w.id === cur ? ' active' : ''}" data-wall="${w.id}" style="background:${w.css}"><span class="check">✓</span><span>${w.label}</span></button>`).join('')}
          </div>
        </div>`;
      elContent.querySelectorAll('[data-wall]').forEach(t => t.addEventListener('click', () => {
        VOS.state.wallpaper = t.dataset.wall;
        VOS.applyWallpaper();
        VOS.saveState();
        paneWallpaper();
        VOS.notify({ title: 'Wallpaper changed', body: WALLS.find(w => w.id === t.dataset.wall).label, type: 'success' });
      }));
    }

    function paneDisplays() {
      const bright = VOS.state.brightness != null ? VOS.state.brightness : 80;
      const hour24 = st().hour12 === false;
      elContent.innerHTML = `
        <div class="set-page center">
          <h2 class="set-title">Displays</h2>
          <p class="set-sub">Screen and clock presentation for the built-in display.</p>
          <div class="card">
            ${row('Brightness', 'Dims the wallpaper behind your windows.',
        `<input type="range" id="${uid('-bright')}" min="25" max="100" value="${bright}" aria-label="Brightness">`)}
            ${row('24-Hour Time', 'Show times as 14:30 instead of 2:30 PM.', toggle(uid('-h24'), hour24))}
          </div>
          <div class="card">
            ${row('Resolution', 'Logical desktop size', `<span class="tb-chip">${window.innerWidth} × ${window.innerHeight}</span>`)}
            ${row('Color Profile', 'Liquid Glass (P3 simulated)', `<span class="tb-chip">VOS Glass</span>`)}
          </div>
        </div>`;
      const br = $('#' + uid('-bright'));
      const paintRange = (el) => { const pct = ((+el.value - +el.min) / (+el.max - +el.min)) * 100; el.style.setProperty('--range', pct + '%'); };
      paintRange(br);
      br.addEventListener('input', () => {
        VOS.state.brightness = +br.value;
        st().brightness = +br.value;
        VOS.applyWallpaper();
        const sb = VOS.qs('#slider-brightness'); if (sb) sb.value = br.value;
        paintRange(br);
        VOS.saveState();
      });
      const h24 = $('#' + uid('-h24'));
      h24.addEventListener('change', () => { st().hour12 = !h24.checked; VOS.saveState(); VOS.updateClock(); });
    }

    function paneSound() {
      const vol = st().sound != null ? st().sound : (VOS.state.volume != null ? VOS.state.volume : 75);
      elContent.innerHTML = `
        <div class="set-page center">
          <h2 class="set-title">Sound</h2>
          <p class="set-sub">Alert volume and interface sounds for lock, unlock, and clicks.</p>
          <div class="card">
            ${row('Output Volume', 'Master volume used by VOS sounds.',
        `<input type="range" id="${uid('-vol')}" min="0" max="100" value="${vol}" aria-label="Output volume">`)}
            ${row('Interface Sounds', 'Play subtle sounds for lock, unlock, and clicks.', toggle(uid('-sounds'), st().uiSounds !== false))}
          </div>
        </div>`;
      const volEl = $('#' + uid('-vol'));
      const paintRange = (el) => { const pct = ((+el.value - +el.min) / (+el.max - +el.min)) * 100; el.style.setProperty('--range', pct + '%'); };
      paintRange(volEl);
      volEl.addEventListener('input', () => {
        st().sound = +volEl.value;
        VOS.state.volume = +volEl.value;
        const sv = VOS.qs('#slider-volume'); if (sv) sv.value = volEl.value;
        paintRange(volEl);
        VOS.saveState();
      });
      const snd = $('#' + uid('-sounds'));
      snd.addEventListener('change', () => { st().uiSounds = snd.checked; VOS.saveState(); if (snd.checked) VOS.playSound('click'); });
    }

    function paneNotifications() {
      const count = (VOS.state.notifications || []).length;
      elContent.innerHTML = `
        <div class="set-page center">
          <h2 class="set-title">Notifications</h2>
          <p class="set-sub">Choose how VOS delivers app notifications.</p>
          <div class="card">
            ${row('Notification Banners', 'Show floating banners in the corner of the desktop.', toggle(uid('-banners'), st().banners !== false))}
          </div>
          <div class="set-section">${svg('bell')}Notification Center</div>
          <div class="card">
            ${row('Stored Notifications', 'Notifications stay in Notification Center even when banners are off.', `<span class="tb-chip">${count} ${count === 1 ? 'item' : 'items'}</span>`)}
            ${row('Clear All', 'Remove every stored notification.', `<button type="button" class="btn danger" id="${uid('-clear')}">Clear All</button>`)}
          </div>
        </div>`;
      const banners = $('#' + uid('-banners'));
      banners.addEventListener('change', () => { st().banners = banners.checked; VOS.saveState(); if (banners.checked) VOS.notify({ title: 'Banners enabled', body: 'You will see notification banners again.', type: 'success' }); });
      $('#' + uid('-clear')).addEventListener('click', () => {
        VOS.state.notifications = [];
        VOS.saveState();
        VOS.updateNotificationBadge();
        VOS.renderNotificationCenter();
        paneNotifications();
        VOS.notify({ title: 'Notifications cleared', body: '' });
      });
    }

    function paneAccounts() {
      elContent.innerHTML = `
        <div class="set-page center">
          <h2 class="set-title">Users & Accounts</h2>
          <p class="set-sub">Your local VOS profile. Sign-in is simulated for this demo — treat the PIN as a convenience lock, not real security.</p>
          <div class="set-account" style="max-width:320px;cursor:default">
            <span class="avatar">${initial(VOS.state.user.name)}</span>
            <span class="who"><b>${VOS.escapeHtml(VOS.state.user.name || 'User')}</b><span>VOS Account</span></span>
          </div>
          <div class="card">
            ${row('Display Name', 'Shown on the lock screen and menu bar.', `<input type="text" id="${uid('-name')}" value="${VOS.escapeHtml(VOS.state.user.name || '')}" aria-label="Display name">`)}
            ${row('Status', 'Shown under your name on the lock screen.', `<input type="text" id="${uid('-status')}" value="${VOS.escapeHtml(VOS.state.user.status || '')}" aria-label="Status">`)}
            ${row('Lock Screen PIN', '4 digits. Leave blank to skip the PIN step.', `<input type="password" id="${uid('-pin')}" maxlength="4" value="${VOS.escapeHtml(VOS.state.user.pin || '')}" aria-label="PIN">`)}
            ${row('', '', `<button type="button" class="btn pri" id="${uid('-save-user')}">Save</button>`)}
          </div>
        </div>`;
      $('#' + uid('-save-user')).addEventListener('click', () => {
        VOS.state.user.name = $('#' + uid('-name')).value.trim() || VOS.state.user.name;
        VOS.state.user.status = $('#' + uid('-status')).value.trim() || VOS.state.user.status;
        VOS.state.user.pin = $('#' + uid('-pin')).value.trim();
        const lockName = VOS.qs('#lock-name'); if (lockName) lockName.textContent = VOS.state.user.name;
        const startName = VOS.qs('#start-username'); if (startName) startName.textContent = VOS.state.user.name;
        VOS.saveState();
        renderSidebar();
        VOS.notify({ title: 'Account updated', type: 'success' });
      });
    }

    function paneAbout() {
      const fsNodes = Object.keys(VOS.state.fs || {}).length;
      const bytes = Object.values(VOS.state.fs || {}).reduce((a, n) => a + ((n.content || '').length), 0);
      const app = VOS.appById('settings');
      elContent.innerHTML = `
        <div class="set-page center">
          <h2 class="set-title">About</h2>
          <div class="set-about-hero">
            ${app && app.iconImg ? `<img src="${app.iconImg}" alt="">` : ''}
            <div>
              <h3>VOS — Virtual Operating System</h3>
              <p>Version ${VOS.escapeHtml(VOS.version || '2.0')} (Web Edition) · macOS Tahoe experience</p>
            </div>
          </div>
          <div class="card">
            <div class="kv"><b>Apps installed</b><span>${VOS.apps.length}</span></div>
            <div class="kv"><b>Files & folders</b><span>${fsNodes}</span></div>
            <div class="kv"><b>Document data</b><span>${(bytes / 1024).toFixed(1)} KB</span></div>
            <div class="kv"><b>Open windows</b><span>${VOS.windows.size}</span></div>
            <div class="kv"><b>Notifications stored</b><span>${(VOS.state.notifications || []).length}</span></div>
            <div class="kv"><b>Items in Trash</b><span>${(VOS.state.trash || []).length}</span></div>
            <div class="kv"><b>Storage</b><span>Virtual (localStorage)</span></div>
          </div>
          <div class="set-section">${svg('info')}Keyboard Shortcuts</div>
          <div class="card">
            ${row('Spotlight Search', 'App and file search', '<span class="tb-chip"><kbd>Ctrl</kbd> + <kbd>Space</kbd></span>')}
            ${row('Terminal', 'Open a new Terminal window', '<span class="tb-chip"><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>T</kbd></span>')}
            ${row('App Switcher', 'Cycle through open windows', '<span class="tb-chip"><kbd>Alt</kbd> + <kbd>Tab</kbd></span>')}
            ${row('Lock Screen', 'Lock the session', '<span class="tb-chip"><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>L</kbd></span>')}
          </div>
          <div class="card">
            ${row('Reset VOS', 'Clear all files, settings, and notifications from this browser.', `<button type="button" class="btn danger" id="${uid('-reset')}">Reset…</button>`)}
          </div>
        </div>`;
      $('#' + uid('-reset')).addEventListener('click', () => {
        VOS.confirm('Reset VOS to defaults? This clears all files and settings.').then(yes => {
          if (yes) { localStorage.removeItem('vos-data-v2'); location.reload(); }
        });
      });
    }

    const RENDER = { appearance: paneAppearance, wallpaper: paneWallpaper, displays: paneDisplays, sound: paneSound, notifications: paneNotifications, accounts: paneAccounts, about: paneAbout };

    function renderSidebar() {
      const groups = [...new Set(PANES.map(p => p.group))];
      const account = `
        <button type="button" class="set-account" data-pane="accounts">
          <span class="avatar">${initial(VOS.state.user.name)}</span>
          <span class="who"><b>${VOS.escapeHtml(VOS.state.user.name || 'User')}</b><span>VOS Account</span></span>
          <span class="chev">›</span>
        </button>`;
      const body = groups.map(g => {
        const rows = PANES.filter(p => p.group === g && (!query || p.label.toLowerCase().includes(query))).map(p =>
          `<button type="button" class="side-item${pane === p.id ? ' active' : ''}" data-pane="${p.id}">${p.icon}<span>${p.label}</span></button>`).join('');
        return rows ? `<div class="side-h">${g}</div>${rows}` : '';
      }).join('');
      elSb.innerHTML = account + (body || `<div class="empty" style="padding:18px 8px"><div class="empty-t">No Results</div><div class="empty-d">No settings match “${VOS.escapeHtml(query)}”.</div></div>`);
      elSb.querySelectorAll('[data-pane]').forEach(b => b.addEventListener('click', () => goto(b.dataset.pane)));
    }
    function goto(id, push) {
      if (!PANES.some(p => p.id === id)) return;
      pane = id;
      if (push !== false) {
        hist = hist.slice(0, histAt + 1);
        if (hist[histAt] !== id) { hist.push(id); histAt = hist.length - 1; }
      }
      const p = PANES.find(x => x.id === id);
      try { ctx.setTitle('Settings — ' + p.label); } catch (e) { }
      render();
    }
    function render() {
      renderSidebar();
      $('[data-act="back"]').disabled = histAt <= 0;
      $('[data-act="fwd"]').disabled = histAt >= hist.length - 1;
      (RENDER[pane] || paneAppearance)();
      elContent.scrollTop = 0;
    }

    $('[data-act="back"]').addEventListener('click', () => { if (histAt > 0) { histAt--; pane = hist[histAt]; render(); } });
    $('[data-act="fwd"]').addEventListener('click', () => { if (histAt < hist.length - 1) { histAt++; pane = hist[histAt]; render(); } });
    elQ.addEventListener('input', () => { query = elQ.value.trim().toLowerCase(); renderSidebar(); });
    elQ.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = elSb.querySelector('[data-pane]:not(.set-account)');
        if (first) goto(first.dataset.pane);
      } else if (e.key === 'Escape') { elQ.value = ''; query = ''; renderSidebar(); elQ.blur(); }
    });

    render();
  }
});

// ============================================================
// Calendar
// ============================================================
VOS.apps.push({
  id: 'calendar', name: 'Calendar', icon: '📅', category: 'Utilities', defaultWidth: 780, defaultHeight: 560, desktopShortcut: false, singleInstance: true,
  open(ctx) {
    const $ = (s) => ctx.contentEl.querySelector(s);
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    const COLORS = ['#0a84ff', '#30d158', '#ff9f0a', '#ff375f', '#bf5af2'];

    const store = () => (VOS.state.events = Array.isArray(VOS.state.events) ? VOS.state.events : []);
    const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const parseKey = (k) => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
    const eventsOn = (k) => store().filter(ev => ev.date === k);
    const hexA = (hex, a) => {
      const h = hex.replace('#', '');
      const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    };

    let current = new Date();
    let selected = key(new Date());
    let miniMonth = new Date(current.getFullYear(), current.getMonth(), 1);
    let query = '';

    ctx.contentEl.innerHTML = `
      <div class="app cal">
        <div class="tb cal-tb">
          <button class="tb-btn" data-act="prev" title="Previous month" aria-label="Previous month">${svg('back')}</button>
          <button class="tb-btn" data-act="next" title="Next month" aria-label="Next month">${svg('fwd')}</button>
          <div class="cal-title" id="${uid('-title')}"></div>
          <button class="btn quiet" data-act="today">Today</button>
          <div class="tb-spacer"></div>
          <label class="search-field tb-hide-sm">
            ${svg('search')}
            <input type="search" id="${uid('-q')}" placeholder="Search events" spellcheck="false" autocomplete="off" aria-label="Search events">
          </label>
          <button class="tb-btn pri wide" data-act="new" title="New Event">${svg('plus')}<span>Event</span></button>
        </div>
        <div class="cal-body">
          <aside class="side cal-side">
            <div class="mini" id="${uid('-mini')}"></div>
            <div class="side-h" id="${uid('-list-h')}">Up Next</div>
            <div class="ev-list" id="${uid('-list')}"></div>
          </aside>
          <div class="cal-main">
            <div class="cal-weekdays">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div>${d}</div>`).join('')}</div>
            <div class="cal-grid" id="${uid('-grid')}"></div>
          </div>
        </div>
        <div class="status-bar split">
          <span class="grow" id="${uid('-count')}"></span>
          <span id="${uid('-sel')}"></span>
        </div>
      </div>`;

    const elTitle = $('#' + uid('-title'));
    const elGrid = $('#' + uid('-grid'));
    const elMini = $('#' + uid('-mini'));
    const elList = $('#' + uid('-list'));
    const elListH = $('#' + uid('-list-h'));
    const elCount = $('#' + uid('-count'));
    const elSel = $('#' + uid('-sel'));
    const elQ = $('#' + uid('-q'));

    function matches(ev) { return !query || ev.title.toLowerCase().includes(query); }

    function renderTitle() {
      elTitle.innerHTML = `<span class="m">${current.toLocaleDateString([], { month: 'long' })}</span><span class="y">${current.getFullYear()}</span>`;
      try { ctx.setTitle('Calendar — ' + current.toLocaleDateString([], { month: 'long', year: 'numeric' })); } catch (e) { }
    }
    function renderMini() {
      const y = miniMonth.getFullYear(), m = miniMonth.getMonth();
      const first = new Date(y, m, 1).getDay();
      const days = new Date(y, m + 1, 0).getDate();
      const prevDays = new Date(y, m, 0).getDate();
      const todayK = key(new Date());
      let cells = '';
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(d => { cells += `<div class="wd">${d}</div>`; });
      for (let i = first - 1; i >= 0; i--) cells += `<div class="md out" data-day="${prevDays - i}">${prevDays - i}</div>`;
      for (let d = 1; d <= days; d++) {
        const k = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const cls = ['md', k === todayK ? 'today' : '', k === selected ? 'cur' : ''].filter(Boolean).join(' ');
        cells += `<div class="${cls}" data-day="${d}" data-key="${k}">${d}</div>`;
      }
      const used = first + days;
      for (let d = 1; used + d - 1 < 42; d++) cells += `<div class="md out" data-day="${d}">${d}</div>`;
      elMini.innerHTML = `
        <div class="mini-head">
          <span>${miniMonth.toLocaleDateString([], { month: 'short' })} ${y}</span>
          <span class="mini-nav">
            <button data-mini="-1" title="Previous month" aria-label="Previous month">‹</button>
            <button data-mini="1" title="Next month" aria-label="Next month">›</button>
          </span>
        </div>
        <div class="mini-grid">${cells}</div>`;
      elMini.querySelectorAll('[data-mini]').forEach(b => b.addEventListener('click', () => {
        miniMonth = new Date(miniMonth.getFullYear(), miniMonth.getMonth() + (+b.dataset.mini), 1);
        renderMini();
      }));
      elMini.querySelectorAll('[data-key]').forEach(c => c.addEventListener('click', () => {
        selected = c.dataset.key;
        const d = parseKey(selected);
        current = new Date(d.getFullYear(), d.getMonth(), 1);
        miniMonth = new Date(d.getFullYear(), d.getMonth(), 1);
        render();
      }));
    }
    function renderGrid() {
      const y = current.getFullYear(), m = current.getMonth();
      const first = new Date(y, m, 1).getDay();
      const days = new Date(y, m + 1, 0).getDate();
      const prevDays = new Date(y, m, 0).getDate();
      const todayK = key(new Date());
      const frag = document.createDocumentFragment();
      for (let i = first - 1; i >= 0; i--) {
        const d = prevDays - i;
        frag.appendChild(cell(new Date(m === 0 ? y - 1 : y, m === 0 ? 11 : m - 1, d), d, true, todayK));
      }
      for (let d = 1; d <= days; d++) frag.appendChild(cell(new Date(y, m, d), d, false, todayK));
      let tail = 1;
      while (frag.childNodes.length < 42) {
        frag.appendChild(cell(new Date(m === 11 ? y + 1 : y, m === 11 ? 0 : m + 1, tail), tail, true, todayK));
        tail++;
      }
      elGrid.innerHTML = '';
      elGrid.appendChild(frag);
    }
    function cell(dateObj, dayNum, other, todayK) {
      const k = key(dateObj);
      const cell = document.createElement('div');
      cell.className = 'cal-cell' + (other ? ' other' : '') + (k === todayK ? ' today' : '') + ([0, 6].includes(dateObj.getDay()) ? ' weekend' : '');
      cell.dataset.key = k;
      const evs = eventsOn(k).filter(matches);
      cell.innerHTML = `<span class="cd">${dayNum}</span>` +
        (evs.length ? `<div class="evs">${evs.slice(0, 3).map(ev =>
          `<span class="ev" data-ev="${ev.id}" style="background:${hexA(ev.color, .20)};color:${ev.color};box-shadow: inset 0 0 0 1px ${hexA(ev.color, .35)}">${VOS.escapeHtml(ev.title)}</span>`).join('') +
          (evs.length > 3 ? `<span class="ev" style="background:var(--a-elev);color:var(--a-fg-2)">+${evs.length - 3} more</span>` : '')}</div>` : '');
      cell.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-ev]');
        selected = k;
        if (chip) {
          const ev = store().find(x => x.id === chip.dataset.ev);
          if (ev) {
            VOS.showContextMenu(e, [
              { label: 'Edit Event', iconHtml: svg('rename'), action: () => editEvent(ev) },
              { label: 'Move to Today', iconHtml: svg('check'), action: () => { ev.date = key(new Date()); VOS.saveState(); render(); } },
              { separator: true },
              { label: 'Delete Event', iconHtml: svg('trash'), danger: true, action: () => deleteEvent(ev) }
            ]);
          }
        }
        render();
      });
      cell.addEventListener('dblclick', (e) => {
        if (e.target.closest('[data-ev]')) return;
        newEvent(k);
      });
      return cell;
    }
    function renderList() {
      const selDate = parseKey(selected);
      const today = new Date();
      const showAll = selected < key(today);
      elListH.textContent = showAll ? 'Up Next' : selDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
      let evs = store().filter(matches);
      if (showAll) {
        const todayK = key(today);
        evs = evs.filter(ev => ev.date >= todayK).sort((a, b) => a.date.localeCompare(b.date));
      } else {
        evs = evs.filter(ev => ev.date === selected);
      }
      evs = evs.slice(0, 14);
      elList.innerHTML = evs.length ? evs.map(ev => {
        const d = parseKey(ev.date);
        return `<button type="button" class="ev-item" data-ev="${ev.id}">
          <span class="ev-dot" style="background:${ev.color}"></span>
          <span class="ev-main"><span class="ev-t">${VOS.escapeHtml(ev.title)}</span>
          <span class="ev-w">${d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span></span>
        </button>`;
      }).join('') : `<div class="empty" style="padding:14px 6px"><div class="empty-t">No Events</div><div class="empty-d">Double-click a day or use + Event to add one.</div></div>`;
      elList.querySelectorAll('[data-ev]').forEach(b => b.addEventListener('click', () => {
        const ev = store().find(x => x.id === b.dataset.ev);
        if (!ev) return;
        selected = ev.date;
        const d = parseKey(ev.date);
        current = new Date(d.getFullYear(), d.getMonth(), 1);
        miniMonth = new Date(d.getFullYear(), d.getMonth(), 1);
        render();
      }));
    }
    function renderStatus() {
      const y = current.getFullYear(), m = current.getMonth();
      const inMonth = store().filter(ev => { const d = parseKey(ev.date); return d.getFullYear() === y && d.getMonth() === m; });
      const d = parseKey(selected);
      elCount.textContent = `${inMonth.length} ${inMonth.length === 1 ? 'event' : 'events'} in ${current.toLocaleDateString([], { month: 'long' })}`;
      elSel.textContent = 'Selected: ' + d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
    function render() { renderTitle(); renderMini(); renderGrid(); renderList(); renderStatus(); }

    function newEvent(k) {
      VOS.ask('New Event', '').then(title => {
        if (!title) return;
        store().push({ id: 'ev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5), date: k || selected, title: title.trim(), color: COLORS[store().length % COLORS.length] });
        VOS.saveState();
        render();
        VOS.notify({ title: 'Event added', body: title.trim(), type: 'success' });
      });
    }
    function editEvent(ev) {
      VOS.ask('Edit Event', ev.title).then(title => {
        if (!title || title === ev.title) return;
        ev.title = title.trim();
        VOS.saveState(); render();
      });
    }
    function deleteEvent(ev) {
      VOS.confirm(`Delete "${ev.title}"?`).then(yes => {
        if (!yes) return;
        VOS.state.events = store().filter(x => x.id !== ev.id);
        VOS.saveState(); render();
      });
    }

    $('[data-act="prev"]').addEventListener('click', () => { current = new Date(current.getFullYear(), current.getMonth() - 1, 1); miniMonth = new Date(current); render(); });
    $('[data-act="next"]').addEventListener('click', () => { current = new Date(current.getFullYear(), current.getMonth() + 1, 1); miniMonth = new Date(current); render(); });
    $('[data-act="today"]').addEventListener('click', () => {
      const now = new Date();
      current = new Date(now.getFullYear(), now.getMonth(), 1);
      miniMonth = new Date(current);
      selected = key(now);
      render();
    });
    $('[data-act="new"]').addEventListener('click', () => newEvent(selected));
    elQ.addEventListener('input', () => { query = elQ.value.trim().toLowerCase(); render(); });
    elQ.addEventListener('keydown', (e) => { if (e.key === 'Escape') { elQ.value = ''; query = ''; render(); elQ.blur(); } });

    render();
  }
});

// ============================================================
// Paint
// ============================================================
VOS.apps.push({
  id: 'paint', name: 'Paint', icon: '🎨', category: 'Creative', defaultWidth: 780, defaultHeight: 560, desktopShortcut: true, singleInstance: false,
  open(ctx) {
    const $ = (s) => ctx.contentEl.querySelector(s);
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    const SWATCHES = ['#000000', '#8e8e93', '#ffffff', '#ff3b30', '#ff9500', '#34c759', '#0a84ff', '#af52de'];
    let color = '#0a84ff';
    let tool = 'brush';

    ctx.contentEl.innerHTML = `
      <div class="app paint-app">
        <div class="tb">
          <div class="seg" role="group" aria-label="Tool">
            <button type="button" class="seg-btn active" data-tool="brush" title="Brush">${svg('edit')}<span>Brush</span></button>
            <button type="button" class="seg-btn" data-tool="eraser" title="Eraser">${svg('trash')}<span>Eraser</span></button>
          </div>
          <div class="tb-sep"></div>
          <div class="paint-tool" id="${uid('-swatches')}">
            ${SWATCHES.map(c => `<button type="button" class="paint-swatch${c === color ? ' active' : ''}" data-color="${c}" style="background:${c}" title="${c}" aria-label="Color ${c}"></button>`).join('')}
            <input type="color" id="${uid('-color')}" value="${color}" title="Custom color" aria-label="Custom color">
          </div>
          <div class="tb-sep"></div>
          <div class="paint-size">
            <input type="range" id="${uid('-size')}" min="1" max="40" value="4" aria-label="Brush size">
            <span class="lbl" id="${uid('-sizelbl')}">4px</span>
          </div>
          <div class="tb-spacer"></div>
          <button class="tb-btn" data-act="undo" title="Undo (⌘Z)" aria-label="Undo">${svg('back')}</button>
          <button class="tb-btn" data-act="clear" title="Clear canvas" aria-label="Clear">${svg('trash')}</button>
          <button class="tb-btn pri wide" data-act="save" title="Save as PNG">${svg('save')}<span>Export</span></button>
        </div>
        <div class="paint-surface" id="${uid('-surface')}">
          <canvas id="${uid('-canvas')}" class="paint-canvas" width="640" height="420"></canvas>
        </div>
        <div class="status-bar split">
          <span class="grow">640 × 420 px</span>
          <span id="${uid('-tool')}">Brush · 4px</span>
        </div>
      </div>`;

    const canvas = $('#' + uid('-canvas'));
    const cctx = canvas.getContext('2d');
    const sizeInput = $('#' + uid('-size'));
    const sizeLbl = $('#' + uid('-sizelbl'));
    const toolLbl = $('#' + uid('-tool'));
    const colorInput = $('#' + uid('-color'));
    const undoBtn = $('[data-act="undo"]');
    const history = [];
    const HISTORY_LIMIT = 25;

    function fillWhite() {
      cctx.fillStyle = '#ffffff';
      cctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    fillWhite();

    function snapshot() {
      history.push(cctx.getImageData(0, 0, canvas.width, canvas.height));
      if (history.length > HISTORY_LIMIT) history.shift();
      undoBtn.disabled = history.length === 0;
    }
    function undo() {
      const prev = history.pop();
      if (!prev) return;
      cctx.putImageData(prev, 0, 0);
      undoBtn.disabled = history.length === 0;
    }
    undoBtn.disabled = true;

    function updateTool() {
      const size = +sizeInput.value;
      sizeLbl.textContent = size + 'px';
      toolLbl.textContent = (tool === 'brush' ? 'Brush' : 'Eraser') + ' · ' + size + 'px';
      const pct = ((size - +sizeInput.min) / (+sizeInput.max - +sizeInput.min)) * 100;
      sizeInput.style.setProperty('--range', pct + '%');
    }
    updateTool();

    let drawing = false;
    let last = null;
    function pos(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    }
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      snapshot();
      drawing = true;
      last = pos(e);
      // single dot on click
      cctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      cctx.fillStyle = cctx.strokeStyle;
      cctx.lineWidth = +sizeInput.value;
      cctx.lineCap = 'round';
      cctx.lineJoin = 'round';
      cctx.beginPath();
      cctx.arc(last.x, last.y, (+sizeInput.value) / 2, 0, Math.PI * 2);
      cctx.fill();
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      cctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      cctx.lineWidth = +sizeInput.value;
      cctx.lineCap = 'round';
      cctx.lineJoin = 'round';
      cctx.beginPath();
      cctx.moveTo(last.x, last.y);
      cctx.lineTo(p.x, p.y);
      cctx.stroke();
      last = p;
    });
    const stop = () => { drawing = false; last = null; };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointerleave', stop);

    ctx.contentEl.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => {
      color = b.dataset.color;
      tool = 'brush';
      ctx.contentEl.querySelectorAll('[data-color]').forEach(x => x.classList.toggle('active', x === b));
      ctx.contentEl.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('active', x.dataset.tool === 'brush'));
      colorInput.value = color === '#ffffff' ? '#ffffff' : color;
      updateTool();
    }));
    colorInput.addEventListener('input', () => {
      color = colorInput.value;
      tool = 'brush';
      ctx.contentEl.querySelectorAll('[data-color]').forEach(x => x.classList.remove('active'));
      ctx.contentEl.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('active', x.dataset.tool === 'brush'));
      updateTool();
    });
    ctx.contentEl.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => {
      tool = b.dataset.tool;
      ctx.contentEl.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('active', x === b));
      updateTool();
    }));
    sizeInput.addEventListener('input', updateTool);

    $('[data-act="undo"]').addEventListener('click', undo);
    $('[data-act="clear"]').addEventListener('click', () => {
      snapshot();
      fillWhite();
    });
    $('[data-act="save"]').addEventListener('click', () => {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'drawing.png'; a.click();
        URL.revokeObjectURL(url);
        VOS.notify({ title: 'Exported', body: 'drawing.png downloaded', type: 'success' });
      });
    });
    ctx.contentEl.tabIndex = 0;
    ctx.contentEl.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    });
  }
});

// ============================================================
// Tic-Tac-Toe
// ============================================================
VOS.apps.push({
  id: 'tictactoe', name: 'Tic-Tac-Toe', icon: '❌', category: 'Games', defaultWidth: 380, defaultHeight: 470, desktopShortcut: false, singleInstance: false,
  open(ctx) {
    const uid = (s) => ctx.windowId + s;
    let board = Array(9).fill('');
    let current = 'X';
    let winner = null;
    let wins = [0, 0];
    ctx.contentEl.innerHTML = `
      <div class="app game">
        <div class="game-bar">
          <div class="game-status" id="${uid('-status')}"><span class="turn"></span><span class="txt">Player X's turn</span></div>
        </div>
        <div class="ttt-board" id="${uid('-board')}" role="grid" aria-label="Tic-Tac-Toe board">
          ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="ttt-cell" data-i="${i}" role="gridcell" aria-label="Cell ${i + 1}"></button>`).join('')}
        </div>
        <div class="game-bar">
          <button class="btn pri" data-act="reset">New Game</button>
          <span class="game-hint" id="${uid('-score')}">X 0 · O 0</span>
        </div>
      </div>`;
    const status = ctx.contentEl.querySelector('#' + uid('-status'));
    const statusTxt = status.querySelector('.txt');
    const boardEl = ctx.contentEl.querySelector('#' + uid('-board'));
    const scoreEl = ctx.contentEl.querySelector('#' + uid('-score'));
    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

    function check() {
      for (const line of LINES) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) return { w: board[a], line };
      }
      if (board.every(x => x)) return { w: 'tie', line: null };
      return null;
    }
    function render(winline) {
      boardEl.querySelectorAll('.ttt-cell').forEach((cell, i) => {
        const v = board[i];
        cell.textContent = v;
        cell.classList.toggle('x', v === 'X');
        cell.classList.toggle('o', v === 'O');
        cell.classList.toggle('winline', !!(winline && winline.includes(i)));
        cell.disabled = !!v || !!winner;
      });
      scoreEl.textContent = `X ${wins[0]} · O ${wins[1]}`;
    }
    function setStatus(text, isWin) {
      statusTxt.textContent = text;
      status.classList.toggle('win', !!isWin);
    }
    boardEl.addEventListener('click', (e) => {
      const cell = e.target.closest('.ttt-cell');
      if (!cell || winner) return;
      const i = +cell.dataset.i;
      if (board[i]) return;
      board[i] = current;
      const res = check();
      if (res) {
        winner = res.w;
        if (res.w === 'tie') { setStatus("It's a tie", false); VOS.notify({ title: 'Tic-Tac-Toe', body: 'Tie game', type: 'info' }); }
        else {
          wins[res.w === 'X' ? 0 : 1]++;
          setStatus(`Player ${res.w} wins!`, true);
          VOS.notify({ title: 'Tic-Tac-Toe', body: `Player ${res.w} wins!`, type: 'success' });
        }
        render(res.line);
      } else {
        current = current === 'X' ? 'O' : 'X';
        setStatus(`Player ${current}'s turn`, false);
        render();
      }
    });
    ctx.contentEl.querySelector('[data-act="reset"]').addEventListener('click', () => {
      board = Array(9).fill(''); current = 'X'; winner = null;
      setStatus("Player X's turn", false);
      render();
    });
    render();
  }
});

// ============================================================
// Snake
// ============================================================
VOS.apps.push({
  id: 'snake', name: 'Snake', icon: '🐍', category: 'Games', defaultWidth: 430, defaultHeight: 520, desktopShortcut: false, singleInstance: false,
  open(ctx) {
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    ctx.contentEl.innerHTML = `
      <div class="app game">
        <div class="game-bar">
          <div class="game-status" id="${uid('-status')}"><span class="turn"></span><span class="txt">Ready</span></div>
          <span class="game-hint">Best <b id="${uid('-best')}">0</b></span>
        </div>
        <div class="game-frame">
          <canvas tabindex="0" id="${uid('-canvas')}" width="360" height="360" class="paint-canvas" style="background:#0c0d12" aria-label="Snake game board"></canvas>
        </div>
        <div class="game-bar">
          <button class="btn pri" data-act="start">${svg('play')}<span id="${uid('-btntxt')}">Start</span></button>
          <span class="game-hint">Arrow keys or WASD to steer</span>
        </div>
      </div>`;
    const canvas = ctx.contentEl.querySelector('#' + uid('-canvas'));
    const scoreEl = ctx.contentEl.querySelector('#' + uid('-status')).querySelector('.txt');
    const statusWrap = ctx.contentEl.querySelector('#' + uid('-status'));
    const bestEl = ctx.contentEl.querySelector('#' + uid('-best'));
    const btnTxt = ctx.contentEl.querySelector('#' + uid('-btntxt'));
    const cctx = canvas.getContext('2d');
    const grid = 18;
    const cells = canvas.width / grid;
    const STORAGE_KEY = 'vos-snake-best';
    let snake = [{ x: 10, y: 10 }];
    let dir = { x: 1, y: 0 };
    let queued = null;
    let food = { x: 15, y: 15 };
    let loop = null;
    let sc = 0;
    let running = false;
    let best = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10) || 0;
    bestEl.textContent = best;

    function setStatus(text, win) {
      scoreEl.textContent = text;
      statusWrap.classList.toggle('win', !!win);
    }
    function setBtn(text) { btnTxt.textContent = text; }
    function draw() {
      cctx.fillStyle = '#0c0d12';
      cctx.fillRect(0, 0, canvas.width, canvas.height);
      // subtle grid
      cctx.strokeStyle = 'rgba(255,255,255,.04)';
      cctx.lineWidth = 1;
      for (let i = 1; i < grid; i++) {
        cctx.beginPath();
        cctx.moveTo(i * grid + .5, 0);
        cctx.lineTo(i * grid + .5, canvas.height);
        cctx.moveTo(0, i * grid + .5);
        cctx.lineTo(canvas.width, i * grid + .5);
        cctx.stroke();
      }
      snake.forEach((s, i) => {
        cctx.fillStyle = i === 0 ? '#64d2ff' : '#30d158';
        cctx.fillRect(s.x * grid + 1, s.y * grid + 1, grid - 2, grid - 2);
      });
      cctx.fillStyle = '#ff375f';
      cctx.fillRect(food.x * grid + 1, food.y * grid + 1, grid - 2, grid - 2);
    }
    function placeFood() {
      let p;
      do {
        p = { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) };
      } while (snake.some(s => s.x === p.x && s.y === p.y));
      food = p;
    }
    function gameOver() {
      clearInterval(loop); loop = null;
      running = false;
      if (sc > best) { best = sc; localStorage.setItem(STORAGE_KEY, String(best)); bestEl.textContent = best; }
      setStatus('Game Over — Score ' + sc, false);
      setBtn('Play Again');
      VOS.notify({ title: 'Game Over', body: 'Score: ' + sc, type: 'warning' });
      draw();
    }
    function tick() {
      if (queued) { dir = queued; queued = null; }
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= cells || head.y < 0 || head.y >= cells || snake.some(s => s.x === head.x && s.y === head.y)) {
        gameOver();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        sc++;
        setStatus('Score ' + sc, false);
        placeFood();
      } else {
        snake.pop();
      }
      draw();
    }
    function start() {
      if (loop) clearInterval(loop);
      snake = [{ x: 10, y: 10 }]; dir = { x: 1, y: 0 }; queued = null; sc = 0;
      placeFood();
      running = true;
      setStatus('Score 0', false);
      setBtn('Restart');
      loop = setInterval(tick, 130);
      draw();
      canvas.focus();
    }
    function togglePause() {
      if (!running) { start(); return; }
      if (loop) { clearInterval(loop); loop = null; setBtn('Resume'); setStatus('Paused', false); }
      else { loop = setInterval(tick, 130); setBtn('Pause'); setStatus('Score ' + sc, false); }
    }

    ctx.contentEl.querySelector('[data-act="start"]').addEventListener('click', start);
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'enter') { e.preventDefault(); togglePause(); return; }
      let next = null;
      if ((k === 'arrowup' || k === 'w') && dir.y !== 1) next = { x: 0, y: -1 };
      else if ((k === 'arrowdown' || k === 's') && dir.y !== -1) next = { x: 0, y: 1 };
      else if ((k === 'arrowleft' || k === 'a') && dir.x !== 1) next = { x: -1, y: 0 };
      else if ((k === 'arrowright' || k === 'd') && dir.x !== -1) next = { x: 1, y: 0 };
      if (next) { e.preventDefault(); queued = next; if (!running) start(); }
    };
    ctx.contentEl.tabIndex = 0;
    ctx.contentEl.addEventListener('keydown', keyHandler);
    canvas.addEventListener('click', () => canvas.focus());
    draw();
    setStatus('Ready', false);

    // register the loop for cleanup on window close (see app.onClose below)
    VOS._snakeLoops = VOS._snakeLoops || {};
    VOS._snakeLoops[ctx.windowId] = () => { if (loop) { clearInterval(loop); loop = null; } };
  },
  onClose(id) {
    if (VOS._snakeLoops && VOS._snakeLoops[id]) {
      try { VOS._snakeLoops[id](); } catch (e) { }
      delete VOS._snakeLoops[id];
    }
  }
});

// ============================================================
// System Monitor
// ============================================================
VOS.apps.push({
  id: 'systemmonitor', name: 'System Monitor', icon: '📊', category: 'System', defaultWidth: 600, defaultHeight: 520, desktopShortcut: false, singleInstance: true,
  open(ctx) {
    const $ = (s) => ctx.contentEl.querySelector(s);
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    ctx.contentEl.innerHTML = `
      <div class="app">
        <div class="tb">
          <span class="tb-title">System Monitor</span>
          <div class="tb-spacer"></div>
          <button class="tb-btn" data-act="refresh" title="Refresh now" aria-label="Refresh">${svg('refresh')}</button>
          <span class="tb-chip tb-hide-sm"><span class="dot"></span><span>Live · 2s</span></span>
        </div>
        <div class="body-split">
          <aside class="side" style="width:170px">
            <div class="side-h">View</div>
            <button class="side-item active" data-view="all"><span class="side-ico">${svg('grid')}</span><span>All Processes</span><span class="side-badge" id="${uid('-n-all')}">0</span></button>
            <button class="side-item" data-view="windows"><span class="side-ico">${svg('file')}</span><span>Windows</span><span class="side-badge" id="${uid('-n-win')}">0</span></button>
            <div class="side-h" style="pointer-events:none">System</div>
            <div class="side-item" style="cursor:default"><span class="side-ico">${svg('info')}</span><span>Uptime</span><span class="side-badge" id="${uid('-uptime')}">—</span></div>
          </aside>
          <div class="main">
            <div class="mon-page">
              <div class="mon-stats" id="${uid('-stats')}"></div>
              <div class="mon-h">Processes</div>
              <div class="mon-table" id="${uid('-procs')}"></div>
            </div>
            <div class="status-bar split">
              <span class="grow" id="${uid('-summary')}"></span>
              <span>Local session</span>
            </div>
          </div>
        </div>
      </div>`;
    const statsEl = $('#' + uid('-stats'));
    const procsEl = $('#' + uid('-procs'));
    const summaryEl = $('#' + uid('-summary'));
    const uptimeEl = $('#' + uid('-uptime'));
    const nAll = $('#' + uid('-n-all'));
    const nWin = $('#' + uid('-n-win'));
    let view = 'all';
    const bootTime = Date.now();

    function fmtUptime(ms) {
      const s = Math.floor(ms / 1000);
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      return (h ? h + 'h ' : '') + m + 'm ' + sec + 's';
    }
    function refresh() {
      const heap = (performance && performance.memory) ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null;
      const total = (performance && performance.memory) ? Math.round(performance.memory.totalJSHeapSize / 1048576) : null;
      const files = Object.keys(VOS.state.fs || {}).length;
      const wins = [...VOS.windows.values()];
      const appsOpen = new Set(wins.map(w => w.appId)).size;
      const trashed = (VOS.state.trash || []).length;
      const battery = VOS.state.battery != null ? VOS.state.battery : 87;

      statsEl.innerHTML = `
        <div class="mon-stat"><div class="lb">Windows</div><div class="vl">${wins.length}</div></div>
        <div class="mon-stat"><div class="lb">Apps Running</div><div class="vl">${appsOpen}</div></div>
        <div class="mon-stat"><div class="lb">Files</div><div class="vl">${files}</div></div>
        <div class="mon-stat"><div class="lb">JS Heap</div><div class="vl">${heap == null ? '—' : heap + '<small> MB</small>'}</div></div>
        <div class="mon-stat"><div class="lb">Battery</div><div class="vl">${battery}<small>%</small></div></div>
        <div class="mon-stat"><div class="lb">Trash</div><div class="vl">${trashed}</div></div>`;

      nAll.textContent = wins.length;
      nWin.textContent = wins.length;
      uptimeEl.textContent = fmtUptime(Date.now() - bootTime);
      summaryEl.textContent = `${wins.length} processes · ${appsOpen} apps · heap ${heap == null ? 'n/a' : heap + ' MB'}` + (total != null ? ' / ' + total + ' MB total' : '');

      if (!wins.length) {
        procsEl.innerHTML = `<div class="empty" style="padding:26px"><div class="empty-t">No processes</div><div class="empty-d">Open an app to see it listed here.</div></div>`;
        return;
      }
      procsEl.innerHTML = `<div class="mon-row head"><div>Process</div><div>PID</div><div>State</div><div>Z-Index</div></div>` +
        wins.map(w => {
          const app = VOS.appById(w.appId);
          const focused = w.el.classList.contains('active');
          const st = w.minimized ? 'Minimized' : focused ? 'Active' : 'Running';
          return `<div class="mon-row">
            <div class="c-name" style="display:flex;align-items:center;gap:8px;min-width:0">
              <span style="width:18px;height:18px;flex:0 0 auto">${app ? VOS.buildAppIcon(app.id) : ''}</span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${VOS.escapeHtml(w.title || (app ? app.name : w.id))}</span>
            </div>
            <div class="num">${w.id.replace('win-', '')}</div>
            <div><span class="st${w.minimized ? ' dim' : ''}"><span class="dot"></span>${st}</span></div>
            <div class="num">${w.el.style.zIndex || '—'}</div>
          </div>`;
        }).join('');
    }
    refresh();
    const timer = setInterval(refresh, 2000);
    $('[data-act="refresh"]').addEventListener('click', refresh);
    ctx.contentEl.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
      view = b.dataset.view;
      ctx.contentEl.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('active', x === b));
      refresh();
    }));
    VOS._monTimers = VOS._monTimers || {};
    VOS._monTimers[ctx.windowId] = timer;
  },
  onClose(id) {
    if (VOS._monTimers && VOS._monTimers[id]) {
      clearInterval(VOS._monTimers[id]);
      delete VOS._monTimers[id];
    }
  }
});

// ============================================================
// Clock (standalone)
// ============================================================
VOS.apps.push({
  id: 'clock', name: 'Clock', icon: '🕒', category: 'Utilities', defaultWidth: 300, defaultHeight: 380, desktopShortcut: false, singleInstance: true,
  open(ctx) {
    const uid = (s) => ctx.windowId + s;
    const ticks = Array.from({ length: 12 }, (_, i) =>
      `<span class="tick${i % 3 === 0 ? ' big' : ''}" style="transform:rotate(${i * 30}deg)"></span>`).join('');
    ctx.contentEl.innerHTML = `
      <div class="app clk">
        <div class="clk-face" aria-hidden="true">
          ${ticks}
          <span class="clk-hand h" id="${uid('-h')}"></span>
          <span class="clk-hand m" id="${uid('-m')}"></span>
          <span class="clk-hand s" id="${uid('-s')}"></span>
          <span class="clk-cap"></span>
        </div>
        <div class="clk-digital">
          <div class="clk-time" id="${uid('-time')}">--:--:--<small></small></div>
          <div class="clk-date" id="${uid('-date')}"></div>
        </div>
        <div class="clk-uptime" id="${uid('-up')}"></div>
      </div>`;
    const hEl = ctx.contentEl.querySelector('#' + uid('-h'));
    const mEl = ctx.contentEl.querySelector('#' + uid('-m'));
    const sEl = ctx.contentEl.querySelector('#' + uid('-s'));
    const timeEl = ctx.contentEl.querySelector('#' + uid('-time'));
    const dateEl = ctx.contentEl.querySelector('#' + uid('-date'));
    const upEl = ctx.contentEl.querySelector('#' + uid('-up'));
    const bootTime = Date.now();
    let lastSecond = -1;

    function upd() {
      const n = new Date();
      const sec = n.getSeconds();
      const min = n.getMinutes();
      const hr = n.getHours() % 12;
      hEl.style.transform = `rotate(${hr * 30 + min * 0.5}deg)`;
      mEl.style.transform = `rotate(${min * 6 + sec * 0.1}deg)`;
      sEl.style.transform = `rotate(${sec * 6}deg)`;
      if (sec !== lastSecond) {
        lastSecond = sec;
        const h24 = n.getHours();
        const use24 = !VOS.state.settings || VOS.state.settings.hour12 === false;
        const h12 = h24 % 12 || 12;
        const ampm = h24 >= 12 ? 'PM' : 'AM';
        const hh = use24 ? String(h24).padStart(2, '0') : h12;
        timeEl.innerHTML = `${hh}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}<small>${use24 ? '' : ampm}</small>`;
        dateEl.textContent = n.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
        const upMs = Date.now() - bootTime;
        const s = Math.floor(upMs / 1000);
        upEl.textContent = 'Session ' + (Math.floor(s / 3600) ? Math.floor(s / 3600) + 'h ' : '') + Math.floor((s % 3600) / 60) + 'm ' + (s % 60) + 's';
      }
    }
    upd();
    const timer = setInterval(upd, 1000);
    VOS._clockTimers = VOS._clockTimers || {};
    VOS._clockTimers[ctx.windowId] = timer;
  },
  onClose(id) {
    if (VOS._clockTimers && VOS._clockTimers[id]) {
      clearInterval(VOS._clockTimers[id]);
      delete VOS._clockTimers[id];
    }
  }
});

// ============================================================
// Help
// ============================================================
VOS.apps.push({
  id: 'help', name: 'Help & Tips', icon: '❓', category: 'System', defaultWidth: 680, defaultHeight: 540, desktopShortcut: false, singleInstance: true,
  open(ctx) {
    const $ = (s) => ctx.contentEl.querySelector(s);
    const uid = (s) => ctx.windowId + s;
    const svg = VOS.menuIcon;
    const G = {
      rocket: '<path d="M9 15c-2 1-3 4-3 4s3-1 4-3M9.5 13.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/><path d="M11 5c3-2 7-1 7-1s1 4-1 7l-4.5 4.5-3-3L11 5z"/>',
      windows: '<rect x="2.5" y="4" width="8" height="7" rx="1.4"/><rect x="13.5" y="4" width="8" height="7" rx="1.4"/><rect x="2.5" y="13" width="8" height="7" rx="1.4"/><rect x="13.5" y="13" width="8" height="7" rx="1.4"/>',
      files: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h3.8l1.5 1.8h6.7A1.5 1.5 0 0 1 18 8.3v8.2a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 3 16.5z"/>',
      term: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M6.5 9.5l3 2.5-3 2.5M12 15h5"/>',
      keys: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8"/>',
      paint: '<path d="M12 3a9 9 0 1 0 0 18h1.5a1.8 1.8 0 0 0 0-3.6H12a1.6 1.6 0 0 1 0-3.2h2.7A6.3 6.3 0 0 0 21 7.9C20.4 5 16.5 3 12 3z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16.5" cy="10.5" r="1.2"/>'
    };
    const sq = (glyph, bg) => `<span class="side-ico sq" style="background:${bg}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph}</svg></span>`;

    const SECTIONS = [
      {
        id: 'start', title: 'Getting Started', glyph: G.rocket, bg: 'linear-gradient(135deg,#30d158,#0a84ff)', lead: 'Welcome to VOS — a macOS Tahoe-style desktop that runs entirely in your browser. Your files and settings are saved locally.',
        body: `
          <div class="help-card"><div class="cap">Launch apps</div><p>Double-click any desktop icon, or press the Launchpad button in the Dock to see every installed app. You can also open the Files → Applications sidebar to launch apps from there.</p></div>
          <div class="help-card"><div class="cap">Find things fast</div><p>Press <kbd>Ctrl</kbd> + <kbd>Space</kbd> to open Spotlight. It searches apps and files by name.</p></div>
          <div class="help-card"><div class="cap">Your data</div><p>Everything is stored in this browser via <code>localStorage</code>. Nothing is uploaded anywhere. Use Settings → About → Reset VOS to start fresh.</p></div>` },
      {
        id: 'windows', title: 'Window Management', glyph: G.windows, bg: 'linear-gradient(135deg,#5e5ce6,#af52de)', lead: 'Every app opens in a resizable window with macOS-style traffic-light controls.',
        body: `
          <ul>
            <li>Drag the title bar to move a window.</li>
            <li>Grab any edge or corner to resize.</li>
            <li>Traffic lights: close (red), minimize (yellow), zoom/maximize (green).</li>
            <li>Click anywhere on a window to bring it to the front.</li>
            <li><kbd>Alt</kbd> + <kbd>Tab</kbd> cycles through open windows.</li>
          </ul>` },
      {
        id: 'files', title: 'Files & Finder', glyph: G.files, bg: 'linear-gradient(135deg,#5ac8fa,#0a84ff)', lead: 'The Files app is a full Finder with a sidebar, breadcrumb path bar, icon and list views, search, and sorting.',
        body: `
          <ul>
            <li>Sidebar Favorites jump to Recents, Applications, and your folders.</li>
            <li>Switch between icon and list view with the toolbar segmented control.</li>
            <li>Right-click items to Open, Rename, Duplicate, Get Info, or Move to Trash.</li>
            <li>Click empty space and drag is not required — use <kbd>Ctrl</kbd>/<kbd>Shift</kbd> click to multi-select, then press <kbd>Delete</kbd>.</li>
            <li>Restore deleted items from the Trash in the Dock.</li>
          </ul>` },
      {
        id: 'terminal', title: 'Terminal', glyph: G.term, bg: 'linear-gradient(135deg,#3a3a3c,#141416)', lead: 'A real shell backed by the virtual file system. Type commands and press Return.',
        body: `
          <div class="help-card"><div class="cap">Commands</div><p>help, ls, cd, pwd, cat, echo, mkdir, touch, rm, mv, clear, date, whoami, uname, apps, open, theme, notify, exit</p></div>
          <ul>
            <li><code>open &lt;app&gt;</code> launches any installed app by name.</li>
            <li><code>theme &lt;name&gt;</code> switches between dark, light, midnight, ocean, aurora, sunset.</li>
            <li><code>notify &lt;text&gt;</code> sends a desktop notification.</li>
          </ul>` },
      {
        id: 'shortcuts', title: 'Keyboard Shortcuts', glyph: G.keys, bg: 'linear-gradient(135deg,#ff9f0a,#ff375f)', lead: 'Speed up your workflow with these global and in-app shortcuts.',
        body: `
          <div class="help-card"><div class="cap">Global</div><ul>
            <li><kbd>Ctrl</kbd> + <kbd>Space</kbd> — Spotlight search</li>
            <li><kbd>Alt</kbd> + <kbd>Tab</kbd> — App switcher</li>
            <li><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>T</kbd> — Open Terminal</li>
            <li><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>L</kbd> — Lock screen</li>
            <li><kbd>Meta</kbd>/<kbd>Win</kbd> — Launchpad (Start menu)</li>
            <li><kbd>Esc</kbd> — Close menus, dialogs, and panels</li>
          </ul></div>
          <div class="help-card"><div class="cap">In apps</div><ul>
            <li>Notepad: <kbd>Ctrl</kbd> + <kbd>S</kbd> saves</li>
            <li>Paint: <kbd>Ctrl</kbd> + <kbd>Z</kbd> undoes</li>
            <li>Calculator: type digits and operators, <kbd>Enter</kbd> equals, <kbd>Backspace</kbd> deletes</li>
            <li>Files: <kbd>Ctrl</kbd> + <kbd>A</kbd> selects all, <kbd>[</kbd>/<kbd>]</kbd> navigate back/forward</li>
          </ul></div>` },
      {
        id: 'custom', title: 'Personalize', glyph: G.paint, bg: 'linear-gradient(135deg,#d6336c,#7c3aed)', lead: 'Make VOS feel like yours with themes, wallpapers, accents, and sounds.',
        body: `
          <ul>
            <li>Settings → Appearance: switch Light/Dark, pick an accent color, and choose a color theme.</li>
            <li>Settings → Wallpaper: pick from six desktop pictures shared with the lock screen.</li>
            <li>Settings → Displays & Sound: adjust brightness, volume, and 12/24-hour time.</li>
            <li>Settings → Notifications: turn banners on or off without losing Notification Center history.</li>
          </ul>` }
    ];
    let active = 'start';
    let query = '';

    ctx.contentEl.innerHTML = `
      <div class="app">
        <div class="tb">
          <span class="tb-title">Help & Tips</span>
          <div class="tb-spacer"></div>
          <label class="search-field" style="max-width:280px">
            ${svg('search')}
            <input type="search" id="${uid('-q')}" placeholder="Search help" spellcheck="false" autocomplete="off" aria-label="Search help">
          </label>
        </div>
        <div class="body-split">
          <aside class="side help-side" id="${uid('-sb')}" aria-label="Help topics"></aside>
          <div class="help-page"><div class="help-doc" id="${uid('-doc')}"></div></div>
        </div>
      </div>`;
    const elSb = $('#' + uid('-sb'));
    const elDoc = $('#' + uid('-doc'));
    const elQ = $('#' + uid('-q'));

    function matches(sec) {
      if (!query) return true;
      const hay = (sec.title + ' ' + sec.lead + ' ' + sec.body).toLowerCase();
      return hay.includes(query);
    }
    function renderSidebar() {
      const shown = SECTIONS.filter(matches);
      if (!shown.length) {
        elSb.innerHTML = `<div class="empty" style="padding:18px 8px"><div class="empty-t">No Results</div><div class="empty-d">No help topics match “${VOS.escapeHtml(query)}”.</div></div>`;
        return;
      }
      elSb.innerHTML = `<div class="side-h">Topics</div>` + shown.map(s =>
        `<button type="button" class="side-item${s.id === active ? ' active' : ''}" data-sec="${s.id}">${sq(s.glyph, s.bg)}<span>${s.title}</span></button>`).join('');
      elSb.querySelectorAll('[data-sec]').forEach(b => b.addEventListener('click', () => { active = b.dataset.sec; render(); }));
    }
    function renderDoc() {
      const sec = SECTIONS.find(s => s.id === active) || SECTIONS[0];
      elDoc.innerHTML = `
        <h1>${sec.title}</h1>
        <p class="lead">${sec.lead}</p>
        ${sec.body.replace(/<ul>/g, '<ul>').replace(/<h2/g, `<h2`)}
        <div class="help-card" style="margin-top:22px">
          <div class="cap">Need more?</div>
          <p>Explore the apps from the Dock or Launchpad. Everything is interactive — try creating a file in Files, drawing in Paint, or running <code>help</code> in Terminal.</p>
        </div>`;
    }
    function render() { renderSidebar(); renderDoc(); }

    elQ.addEventListener('input', () => {
      query = elQ.value.trim().toLowerCase();
      elQ.closest('.search-field').classList.toggle('has-value', !!elQ.value);
      const shown = SECTIONS.filter(matches);
      if (shown.length && !shown.some(s => s.id === active)) active = shown[0].id;
      render();
    });
    elQ.addEventListener('keydown', (e) => { if (e.key === 'Escape') { elQ.value = ''; query = ''; render(); elQ.blur(); } });
    render();
  }
});

console.log('VOS apps loaded:', VOS.apps.length);