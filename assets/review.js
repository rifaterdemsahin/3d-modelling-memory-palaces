(() => {
  const key = 'memory-palace-review-v1';
  const page = location.pathname.replace(/\/index\.html$/, '/');
  const stageParam = new URLSearchParams(location.search).get('stage');
  const source = location.href;
  let records = [];
  let savedLocally = true;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(stored)) records = stored;
  } catch {
    savedLocally = false;
  }

  const panel = document.createElement('details');
  panel.id = 'palace-review';
  panel.innerHTML = `
    <summary><span>🖍️ Highlight & Feedback</span><span id="review-count" class="badge">0</span></summary>
    <div class="review-body">
      <p style="font-size:12.5px;opacity:.9">Select page text to quote it, or log page, beat, storyboard, video, or 3D location feedback.</p>
      <p id="review-quote" hidden style="font-style:italic;background:#2d2219;padding:6px 8px;border-radius:6px;border-left:3px solid #ffce8a"></p>
      <button type="button" id="review-clear" hidden>Clear selection</button>
      <div class="review-grid">
        <label>Scope / Category
          <select id="review-category">
            <option value="page">Page-level</option>
            <option value="object">Object / Beat</option>
            <option value="storyboard">Storyboard frame</option>
            <option value="video">Video timestamp</option>
            <option value="3d-location">3D location</option>
          </select>
        </label>
        <label>Beat (1–7)
          <select id="review-stage">
            <option value="">All / General</option>
            <option value="1">1 · Compass (Foyer)</option>
            <option value="2">2 · Lantern (Fireplace)</option>
            <option value="3">3 · Telescope (Window)</option>
            <option value="4">4 · Hourglass (Dining)</option>
            <option value="5">5 · Teapot (Kitchen)</option>
            <option value="6">6 · Violin (Alcove)</option>
            <option value="7">7 · Key (Study)</option>
          </select>
        </label>
        <label>Priority
          <select id="review-priority">
            <option value="high">High (Recall impact)</option>
            <option value="medium" selected>Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
        <label>Video Timestamp (opt)
          <input id="review-timestamp" type="text" placeholder="e.g. 00:24" />
        </label>
      </div>
      <label for="review-note">What should change?
        <textarea id="review-note" placeholder="Describe the issue, hypothesis, or requested change."></textarea>
      </label>
      <label style="font-size:12px">Screenshot attachment (optional)
        <input id="review-screenshot" type="file" accept="image/*" style="margin-top:4px;font-size:12px" />
      </label>
      <div class="review-actions">
        <button type="button" id="review-save" class="primary">Save</button>
        <button type="button" id="review-prompt">Copy improvement prompt</button>
        <button type="button" id="review-copy">Copy all</button>
        <button type="button" id="review-export">Backup JSON</button>
      </div>
      <p id="review-status" role="status" style="font-size:12.5px;color:#ffd86a"></p>
      <p style="font-size:12px"><a href="${location.pathname.includes('/palaces/seven-objects/methodology/') ? '../feedback.html' : (location.pathname.includes('/palaces/seven-objects/') ? 'feedback.html' : 'palaces/seven-objects/feedback.html')}">Open centralized feedback hub →</a></p>
      <ul id="review-list" aria-label="Saved feedback" style="list-style:none;padding:0"></ul>
    </div>`;
  document.body.append(panel);

  const ui = id => panel.querySelector('#review-' + id);
  const status = ui('status');
  if (stageParam) ui('stage').value = stageParam;
  let selected = null;
  let screenshotData = null;

  ui('screenshot').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) { screenshotData = null; return; }
    const reader = new FileReader();
    reader.onload = () => {
      screenshotData = { name: file.name, dataUrl: reader.result };
      status.textContent = 'Screenshot attached: ' + file.name;
    };
    reader.readAsDataURL(file);
  });

  function pageText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        return parent?.closest('script, style, textarea, #palace-review')
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let text = '';
    while (walker.nextNode()) {
      const node = walker.currentNode;
      nodes.push({ node, offset: text.length });
      text += node.data;
    }
    return { nodes, text };
  }

  function offsetFor(data, range, quote) {
    const start = data.nodes.find(item => item.node === range.startContainer);
    if (start) return start.offset + range.startOffset;
    return data.text.indexOf(quote);
  }

  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    if (panel.contains(range.commonAncestorContainer)) return;
    const quote = range.toString();
    if (!quote.trim()) return;
    selected = { quote, offset: offsetFor(pageText(), range, quote) };
    ui('quote').textContent = '“' + quote + '”';
    ui('quote').hidden = false;
    ui('clear').hidden = false;
  });

  function clearSelection() {
    selected = null;
    ui('quote').hidden = true;
    ui('clear').hidden = true;
  }
  ui('clear').onclick = clearSelection;

  function locationOf(data, quote, previousOffset) {
    if (previousOffset >= 0 && data.text.startsWith(quote, previousOffset)) return previousOffset;
    const first = data.text.indexOf(quote);
    return first >= 0 && data.text.indexOf(quote, first + 1) < 0 ? first : -1;
  }

  function render() {
    const current = records.filter(record => record.page === page);
    ui('count').textContent = String(records.length);
    ui('list').replaceChildren();
    for (const record of current) {
      const item = document.createElement('li');
      const meta = document.createElement('div');
      meta.style.marginBottom = '4px';
      meta.innerHTML = `<span class="badge">${record.priority || 'medium'}</span><span class="badge">${record.status || 'open'}</span>` +
        (record.stage ? `<span class="badge">Beat ${record.stage}</span>` : '') +
        (record.category ? `<span class="badge">${record.category}</span>` : '');
      item.append(meta);
      const quote = record.quote ? '“' + record.quote + '” — ' : '';
      const txt = document.createElement('div');
      txt.textContent = quote + record.note;
      item.append(txt);

      const controls = document.createElement('div');
      controls.style.marginTop = '6px';
      controls.style.display = 'flex';
      controls.style.gap = '6px';

      const toggleStatus = document.createElement('button');
      toggleStatus.type = 'button';
      toggleStatus.textContent = record.status === 'resolved' ? 'Reopen' : 'Mark resolved';
      toggleStatus.onclick = () => {
        record.status = record.status === 'resolved' ? 'open' : 'resolved';
        persist('Status updated.');
      };

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.onclick = () => {
        records = records.filter(other => other.id !== record.id);
        persist('Feedback removed.');
      };
      controls.append(toggleStatus, remove);
      item.append(controls);
      ui('list').append(item);
    }

    if (!window.CSS?.highlights || typeof Highlight === 'undefined') return;
    const data = pageText();
    const highlight = new Highlight();
    for (const record of current) {
      if (!record.quote) continue;
      const start = locationOf(data, record.quote, record.offset);
      if (start < 0) continue;
      const end = start + record.quote.length;
      const first = data.nodes.find(item => item.offset <= start && item.offset + item.node.length > start);
      const last = data.nodes.find(item => item.offset < end && item.offset + item.node.length >= end);
      if (!first || !last) continue;
      const range = new Range();
      range.setStart(first.node, start - first.offset);
      range.setEnd(last.node, end - last.offset);
      highlight.add(range);
    }
    CSS.highlights.set('palace-review', highlight);
  }

  function persist(message) {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(stored)) {
        records = stored.filter(record => record.page !== page)
          .concat(records.filter(record => record.page === page));
      }
      localStorage.setItem(key, JSON.stringify(records));
      savedLocally = true;
    } catch {
      savedLocally = false;
    }
    status.textContent = savedLocally ? message : message + ' Browser storage unavailable. Export before leaving.';
    render();
  }

  ui('save').onclick = () => {
    const note = ui('note').value.trim();
    if (!note && !selected) {
      status.textContent = 'Select text or write a note first.';
      return;
    }
    records.push({
      id: globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random(),
      page,
      source,
      title: document.title,
      stage: ui('stage').value || null,
      category: ui('category').value,
      priority: ui('priority').value,
      status: 'open',
      timestamp: ui('timestamp').value.trim() || null,
      version: '2.0.0',
      note,
      quote: selected?.quote || '',
      offset: selected?.offset ?? -1,
      screenshotName: screenshotData?.name || null,
      screenshotDataUrl: screenshotData?.dataUrl || null,
      createdAt: new Date().toISOString()
    });
    ui('note').value = '';
    ui('timestamp').value = '';
    ui('screenshot').value = '';
    screenshotData = null;
    clearSelection();
    window.getSelection()?.removeAllRanges();
    persist('Feedback saved.');
  };

  function packet() {
    return ['Memory Palace revision feedback', ...records.map(record => [
      record.title,
      record.source,
      record.stage ? 'Beat ' + record.stage : '',
      record.category ? 'Category: ' + record.category : '',
      record.priority ? 'Priority: ' + record.priority : '',
      record.status ? 'Status: ' + record.status : '',
      record.timestamp ? 'Timestamp: ' + record.timestamp : '',
      record.quote ? 'Selected text: ' + record.quote : '',
      record.note ? 'Requested change: ' + record.note : ''
    ].filter(Boolean).join('\n'))].join('\n\n');
  }

  ui('prompt').onclick = async () => {
    let promptText = packet();
    if (window.PalaceStore) {
      const palace = await window.PalaceStore.loadPalace();
      const state = window.PalaceStore.getState(palace);
      promptText = window.PalaceStore.buildCodexPrompt(palace, state, records.filter(r => r.status !== 'resolved'));
    }
    try {
      await navigator.clipboard.writeText(promptText);
      status.textContent = 'Codex improvement prompt copied!';
    } catch {
      status.textContent = 'Clipboard unavailable. Use centralized feedback hub to copy.';
    }
  };

  ui('copy').onclick = async () => {
    if (!records.length) { status.textContent = 'Save feedback before copying.'; return; }
    try {
      await navigator.clipboard.writeText(packet());
      status.textContent = 'Copied all feedback.';
    } catch {
      status.textContent = 'Clipboard unavailable. Download backup instead.';
    }
  };

  ui('export').onclick = () => {
    const json = window.PalaceStore
      ? window.PalaceStore.exportBackup()
      : JSON.stringify({ reviews: records }, null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'memory-palace-backup.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Full JSON backup downloaded.';
  };

  window.addEventListener('storage', event => {
    if (event.key !== key || !savedLocally) return;
    try {
      const updated = JSON.parse(event.newValue || '[]');
      if (Array.isArray(updated)) records = updated;
      render();
    } catch {}
  });
  render();

  // Global Theme & Color Switcher
  const THEME_KEY = 'memory_palace_theme_v1';
  const PRESETS = {
    default: { label: 'Page Default', bg: '', ink: '', gold: '', card: '', border: '' },
    parchment: { label: 'Warm Parchment', bg: '#171311', ink: '#faeee0', gold: '#ffc681', card: '#221a15', border: '#654a38' },
    midnight: { label: 'Midnight Slate', bg: '#0f172a', ink: '#e2e8f0', gold: '#7dd3fc', card: '#1e293b', border: '#334155' },
    sage: { label: 'Forest Sage', bg: '#10201a', ink: '#eaf7f0', gold: '#8ef0c8', card: '#183027', border: '#3b6959' },
    plum: { label: 'Deep Plum', bg: '#1e1324', ink: '#f5e8fa', gold: '#e3b3ff', card: '#2b1c33', border: '#664870' },
    daylight: { label: 'Daylight Paper', bg: '#f6f3eb', ink: '#1c1915', gold: '#b85c38', card: '#ffffff', border: '#cbbba6' }
  };

  let themeStyleEl = document.getElementById('palace-theme-vars');
  if (!themeStyleEl) {
    themeStyleEl = document.createElement('style');
    themeStyleEl.id = 'palace-theme-vars';
    document.head.append(themeStyleEl);
  }

  function loadTheme() {
    try {
      return JSON.parse(localStorage.getItem(THEME_KEY) || 'null') || { preset: 'default', bg: '', gold: '' };
    } catch {
      return { preset: 'default', bg: '', gold: '' };
    }
  }

  function applyTheme(cfg) {
    const p = PRESETS[cfg.preset] || PRESETS.default;
    const bg = cfg.bg || p.bg;
    const gold = cfg.gold || p.gold;
    const ink = p.ink;
    const card = p.card;
    const border = p.border;

    if (!bg && !gold && !ink) {
      themeStyleEl.textContent = '';
      return;
    }

    const isLight = cfg.preset === 'daylight';
    themeStyleEl.textContent = `
      :root {
        ${bg ? `--page: ${bg} !important; --bg: ${bg} !important;` : ''}
        ${gold ? `--gold: ${gold} !important; --accent: ${gold} !important;` : ''}
        ${ink ? `--ink: ${ink} !important;` : ''}
        ${card ? `--card: ${card} !important;` : ''}
        ${border ? `--page-border: ${border} !important; --line: ${border} !important; --border: ${border} !important;` : ''}
        ${isLight ? `color-scheme: light !important; --muted: #5a5248 !important; --panel: rgba(255,255,255,0.92) !important;` : ''}
      }
      ${bg ? `body { background: ${bg} !important; ${ink ? `color: ${ink} !important;` : ''} }` : ''}
      ${isLight ? `body section, body .kpi, body .kr, body .fb-card, body .loop-card, body .stage-card, body .kr-card, body .box, body .links a { background: #ffffff !important; color: #1c1915 !important; } body p, body small { color: #5a5248 !important; }` : ''}
    `;
  }

  const themeBox = document.createElement('details');
  themeBox.id = 'palace-theme';
  themeBox.innerHTML = `
    <summary>🎨 Theme & Colors</summary>
    <div class="theme-body">
      <div class="theme-presets"></div>
      <div class="theme-pickers">
        <label>Background <input type="color" id="theme-bg-pick" value="#171311"></label>
        <label>Accent <input type="color" id="theme-gold-pick" value="#ffc681"></label>
      </div>
      <button type="button" id="theme-reset" style="width:100%">↺ Reset to Page Default</button>
    </div>
  `;
  document.body.append(themeBox);

  const presetsEl = themeBox.querySelector('.theme-presets');
  const bgPick = themeBox.querySelector('#theme-bg-pick');
  const goldPick = themeBox.querySelector('#theme-gold-pick');
  let currentTheme = loadTheme();

  function renderThemeUI() {
    presetsEl.replaceChildren();
    for (const [id, p] of Object.entries(PRESETS)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = p.label;
      btn.classList.toggle('active', currentTheme.preset === id && !currentTheme.bg && !currentTheme.gold);
      btn.onclick = () => {
        currentTheme = { preset: id, bg: '', gold: '' };
        localStorage.setItem(THEME_KEY, JSON.stringify(currentTheme));
        applyTheme(currentTheme);
        renderThemeUI();
      };
      presetsEl.append(btn);
    }
    const p = PRESETS[currentTheme.preset] || PRESETS.parchment;
    if (currentTheme.bg || p.bg) bgPick.value = currentTheme.bg || p.bg;
    if (currentTheme.gold || p.gold) goldPick.value = currentTheme.gold || p.gold;
  }

  bgPick.addEventListener('input', () => {
    currentTheme.bg = bgPick.value;
    localStorage.setItem(THEME_KEY, JSON.stringify(currentTheme));
    applyTheme(currentTheme);
    renderThemeUI();
  });

  goldPick.addEventListener('input', () => {
    currentTheme.gold = goldPick.value;
    localStorage.setItem(THEME_KEY, JSON.stringify(currentTheme));
    applyTheme(currentTheme);
    renderThemeUI();
  });

  themeBox.querySelector('#theme-reset').onclick = () => {
    currentTheme = { preset: 'default', bg: '', gold: '' };
    localStorage.setItem(THEME_KEY, JSON.stringify(currentTheme));
    applyTheme(currentTheme);
    renderThemeUI();
  };

  window.addEventListener('storage', e => {
    if (e.key !== THEME_KEY) return;
    currentTheme = loadTheme();
    applyTheme(currentTheme);
    renderThemeUI();
  });

  applyTheme(currentTheme);
  renderThemeUI();
})();
