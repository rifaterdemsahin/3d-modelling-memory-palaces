(() => {
  const key = 'memory-palace-review-v1';
  const page = location.pathname.replace(/\/index\.html$/, '/');
  const source = location.href;
  let records = [];
  let savedLocally = true;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(stored)) records = stored;
  } catch {
    savedLocally = false;
  }

  const hubHref = location.pathname.includes('/palaces/seven-objects/methodology/')
    ? '../feedback.html'
    : (location.pathname.includes('/palaces/seven-objects/') ? 'feedback.html' : 'palaces/seven-objects/feedback.html');

  const panel = document.createElement('details');
  panel.id = 'palace-review';
  panel.innerHTML = `
    <summary><span>🖍️ Feedback</span><span id="review-count" class="badge">0</span></summary>
    <div class="review-body">
      <div class="review-actions" style="margin-top:4px">
        <button type="button" id="review-pick">🎯 Pick part</button>
        <span style="font-size:11.5px;color:#d8c3ab">or highlight text on page</span>
      </div>
      <div id="review-target-box" class="review-target" hidden>
        <span id="review-quote"></span>
        <button type="button" id="review-clear" title="Clear target" style="padding:2px 6px">×</button>
      </div>
      <textarea id="review-note" placeholder="What should change on this part? (Paste screenshot with ⌘V)"></textarea>
      <div class="review-actions" style="justify-content:space-between">
        <label style="font-size:11.5px;color:#d8c3ab;cursor:pointer">
          📎 Screenshot <input id="review-screenshot" type="file" accept="image/*" hidden>
        </label>
        <span id="review-shot-status" style="font-size:11.5px;color:#ffd86a"></span>
      </div>
      <div class="review-actions">
        <button type="button" id="review-save" class="primary">Save</button>
        <button type="button" id="review-prompt">Copy prompt</button>
        <a href="${hubHref}" style="font-size:12px;margin-left:auto">View all →</a>
      </div>
      <p id="review-status" role="status" style="font-size:12px;color:#ffd86a"></p>
      <ul id="review-list" aria-label="Saved feedback" style="list-style:none;padding:0;margin:0"></ul>
    </div>`;
  document.body.append(panel);

  const ui = id => panel.querySelector('#review-' + id);
  const status = ui('status');
  const shotStatus = ui('shot-status');
  let selected = null;       // { quote, offset }
  let pickedElement = null;  // string descriptor
  let screenshotUrl = null;  // Azure Blob URL or fallback dataUrl
  let screenshotName = null;
  let picking = false;

  function showTarget(text) {
    ui('quote').textContent = text;
    ui('target-box').hidden = false;
  }

  function clearTarget() {
    selected = null;
    pickedElement = null;
    ui('target-box').hidden = true;
    ui('quote').textContent = '';
  }
  ui('clear').onclick = clearTarget;

  // Element picker for laser-focused targeting
  function describeElement(el) {
    const tag = el.tagName.toLowerCase();
    const id = el.id ? '#' + el.id : '';
    const txt = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    return `<${tag}${id}>${txt ? ' "' + txt + '"' : ''}`;
  }

  let hoveredEl = null;
  function onPickMove(e) {
    if (!picking) return;
    if (panel.contains(e.target)) return;
    if (hoveredEl) hoveredEl.classList.remove('palace-pick-hover');
    hoveredEl = e.target;
    hoveredEl.classList.add('palace-pick-hover');
  }
  function onPickClick(e) {
    if (!picking) return;
    if (panel.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    if (hoveredEl) hoveredEl.classList.remove('palace-pick-hover');
    picking = false;
    ui('pick').textContent = '🎯 Pick part';
    document.removeEventListener('mousemove', onPickMove, true);
    document.removeEventListener('click', onPickClick, true);
    pickedElement = describeElement(e.target);
    selected = null;
    showTarget('Target: ' + pickedElement);
    panel.open = true;
    ui('note').focus();
  }

  ui('pick').onclick = () => {
    picking = !picking;
    ui('pick').textContent = picking ? 'Cancel pick' : '🎯 Pick part';
    if (picking) {
      document.addEventListener('mousemove', onPickMove, true);
      document.addEventListener('click', onPickClick, true);
      status.textContent = 'Click any element on the page to target it.';
    } else {
      if (hoveredEl) hoveredEl.classList.remove('palace-pick-hover');
      document.removeEventListener('mousemove', onPickMove, true);
      document.removeEventListener('click', onPickClick, true);
      status.textContent = '';
    }
  };

  // Upload image to Azure Storage via /api/upload-screenshot
  async function uploadScreenshot(file) {
    shotStatus.textContent = 'Uploading to Azure...';
    screenshotName = file.name || 'screenshot.png';
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    try {
      const res = await fetch('/api/upload-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: screenshotName,
          contentType: file.type || 'image/png',
          dataBase64: dataUrl
        })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      screenshotUrl = json.url;
      shotStatus.innerHTML = `<a href="${screenshotUrl}" target="_blank">Azure screenshot ✓</a>`;
    } catch {
      screenshotUrl = dataUrl;
      shotStatus.textContent = 'Saved locally (Azure proxy unavailable here)';
    }
  }

  ui('screenshot').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (file) uploadScreenshot(file);
  });

  ui('note').addEventListener('paste', e => {
    const items = e.clipboardData?.items || [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) uploadScreenshot(file);
        break;
      }
    }
  });

  function pageText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        return parent?.closest('script, style, textarea, #palace-review, #palace-theme')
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
    const quote = selection.toString().trim();
    if (!quote) return;
    selected = { quote, offset: offsetFor(pageText(), range, quote) };
    pickedElement = null;
    showTarget('“' + quote + '”');
  });

  function locationOf(data, quote, previousOffset) {
    if (previousOffset >= 0 && data.text.startsWith(quote, previousOffset)) return previousOffset;
    const first = data.text.indexOf(quote);
    return first >= 0 && data.text.indexOf(quote, first + 1) < 0 ? first : -1;
  }

  function formatFocusedPrompt(item) {
    const lines = [`Page: ${item.source || location.href}`];
    if (item.target) lines.push(`Target element: ${item.target}`);
    if (item.quote) lines.push(`Selected text: "${item.quote}"`);
    if (item.note) lines.push(`Requested change: ${item.note}`);
    if (item.screenshotUrl) lines.push(`Screenshot: ${item.screenshotUrl}`);
    return lines.join('\n');
  }

  function render() {
    const current = records.filter(record => record.page === page);
    ui('count').textContent = String(current.length);
    ui('list').replaceChildren();
    for (const record of current) {
      const item = document.createElement('li');
      const targetStr = record.quote ? `“${record.quote}”` : (record.target ? record.target : '');
      if (targetStr) {
        const t = document.createElement('div');
        t.style.color = '#ffce8a';
        t.style.marginBottom = '3px';
        t.textContent = targetStr;
        item.append(t);
      }
      const txt = document.createElement('div');
      txt.textContent = record.note || '';
      item.append(txt);

      if (record.screenshotUrl) {
        const link = document.createElement('a');
        link.href = record.screenshotUrl;
        link.target = '_blank';
        link.textContent = record.screenshotUrl.startsWith('http') ? '🖼 Azure screenshot' : '🖼 Local screenshot';
        link.style.display = 'inline-block';
        link.style.marginTop = '4px';
        item.append(link);
      }

      const controls = document.createElement('div');
      controls.style.marginTop = '6px';
      controls.style.display = 'flex';
      controls.style.gap = '6px';

      const copyOne = document.createElement('button');
      copyOne.type = 'button';
      copyOne.textContent = 'Copy prompt';
      copyOne.onclick = async () => {
        try {
          await navigator.clipboard.writeText(formatFocusedPrompt(record));
          status.textContent = 'Focused prompt copied.';
        } catch {
          status.textContent = 'Clipboard unavailable.';
        }
      };

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.onclick = () => {
        records = records.filter(other => other.id !== record.id);
        persist('Removed.');
      };
      controls.append(copyOne, remove);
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
    status.textContent = savedLocally ? message : message + ' Storage unavailable.';
    render();
  }

  ui('save').onclick = () => {
    const note = ui('note').value.trim();
    if (!note && !selected && !pickedElement && !screenshotUrl) {
      status.textContent = 'Select text, pick a part, or write what should change.';
      return;
    }
    records.push({
      id: globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random(),
      page,
      source,
      title: document.title,
      target: pickedElement || null,
      quote: selected?.quote || '',
      offset: selected?.offset ?? -1,
      note,
      screenshotName: screenshotName || null,
      screenshotUrl: screenshotUrl || null,
      status: 'open',
      createdAt: new Date().toISOString()
    });
    ui('note').value = '';
    ui('screenshot').value = '';
    screenshotUrl = null;
    screenshotName = null;
    shotStatus.textContent = '';
    clearTarget();
    window.getSelection()?.removeAllRanges();
    persist('Saved.');
  };

  ui('prompt').onclick = async () => {
    const current = records.filter(r => r.page === page && r.status !== 'resolved');
    const draftNote = ui('note').value.trim();
    let promptText = '';
    if (draftNote || selected || pickedElement || screenshotUrl) {
      promptText = formatFocusedPrompt({
        source,
        target: pickedElement,
        quote: selected?.quote || '',
        note: draftNote,
        screenshotUrl
      });
    } else if (current.length) {
      promptText = current.map(formatFocusedPrompt).join('\n\n---\n\n');
    } else {
      status.textContent = 'Select a part or write a change first.';
      return;
    }
    try {
      await navigator.clipboard.writeText(promptText);
      status.textContent = 'Laser-focused prompt copied!';
    } catch {
      status.textContent = 'Clipboard unavailable.';
    }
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

  function hexToRgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function luminance(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return 0;
    const [r, g, b] = rgb.map(v => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hex1, hex2) {
    const l1 = luminance(hex1);
    const l2 = luminance(hex2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function adjustSurface(hex, light) {
    const rgb = hexToRgb(hex);
    if (!rgb) return light ? '#ffffff' : '#221a15';
    const delta = light ? -12 : 16;
    return '#' + rgb.map(v => Math.max(0, Math.min(255, v + delta)).toString(16).padStart(2, '0')).join('');
  }

  function ensureReadableAccent(accentHex, bgHex, isLight) {
    if (!accentHex || !bgHex) return accentHex;
    if (contrastRatio(accentHex, bgHex) >= 4.2) return accentHex;
    return isLight ? '#8a3800' : '#ffd88a';
  }

  function applyTheme(cfg) {
    const p = PRESETS[cfg.preset] || PRESETS.default;
    const bg = cfg.bg || p.bg;
    const rawGold = cfg.gold || p.gold;

    if (!bg && !rawGold && !p.ink) {
      themeStyleEl.textContent = '';
      return;
    }

    const effectiveBg = bg || '#171311';
    const isLight = luminance(effectiveBg) > 0.38;
    const ink = (cfg.bg ? null : p.ink) || (isLight ? '#171310' : '#faeee0');
    const muted = isLight ? '#4a4238' : '#d4c0ae';
    const card = (cfg.bg ? null : p.card) || (isLight ? '#ffffff' : adjustSurface(effectiveBg, false));
    const border = (cfg.bg ? null : p.border) || (isLight ? '#b8aa98' : '#654a38');
    const gold = ensureReadableAccent(rawGold || (isLight ? '#9c4215' : '#ffc681'), effectiveBg, isLight);
    const btnInk = luminance(gold) > 0.38 ? '#171310' : '#ffffff';

    themeStyleEl.textContent = `
      :root {
        ${bg ? `--page: ${bg} !important; --bg: ${bg} !important;` : ''}
        ${gold ? `--gold: ${gold} !important; --accent: ${gold} !important;` : ''}
        --ink: ${ink} !important;
        --muted: ${muted} !important;
        --card: ${card} !important;
        --page-border: ${border} !important;
        --line: ${border} !important;
        --border: ${border} !important;
        color-scheme: ${isLight ? 'light' : 'dark'} !important;
        ${isLight ? `--panel: rgba(255,255,255,0.94) !important;` : ''}
      }
      body {
        ${bg ? `background: ${bg} !important;` : ''}
        color: ${ink} !important;
      }
      body h1, body h2, body h3, body li, body td, body th, body label, body strong {
        color: ${ink};
      }
      body p, body small, body figcaption, body .muted {
        color: ${muted} !important;
      }
      body a {
        color: ${gold} !important;
      }
      body section, body .kpi, body .kr, body .fb-card, body .loop-card, body .stage-card, body .kr-card, body .box, body .card, body .bloom-step, body .links a, body .action-banner {
        background: ${card} !important;
        color: ${ink} !important;
        border-color: ${border} !important;
      }
      body nav a {
        color: ${gold} !important;
        border-color: ${border} !important;
      }
      body nav a[aria-current="page"], body button:not(.collapse-btn):not(.rate-btn):not(.station-pill) {
        background: ${gold} !important;
        color: ${btnInk} !important;
      }
      body input, body select, body textarea {
        background: ${isLight ? '#f5f2eb' : adjustSurface(effectiveBg, false)} !important;
        color: ${ink} !important;
        border-color: ${border} !important;
      }
      /* Keep SVG architectural diagrams high-contrast */
      body .arch-diag, body .diag-wrap, body svg.chart {
        background: #101722 !important;
      }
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

  // Global deployment footer (version, last commit link, deployed timestamp)
  if (!document.getElementById('canvas-wrap')) {
    const buildInfoUrl = location.pathname.includes('/palaces/seven-objects/methodology/')
      ? '../../../assets/build-info.json'
      : (location.pathname.includes('/palaces/seven-objects/') ? '../../assets/build-info.json' : 'assets/build-info.json');
    const artifactsUrl = location.pathname.includes('/palaces/seven-objects/methodology/')
      ? '../artifacts.html'
      : (location.pathname.includes('/palaces/seven-objects/') ? 'artifacts.html' : 'palaces/seven-objects/artifacts.html');

    fetch(buildInfoUrl)
      .then(r => (r.ok ? r.json() : null))
      .then(info => {
        if (!info) return;
        const footer = document.createElement('footer');
        footer.id = 'palace-deploy-footer';
        const shortSha = String(info.commit || 'main').slice(0, 7);
        const deployed = info.deployedAt ? new Date(info.deployedAt).toLocaleString() : 'Local';
        footer.innerHTML = `
          <span>🏷️ Version <strong>v${info.version}</strong> · <a href="${artifactsUrl}">📦 Artifacts</a></span>
          <span>🔗 Last commit: <a href="${info.commitUrl}" target="_blank" rel="noopener">${shortSha}</a> · 🕒 Deployed: ${deployed}</span>
        `;
        document.body.append(footer);
      })
      .catch(() => {});
  }
})();
