(() => {
  const root = new URL('../', document.currentScript.src);
  const palace = new URL('palaces/seven-objects/', root);
  const pages = [
    ['🏘️ All palaces', '../../index'], ['🏠 Overview', 'index'], ['🎯 Objectives', 'objectives'],
    ['🪜 Stages', 'stages'], ['🧠 Self-learning', 'self-learning'], ['🧪 Recall test', 'recall-test'],
    ['🏡 3D palace', 'palace'], ['✨ Generative AI', 'generative-ai', 'Muse image video prompts'],
    ['🗺️ Architecture', 'architecture'], ['✍️ Script', 'script-feedback'], ['🖼️ Storyboard', 'storyboard-feedback'],
    ['🎥 Watch the film', 'film', 'wolf girl render movie'], ['🎙️ Guided review', 'guided-review', 'male narration black card continuity girl feedback'], ['🎬 Video review', 'video-feedback'], ['💰 Costs', 'costs', 'budget pricing Muse'],
    ['📝 Feedback', 'feedback'], ['📦 Artifacts', 'artifacts'], ['🤖 Agent', 'agent'],
    ['🎞️ Review comic frames', 'frame-review', 'wolf girl storyboard feedback'],
    ['🐺 The Wolf & the Girl', 'wolf-and-girl', 'storyboard'],
    ['🔊 Story', 'story'], ['🎞️ Original storyboard', 'storyboard'], ['📖 Why memory palaces', 'why'],
    ['📐 Storyboard rationale', 'why-storyboard'], ['⏳ Why now', 'why-now']
  ];
  for (const slug of ['active-retrieval','cognitive-load','context-dependent-memory','distinctiveness',
    'dual-coding','memory-interference','method-of-loci','spaced-repetition','spatial-memory']) {
    pages.push(['📚 ' + slug.replaceAll('-', ' '), 'methodology/' + slug]);
  }
  const bar = document.createElement('div');
  bar.id = 'site-tools';
  bar.innerHTML = `
    <a href="${root.href}" aria-label="All palaces">🏘️</a>
    <input type="search" aria-label="Search pages" placeholder="Search pages…" aria-controls="site-pages">
    <button type="button" aria-controls="site-pages" aria-expanded="false">☰ Menu</button>
    <aside id="site-pages" aria-label="Project pages" hidden></aside>`;
  document.body.prepend(bar);
  const search = bar.querySelector('input');
  const toggle = bar.querySelector('button');
  const menu = bar.querySelector('aside');
  const normalize = url => url.pathname.replace(/index\.html$/, '');
  function render() {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    menu.replaceChildren();
    for (const [label, slug, tags = ''] of pages) {
      const keywords = [label, slug, tags].join(' ').toLowerCase();
      if (!terms.every(term => keywords.includes(term))) continue;
      const link = document.createElement('a');
      link.href = new URL(slug + '.html', palace);
      link.textContent = label;
      if (normalize(link) === normalize(location)) link.setAttribute('aria-current', 'page');
      menu.append(link);
    }
    if (!menu.children.length) menu.textContent = 'No matching pages';
  }
  function expand(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '✕ Close' : '☰ Menu';
    if (open) render();
  }
  toggle.onclick = () => expand(menu.hidden);
  search.oninput = search.onfocus = () => expand(true);
  document.addEventListener('click', event => {
    if (!bar.contains(event.target)) expand(false);
  });
  bar.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === 'Escape') {
      expand(false);
      toggle.focus();
    } else if (event.target === search && event.key === 'Enter') menu.querySelector('a')?.click();
    else if (event.target === search && event.key === 'ArrowDown') {
      event.preventDefault();
      menu.querySelector('a')?.focus();
    }
  });
})();
