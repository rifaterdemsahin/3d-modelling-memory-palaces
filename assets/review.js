(() => {
  const key = 'memory-palace-review-v1';
  const page = location.pathname.replace(/\/index\.html$/, '/');
  const stage = new URLSearchParams(location.search).get('stage');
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
    <summary>🖍️ Highlight and feedback</summary>
    <div class="review-body">
      <p>Select page text to attach it to a note. You can also leave a page-level note.</p>
      <p id="review-quote" hidden></p>
      <button type="button" id="review-clear" hidden>Clear selection</button>
      <label for="review-note">What should change?</label>
      <textarea id="review-note" placeholder="Describe the revision you want."></textarea>
      <div class="review-actions">
        <button type="button" id="review-save">Save feedback</button>
        <button type="button" id="review-copy">Copy all pages</button>
        <button type="button" id="review-export">Download all pages</button>
      </div>
      <p id="review-status" role="status"></p>
      <ul id="review-list" aria-label="Saved feedback"></ul>
    </div>`;
  document.body.append(panel);
  const ui = id => panel.querySelector('#review-' + id);
  const status = ui('status');
  let selected = null;

  function pageText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        return parent?.closest('script, style, textarea, #palace-review') ?
          NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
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
    ui('list').replaceChildren();
    for (const record of current) {
      const item = document.createElement('li');
      const quote = record.quote ? '“' + record.quote + '” ' : '';
      item.append(quote + record.note + ' ');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.onclick = () => {
        records = records.filter(other => other.id !== record.id);
        persist('Feedback removed.');
      };
      item.append(remove);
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
        // Keep other pages' latest notes if multiple tabs are open.
        records = stored.filter(record => record.page !== page)
          .concat(records.filter(record => record.page === page));
      }
      localStorage.setItem(key, JSON.stringify(records));
      savedLocally = true;
    } catch {
      savedLocally = false;
    }
    status.textContent = savedLocally ? message : message + ' Browser storage is unavailable. Export before leaving.';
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
      page, source, title: document.title, stage, note,
      quote: selected?.quote || '', offset: selected?.offset ?? -1
    });
    ui('note').value = '';
    clearSelection();
    window.getSelection()?.removeAllRanges();
    persist('Feedback saved.');
  };

  function packet() {
    return ['Memory Palace revision feedback', ...records.map(record => [
      record.title, record.source, record.stage ? 'Stage ' + record.stage : '',
      record.quote ? 'Selected text: ' + record.quote : '',
      record.note ? 'Requested change: ' + record.note : ''
    ].filter(Boolean).join('\n'))].join('\n\n');
  }

  ui('copy').onclick = async () => {
    if (!records.length) {
      status.textContent = 'Save feedback before copying.';
      return;
    }
    try {
      await navigator.clipboard.writeText(packet());
      status.textContent = 'Copied. Paste this packet into your next message.';
    } catch {
      status.textContent = 'Clipboard unavailable. Download the packet instead.';
    }
  };
  ui('export').onclick = () => {
    if (!records.length) {
      status.textContent = 'Save feedback before exporting.';
      return;
    }
    const url = URL.createObjectURL(new Blob([packet()], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'memory-palace-feedback.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Feedback packet ready to attach.';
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
})();
