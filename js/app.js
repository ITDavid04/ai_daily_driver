/* KI-Werkstatt: Desktop, Fenster, Lektionen, Bibliothek, Glossar, Notizen, Sprachumschaltung.
   Ohne Abhängigkeiten, läuft direkt auf GitHub Pages. */
(function () {
  'use strict';

  const S = window.SHARED;
  const ALL = window.CONTENT;
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('kiw.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('kiw.' + k, JSON.stringify(v)); } catch (e) { /* privat-Modus */ } }
  };

  const state = {
    lang: LS.get('lang', (navigator.language || '').toLowerCase().startsWith('uk') ? 'uk' : 'de'),
    theme: LS.get('theme', 'auto'),    // auto | light | dark
    done: new Set(LS.get('done', [])),
    last: LS.get('last', null),        // {app, lesson}
    windows: new Map(),                // appId -> {el, lesson, minimized, maximized}
    z: 10,
    cascade: 0
  };
  if (!ALL[state.lang]) state.lang = 'de';

  const C = () => ALL[state.lang];
  const T = (key, vars) => {
    let s = C().ui[key] || ALL.de.ui[key] || key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace('{' + k + '}', v);
    return s;
  };
  const appById = (id) => S.apps.find((a) => a.id === id);
  const lessonApps = S.apps.filter((a) => a.lessons);
  const allLessons = lessonApps.flatMap((a) => a.lessons.map((l) => ({ app: a.id, lesson: l })));

  const $ = (sel, root) => (root || document).querySelector(sel);
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
    return el;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Icons (eigene, schlichte Glyphen) ---------- */
  const GLYPH = {
    start: '<path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.7z" fill="currentColor"/>',
    basics: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM13 4h5.5c.8 0 1.5.7 1.5 1.5v12c0 .8-.7 1.5-1.5 1.5H13z" fill="currentColor"/>',
    target: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
    exercise: '<rect x="5" y="4" width="14" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 10l1.6 1.6L13.5 8M8.5 16l1.6 1.6 3.4-3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 10.5h1.5M15 16.5h1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    bonus: '<rect x="4" y="9" width="16" height="11" rx="1.5" fill="currentColor"/><rect x="3" y="6.5" width="18" height="4" rx="1" fill="currentColor" opacity=".75"/><path d="M12 6.5V20" stroke="#0003" stroke-width="2"/><path d="M12 6.5C10 3 6.5 3.5 7.5 6.2M12 6.5c2-3.5 5.5-3 4.5-.3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    links: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 12h16M12 4c2.5 2.6 2.5 13.4 0 16M12 4c-2.5 2.6-2.5 13.4 0 16" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    glossary: '<text x="12" y="16.5" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="11" font-weight="700" fill="currentColor">Aa</text><path d="M5 19.5h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    library: '<path d="M5 4h3v16H5zM9.5 4h3v16h-3z" fill="currentColor"/><path d="M14.2 5.2l2.9-.8 3.6 14.9-2.9.8z" fill="currentColor" opacity=".8"/>',
    trash: '<path d="M6 8h12l-1 12H7zM9 8V5.5h6V8M4.5 8h15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
    settings: '<path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M10.6 3.5h2.8l.5 2.3 1.7.9 2.2-.8 1.4 2.4-1.7 1.6v1.9l1.7 1.6-1.4 2.4-2.2-.8-1.7.9-.5 2.3h-2.8l-.5-2.3-1.7-.9-2.2.8-1.4-2.4 1.7-1.6v-1.9L4.6 8.3 6 5.9l2.2.8 1.7-.9z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    notes: '<path d="M6 3.5h8.5L18.5 7.5v13H6z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9 11h6.5M9 14h6.5M9 17h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
  };
  const icon = (app, size) => {
    const s = size || 40;
    return h('span', { class: 'app-icon', style: `--c:${app.color};width:${s}px;height:${s}px`, 'aria-hidden': 'true',
      html: `<svg viewBox="0 0 24 24" width="${Math.round(s * 0.62)}" height="${Math.round(s * 0.62)}">${GLYPH[app.icon]}</svg>` });
  };
  /* Startknopf unten links: runde Kugel mit dem Pinguin aus dem Hintergrund */
  const PENGUIN = '<path d="M158 50 C 145 45 128 40 118 36 C 100 26 80 30 72 48 C 66 62 68 80 66 96 C 56 130 46 170 46 210 C 46 245 54 272 66 288 L 58 300 L 82 296 C 96 300 112 300 124 294 C 140 270 146 230 144 190 C 142 150 132 112 118 86 C 116 76 120 66 128 60 C 138 56 150 54 158 50 Z" fill="#0b1a33" stroke="#9ff3ff" stroke-width="9"/>' +
    '<path d="M118 88 C 132 115 140 150 141 190 C 142 228 136 262 122 288 C 112 292 100 292 92 288 C 98 250 100 215 100 180 C 100 140 104 110 118 88 Z" fill="#fff"/>' +
    '<path d="M110 68 C 120 72 126 86 121 102 C 113 96 106 84 110 68 Z" fill="#ffc94d"/>' +
    '<path d="M127 60 C 137 57 147 55 157 50.5 C 148 57 138 61.5 127 62.5 Z" fill="#f29a1f"/>';
  const ORB = '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><defs>' +
    '<radialGradient id="orb-g" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#33255e"/><stop offset=".6" stop-color="#160f30"/><stop offset="1" stop-color="#07060f"/></radialGradient>' +
    '<linearGradient id="orb-r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fa3"/><stop offset=".5" stop-color="#b98cff"/><stop offset="1" stop-color="#4de8ff"/></linearGradient>' +
    '<linearGradient id="orb-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
    '<circle cx="20" cy="20" r="18.6" fill="url(#orb-g)"/>' +
    '<circle cx="20" cy="20" r="17.6" fill="none" stroke="url(#orb-r)" stroke-width="2.2"/>' +
    '<ellipse cx="20" cy="28.5" rx="9" ry="2.4" fill="none" stroke="#ff4fa3" stroke-opacity=".8" stroke-width="1"/>' +
    '<g transform="translate(19.5 20.5) skewY(-6) scale(.105) translate(-102 -165)">' + PENGUIN + '</g>' +
    '<ellipse cx="20" cy="11" rx="12" ry="6.5" fill="url(#orb-s)"/></svg>';

  /* ---------- Inline-Markup ---------- */
  function inline(text) {
    let s = esc(text);
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\[\[([a-z_]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => {
      const g = C().glossary[id];
      const shown = label || (g ? g.term : id);
      return `<button type="button" class="term" data-term="${id}">${shown}</button>`;
    });
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
    return s;
  }
  const P = (text, tag) => h(tag || 'p', { html: inline(text) });

  function renderBlock(b) {
    if (typeof b === 'string') return P(b);
    if (b.h) return h('h3', { class: 'sub' }, b.h);
    if (b.note) return h('p', { class: 'note', html: inline(b.note) });
    if (b.list) return h('ul', null, b.list.map((x) => P(x, 'li')));
    if (b.ol) return h('ol', null, b.ol.map((x) => P(x, 'li')));
    if (b.code !== undefined) {
      const pre = h('pre', { class: 'code', 'data-lang': b.lang || '' }, h('code', null, b.code));
      return b.collapsed ? h('details', { class: 'example' }, h('summary', null, T('promptCheckExample')), pre) : pre;
    }
    if (b.table) {
      return h('div', { class: 'table-wrap' }, h('table', null,
        h('thead', null, h('tr', null, b.table.head.map((c) => h('th', { scope: 'col' }, c)))),
        h('tbody', null, b.table.rows.map((r) => h('tr', null, r.map((c) => h('td', { html: inline(c) })))))
      ));
    }
    return null;
  }

  /* ---------- Markdown für die Bibliothek ----------
     Bewusst klein: Überschriften, Absätze, Listen (auch verschachtelt),
     Tabellen, Zitate, Codeblöcke, Trennlinien, **fett**, *kursiv*, `code`
     und Links. Alles wird escaped, HTML aus den Dateien wird nicht ausgeführt. */
  function mdInline(text) {
    let s = esc(text);
    const keep = [];
    const stash = (html) => { keep.push(html); return '\u0000' + (keep.length - 1) + '\u0000'; };
    s = s.replace(/`([^`]+)`/g, (_, c) => stash(`<code>${c}</code>`));
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => stash(`<a href="${u}" target="_blank" rel="noopener">${t}</a>`));
    s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
    return s;
  }
  const indentOf = (line) => line.match(/^ */)[0].length;
  const LIST_RE = /^( *)([-*+]|\d+[.)])\s+(.*)$/;
  const isTableSep = (line) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line || '');
  const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

  function mdBlocks(lines) {
    let out = '';
    let i = 0;
    const startsBlock = (l, next) => /^ *(```|#{1,6} |>|---\s*$|\*\*\*\s*$)/.test(l) || LIST_RE.test(l) || (/^\s*\|/.test(l) && isTableSep(next));
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      let m;
      if ((m = line.match(/^ *```\s*([\w-]*)/))) {
        const lang = m[1]; const buf = []; i++;
        while (i < lines.length && !/^ *```\s*$/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out += `<pre class="code" data-lang="${esc(lang)}"><code>${esc(buf.join('\n'))}</code></pre>`;
        continue;
      }
      if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
        const n = Math.max(2, m[1].length);   // h1 ist der Artikeltitel
        out += `<h${n}>${mdInline(m[2])}</h${n}>`; i++; continue;
      }
      if (/^ *(---|\*\*\*)\s*$/.test(line)) { out += '<hr>'; i++; continue; }
      if (/^ *>/.test(line)) {
        const buf = [];
        while (i < lines.length && /^ *>/.test(lines[i])) buf.push(lines[i++].replace(/^ *> ?/, ''));
        out += `<blockquote>${mdBlocks(buf)}</blockquote>`;
        continue;
      }
      if (/^\s*\|/.test(line) && isTableSep(lines[i + 1])) {
        const head = cells(line); i += 2;
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
        out += '<div class="table-wrap"><table><thead><tr>' + head.map((c) => `<th scope="col">${mdInline(c)}</th>`).join('') +
          '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => `<td>${mdInline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>';
        continue;
      }
      if ((m = line.match(LIST_RE))) {
        const base = m[1].length;
        const ordered = /\d/.test(m[2]);
        const items = [];
        while (i < lines.length) {
          const l = lines[i];
          const lm = l.match(LIST_RE);
          if (lm && lm[1].length === base && /\d/.test(lm[2]) === ordered) {
            items.push({ start: lm[2], body: [lm[3]], pad: lm[1].length + lm[2].length + 1 }); i++; continue;
          }
          if (!l.trim()) {
            // Leerzeile: Liste geht weiter, wenn danach eingerückt oder ein weiterer Punkt folgt
            let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
            const nl = lines[j];
            const nm = nl && nl.match(LIST_RE);
            if (nl && (indentOf(nl) > base || (nm && nm[1].length === base && /\d/.test(nm[2]) === ordered))) { items[items.length - 1].body.push(''); i++; continue; }
            break;
          }
          if (indentOf(l) > base) { const it = items[items.length - 1]; it.body.push(l.slice(Math.min(indentOf(l), it.pad))); i++; continue; }
          if (lm || startsBlock(l, lines[i + 1])) break;
          items[items.length - 1].body.push(l); i++;   // Fortsetzungszeile ohne Einrückung
        }
        const startNum = ordered ? parseInt(items[0].start, 10) : 1;
        const tag = ordered ? 'ol' : 'ul';
        out += `<${tag}${ordered && startNum !== 1 ? ` start="${startNum}"` : ''}>` + items.map((it) => {
          const inner = mdBlocks(it.body);
          const tight = !it.body.some((b) => !b.trim());
          return '<li>' + (tight ? inner.replace(/^<p>([\s\S]*?)<\/p>/, '$1') : inner) + '</li>';
        }).join('') + `</${tag}>`;
        continue;
      }
      const buf = [line.trim()]; i++;
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) buf.push(lines[i++].trim());
      out += `<p>${mdInline(buf.join(' '))}</p>`;
    }
    return out;
  }

  /* Zerlegt einen Artikel: Titel, Metazeile der Wiki-Reihe (wird ausgeblendet),
     Text und den YAML-Block mit Quellen am Ende (wird eingeklappt gezeigt). */
  function parseArticle(src) {
    let text = src.replace(/\r\n?/g, '\n');
    let meta = '';
    const y = text.match(/\n```ya?ml\n([\s\S]*?)\n```\s*$/);
    if (y) { meta = y[1]; text = text.slice(0, y.index); }
    let title = '';
    const t = text.match(/^\s*# (.+)\n/);
    if (t) { title = t[1].replace(/^KI-[A-Z]\d+\s*·\s*/, ''); text = text.slice(t[0].length); }
    text = text.replace(/^\s*\*[^*\n]+\*\s*\n/, '');
    const words = text.split(/\s+/).filter(Boolean).length;
    return { title, html: mdBlocks(text.split('\n')), meta, minutes: Math.max(1, Math.round(words / 180)) };
  }

  /* ---------- Fortschritt ---------- */
  const key = (app, lesson) => app + '/' + lesson;
  function saveDone() { LS.set('done', [...state.done]); }
  function progressText() { return T('lessonsDone', { done: allLessons.filter((x) => state.done.has(key(x.app, x.lesson))).length, total: allLessons.length }); }
  function progressRatio() { return allLessons.filter((x) => state.done.has(key(x.app, x.lesson))).length / allLessons.length; }

  /* ---------- Desktop ---------- */
  function renderDesktop() {
    const grid = $('#desktop-icons');
    grid.replaceChildren(...S.apps.filter((app) => app.desk !== false).map((app) => {
      const a = C().apps[app.id];
      if (app.type === 'external') return h('a', { class: 'desk-icon', 'data-app': app.id, href: app.url, target: '_blank', rel: 'noopener', title: a.desc || a.title },
        icon(app, 48), h('span', { class: 'desk-label' }, a.title));
      return h('button', { type: 'button', class: 'desk-icon', 'data-app': app.id, title: a.desc || a.title,
        onclick: () => openApp(app.id) }, icon(app, 48), h('span', { class: 'desk-label' }, a.title));
    }));
    const st = $('#sticky');
    st.replaceChildren(
      h('div', { class: 'sticky-title' }, C().sticky.title),
      h('p', null, C().sticky.text),
      h('div', { class: 'sticky-progress' },
        h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(progressRatio() * 100)), 'aria-label': T('progress') },
          h('span', { style: `width:${Math.round(progressRatio() * 100)}%` })),
        h('small', null, progressText()))
    );
  }

  /* ---------- Taskbar ---------- */
  const PINNED = ['start', 'grundlagen', 'ziel', 'uebungen', 'bonus', 'glossar'];
  function renderTaskbar() {
    const center = $('#taskbar-apps');
    const ids = [...PINNED, ...[...state.windows.keys()].filter((id) => !PINNED.includes(id))];
    $('#tb-left').replaceChildren(
      h('button', { type: 'button', class: 'tb-orb', id: 'start-btn', 'aria-label': T('start'), 'aria-expanded': String(!$('#start-menu').hidden),
        'aria-controls': 'start-menu', title: T('start'), html: ORB, onclick: toggleStart }));
    center.replaceChildren(
      ...ids.map((id) => {
        const app = appById(id);
        const w = state.windows.get(id);
        const isOpen = !!w;
        const isActive = isOpen && !w.minimized && w.el.classList.contains('active');
        return h('button', { type: 'button', class: 'tb-btn' + (isOpen ? ' open' : '') + (isActive ? ' active' : ''),
          'aria-label': C().apps[id].title, title: C().apps[id].title,
          onclick: () => taskbarClick(id) }, icon(app, 26));
      })
    );
  }
  function taskbarClick(id) {
    const w = state.windows.get(id);
    if (!w) return openApp(id);
    if (w.minimized) { w.minimized = false; w.el.hidden = false; focusWin(id); }
    else if (w.el.classList.contains('active')) minimize(id);
    else focusWin(id);
    renderTaskbar();
  }
  function tickClock() {
    const d = new Date();
    const c = $('#clock');
    c.setAttribute('aria-label', T('clockOpen') + ': ' + d.toLocaleString(T('clock')));
    c.title = T('clockOpen');
    c.innerHTML = `<span>${d.toLocaleTimeString(T('clock'), { hour: '2-digit', minute: '2-digit' })}</span><span>${d.toLocaleDateString(T('clock'), { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>`;
  }

  /* ---------- Uhr mit Zeigern und Kalender, wie früher beim Klick auf die Uhrzeit ---------- */
  const clockPop = { month: null, timer: null };
  const FACE = (() => {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const big = i % 5 === 0;
      ticks += `<line x1="100" y1="${big ? 16 : 18}" x2="100" y2="${big ? 30 : 24}" stroke="#334155" stroke-width="${big ? 4 : 1.6}" stroke-linecap="round" transform="rotate(${i * 6} 100 100)"/>`;
    }
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><defs>' +
      '<linearGradient id="cp-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>' +
      '<radialGradient id="cp-face" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe5f1"/></radialGradient>' +
      '<linearGradient id="cp-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<circle cx="100" cy="100" r="97" fill="url(#cp-rim)"/><circle cx="100" cy="100" r="89" fill="url(#cp-face)" stroke="#64748b" stroke-opacity=".35"/>' +
      ticks +
      '<line class="hand-h" x1="100" y1="112" x2="100" y2="56" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>' +
      '<line class="hand-m" x1="100" y1="114" x2="100" y2="32" stroke="#1e293b" stroke-width="4.5" stroke-linecap="round"/>' +
      '<line class="hand-s" x1="100" y1="122" x2="100" y2="24" stroke="#e11d48" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="100" cy="100" r="6" fill="#e11d48"/><circle cx="100" cy="100" r="2.4" fill="#fff"/>' +
      '<path d="M30 78 C 48 36 152 36 170 78 C 140 62 60 62 30 78 Z" fill="url(#cp-gloss)"/></svg>';
  })();
  function updateClockPop() {
    const pop = $('#clock-pop');
    if (pop.hidden) return;
    const d = new Date();
    const s = d.getSeconds(), m = d.getMinutes() + s / 60, hr = (d.getHours() % 12) + m / 60;
    const turn = (cls, deg) => { const el = $('.' + cls, pop); if (el) el.setAttribute('transform', `rotate(${deg} 100 100)`); };
    turn('hand-h', hr * 30); turn('hand-m', m * 6); turn('hand-s', s * 6);
    const t = $('.cp-time', pop);
    if (t) t.textContent = d.toLocaleTimeString(T('clock'), { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  function renderClockPop() {
    const pop = $('#clock-pop');
    const loc = T('clock');
    const now = new Date();
    const first = clockPop.month;
    const offset = (first.getDay() + 6) % 7;                       // Woche beginnt am Montag
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    const days = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const today = d.toDateString() === now.toDateString();
      days.push(h('span', { class: 'cp-day' + (d.getMonth() !== first.getMonth() ? ' out' : '') + (today ? ' today' : ''),
        'aria-current': today ? 'date' : null }, String(d.getDate())));
    }
    const monday = new Date(2024, 0, 1);
    const wd = Array.from({ length: 7 }, (_, i) => h('span', { class: 'cp-wd' },
      new Date(2024, 0, monday.getDate() + i).toLocaleDateString(loc, { weekday: 'short' }).replace('.', '')));
    const shift = (n) => (e) => { e.stopPropagation(); clockPop.month = new Date(first.getFullYear(), first.getMonth() + n, 1); renderClockPop(); };
    pop.setAttribute('aria-label', T('clockOpen'));
    pop.replaceChildren(
      h('div', { class: 'cp-top' },
        h('div', { class: 'cp-face', html: FACE }),
        h('div', null,
          h('div', { class: 'cp-time' }),
          h('div', { class: 'cp-date' }, now.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })))),
      h('div', { class: 'cp-cal' },
        h('div', { class: 'cp-head' },
          h('button', { type: 'button', class: 'cp-nav', 'aria-label': T('prevMonth'), title: T('prevMonth'), onclick: shift(-1) }, '‹'),
          h('strong', { 'aria-live': 'polite' }, first.toLocaleDateString(loc, { month: 'long', year: 'numeric' })),
          h('button', { type: 'button', class: 'cp-nav', 'aria-label': T('nextMonth'), title: T('nextMonth'), onclick: shift(1) }, '›')),
        h('div', { class: 'cp-grid' }, wd, days)));
    updateClockPop();
  }
  function openClockPop() {
    const d = new Date();
    clockPop.month = new Date(d.getFullYear(), d.getMonth(), 1);
    $('#clock-pop').hidden = false;
    $('#clock').setAttribute('aria-expanded', 'true');
    renderClockPop();
    clearInterval(clockPop.timer);
    clockPop.timer = setInterval(updateClockPop, 1000);
  }
  function closeClockPop() {
    const pop = $('#clock-pop');
    if (pop.hidden) return false;
    pop.hidden = true;
    $('#clock').setAttribute('aria-expanded', 'false');
    clearInterval(clockPop.timer);
    return true;
  }

  /* ---------- Startmenü ---------- */
  function renderStart() {
    const m = $('#start-menu');
    const last = state.last && appById(state.last.app) ? state.last : null;
    const nextUp = allLessons.find((x) => !state.done.has(key(x.app, x.lesson)));
    const target = last || nextUp;
    const side = (id, sub) => h('button', { type: 'button', class: 'sm-side-item', onclick: () => { closeStart(); openApp(id); } },
      icon(appById(id), 30), h('span', null, h('strong', null, C().apps[id].title), h('small', null, sub)));
    m.replaceChildren(
      h('div', { class: 'sm-main' },
        h('div', { class: 'sm-head' }, h('strong', null, T('appTitle')), h('span', null, T('appSubtitle'))),
        h('div', { class: 'sm-section' }, T('pinned')),
        h('div', { class: 'sm-grid' }, S.apps.filter((a) => a.id !== 'papierkorb' && a.desk !== false).map((app) => app.type === 'external'
          ? h('a', { class: 'sm-app', href: app.url, target: '_blank', rel: 'noopener', onclick: closeStart }, icon(app, 36), h('span', null, C().apps[app.id].title))
          : h('button', { type: 'button', class: 'sm-app', onclick: () => { closeStart(); openApp(app.id); } }, icon(app, 36), h('span', null, C().apps[app.id].title)))),
        h('div', { class: 'sm-section' }, T('continue')),
        target
          ? h('button', { type: 'button', class: 'sm-continue', onclick: () => { closeStart(); openApp(target.app, target.lesson); } },
            icon(appById(target.app), 32),
            h('span', null, h('strong', null, C().lessons[target.lesson].title), h('small', null, C().apps[target.app].title)))
          : h('p', { class: 'sm-empty' }, T('continueEmpty')),
        h('div', { class: 'sm-foot' },
          h('div', { class: 'sm-progress' },
            h('div', { class: 'bar' }, h('span', { style: `width:${Math.round(progressRatio() * 100)}%` })),
            h('small', null, progressText())))),
      h('div', { class: 'sm-side' },
        side('notizen', notesCount(notes.list.length)),
        side('einstellungen', T('settingsSub'))));
  }
  function toggleStart(e) {
    if (e) e.stopPropagation();
    closeClockPop();
    const m = $('#start-menu');
    if (m.hidden) { renderStart(); m.hidden = false; $('#start-btn').setAttribute('aria-expanded', 'true'); const f = $('.sm-app', m); if (f) f.focus(); }
    else closeStart();
  }
  function closeStart() { const m = $('#start-menu'); if (!m.hidden) { m.hidden = true; const b = $('#start-btn'); if (b) { b.setAttribute('aria-expanded', 'false'); } } }

  /* ---------- Fenster ---------- */
  const isSmall = () => window.matchMedia('(max-width: 760px)').matches;

  function openApp(id, lesson) {
    const app = appById(id);
    if (!app) return;
    closeStart();
    if (app.type === 'external') { window.open(app.url, '_blank', 'noopener'); return; }
    let w = state.windows.get(id);
    if (!w) {
      w = { el: null, lesson: lesson || (app.lessons ? firstOpenLesson(app) : app.type === 'articles' ? lastArticle() : null), minimized: false, maximized: isSmall() };
      state.windows.set(id, w);
      w.el = buildWindow(app, w);
      $('#windows').append(w.el);
    } else {
      if (lesson && lesson !== w.lesson) { w.lesson = lesson; renderWindowBody(app, w); }
      w.minimized = false; w.el.hidden = false;
    }
    if (app.lessons) setLast(id, w.lesson);
    else if (app.type === 'articles') LS.set('article', w.lesson);
    focusWin(id);
    updateHash();
    renderTaskbar();
  }
  function setLast(appId, lesson) {
    if (!lesson) return;
    state.last = { app: appId, lesson }; LS.set('last', state.last);
  }
  const articleIds = () => S.articles.groups.flatMap((g) => g.items);
  function lastArticle() {
    const a = LS.get('article', null);
    return S.articles.files[a] ? a : articleIds()[0];
  }
  function firstOpenLesson(app) {
    return app.lessons.find((l) => !state.done.has(key(app.id, l))) || app.lessons[0];
  }

  function buildWindow(app, w) {
    const vw = window.innerWidth, vh = window.innerHeight - 48;
    const width = Math.min(980, vw - 40), height = Math.min(700, vh - 40);
    const off = (state.cascade++ % 6) * 28;
    const left = Math.max(10, (vw - width) / 2 - 60 + off), top = Math.max(10, (vh - height) / 2 - 30 + off);
    const el = h('section', { class: 'win' + (w.maximized ? ' max' : ''), 'data-app': app.id, role: 'dialog', 'aria-modal': 'false',
      style: `--c:${app.color};left:${left}px;top:${top}px;width:${width}px;height:${height}px`,
      onpointerdown: () => focusWin(app.id) });
    const title = h('header', { class: 'win-title' },
      icon(app, 18),
      h('span', { class: 'win-name' }),
      h('div', { class: 'win-ctrls' },
        h('button', { type: 'button', class: 'wc min', onclick: (e) => { e.stopPropagation(); minimize(app.id); } }),
        h('button', { type: 'button', class: 'wc max', onclick: (e) => { e.stopPropagation(); toggleMax(app.id); } }),
        h('button', { type: 'button', class: 'wc close', onclick: (e) => { e.stopPropagation(); closeWin(app.id); } })));
    title.addEventListener('dblclick', () => toggleMax(app.id));
    enableDrag(el, title);
    el.append(title, h('div', { class: 'win-body' }));
    renderWindowChrome(app, w, el);
    w.el = el;
    renderWindowBody(app, w);
    return el;
  }
  function renderWindowChrome(app, w, el) {
    el = el || w.el;
    const name = C().apps[app.id].title;
    $('.win-name', el).textContent = name;
    el.setAttribute('aria-label', name);
    const [mi, ma, cl] = el.querySelectorAll('.wc');
    mi.setAttribute('aria-label', T('minimize')); mi.title = T('minimize');
    ma.setAttribute('aria-label', w.maximized ? T('restore') : T('maximize')); ma.title = ma.getAttribute('aria-label');
    cl.setAttribute('aria-label', T('close')); cl.title = T('close');
    mi.innerHTML = '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M1 5h8" stroke="currentColor"/></svg>';
    ma.innerHTML = w.maximized
      ? '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M2.5 1.5h6v6M1.5 2.5h6v6h-6z" fill="none" stroke="currentColor"/></svg>'
      : '<svg viewBox="0 0 10 10" width="10" height="10"><rect x="1.5" y="1.5" width="7" height="7" rx="1" fill="none" stroke="currentColor"/></svg>';
    cl.innerHTML = '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor"/></svg>';
  }
  function focusWin(id) {
    for (const [wid, w] of state.windows) w.el.classList.toggle('active', wid === id);
    const w = state.windows.get(id);
    if (w) { w.el.style.zIndex = ++state.z; }
    renderTaskbar();
  }
  function minimize(id) {
    const w = state.windows.get(id); if (!w) return;
    w.minimized = true; w.el.hidden = true; w.el.classList.remove('active');
    renderTaskbar(); updateHash();
  }
  function toggleMax(id) {
    const w = state.windows.get(id); if (!w || isSmall()) return;
    w.maximized = !w.maximized; w.el.classList.toggle('max', w.maximized);
    renderWindowChrome(appById(id), w);
  }
  function closeWin(id) {
    const w = state.windows.get(id); if (!w) return;
    if (appById(id).type === 'notes') dropIfEmpty(w.note);
    w.el.remove(); state.windows.delete(id);
    renderTaskbar(); updateHash();
  }
  function enableDrag(win, handle) {
    let sx, sy, ox, oy, dragging = false;
    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.wc') || win.classList.contains('max') || isSmall() || e.button !== 0) return;
      dragging = true; sx = e.clientX; sy = e.clientY; ox = win.offsetLeft; oy = win.offsetTop;
      handle.setPointerCapture(e.pointerId); win.classList.add('dragging');
    });
    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nx = Math.min(window.innerWidth - 80, Math.max(-win.offsetWidth + 120, ox + e.clientX - sx));
      const ny = Math.min(window.innerHeight - 90, Math.max(0, oy + e.clientY - sy));
      win.style.left = nx + 'px'; win.style.top = ny + 'px';
    });
    const end = () => { dragging = false; win.classList.remove('dragging'); };
    handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
  }

  /* ---------- Fensterinhalte ---------- */
  function renderWindowBody(app, w) {
    const body = $('.win-body', w.el);
    if (app.lessons) body.replaceChildren(...lessonView(app, w));
    else if (app.type === 'articles') body.replaceChildren(...articleView(app, w));
    else if (app.type === 'glossary') body.replaceChildren(glossaryView());
    else if (app.type === 'links') body.replaceChildren(linksView());
    else if (app.type === 'trash') body.replaceChildren(trashView());
    else if (app.type === 'notes') body.replaceChildren(...notesView(app, w));
    else if (app.type === 'settings') body.replaceChildren(settingsView(app, w));
  }

  function lessonView(app, w) {
    const nav = h('nav', { class: 'lesson-nav', 'aria-label': T('lessonsNav') },
      h('div', { class: 'nav-head' }, icon(app, 32), h('div', null, h('strong', null, C().apps[app.id].title), h('small', null, C().apps[app.id].desc))),
      h('ol', null, app.lessons.map((l, i) => {
        const done = state.done.has(key(app.id, l));
        return h('li', null, h('button', { type: 'button', class: 'nav-item' + (l === w.lesson ? ' current' : '') + (done ? ' done' : ''),
          'aria-current': l === w.lesson ? 'page' : null,
          onclick: () => { w.lesson = l; setLast(app.id, l); renderWindowBody(app, w); updateHash(); } },
          h('span', { class: 'nav-num', 'aria-hidden': 'true' }, done ? '✓' : String(i + 1)),
          h('span', null, C().lessons[l].title)));
      })));
    const article = h('article', { class: 'lesson', tabindex: '-1' }, ...lessonContent(app, w));
    return [nav, article];
  }

  function block(cls, label, ...kids) {
    return h('section', { class: 'blk ' + cls }, h('h2', { class: 'blk-label' }, label), ...kids);
  }

  function lessonContent(app, w) {
    const id = w.lesson;
    const L = C().lessons[id];
    const out = [];
    out.push(h('header', { class: 'lesson-head' },
      h('div', { class: 'eyebrow' }, C().apps[app.id].title + ' · ' + T('minutes', { n: L.minutes })),
      h('h1', null, L.title)));
    out.push(block('scene', T('blockScene'), P(L.scene)));
    out.push(block('explain', T('blockExplain'), ...L.body.map(renderBlock)));
    if (L.image) out.push(block('image', T('blockImage'), P(L.image.text),
      h('div', { class: 'limp' }, h('strong', null, T('blockLimp')), P(L.image.limp))));
    if (L.promptCheck) out.push(promptCheck(L.promptCheck));
    if (L.remember && L.remember.length) out.push(block('remember', T('blockRemember'),
      h('dl', null, L.remember.map((r) => {
        const g = C().glossary[r];
        return [h('dt', null, h('button', { type: 'button', class: 'term', 'data-term': r }, g.term),
          state.lang !== 'de' ? h('span', { class: 'de-term', lang: 'de' }, ALL.de.glossary[r].term) : null), h('dd', null, g.def)];
      }))));
    if (L.task) {
      const t = [P(L.task.intro)];
      if (L.task.steps.length) t.push(h('ol', { class: 'steps' }, L.task.steps.map((s) => P(s, 'li'))));
      if (L.task.proof) t.push(h('p', { class: 'proof' }, h('strong', null, T('blockProof') + ': '), h('span', { html: inline(L.task.proof) })));
      out.push(block('task', T('blockTask'), ...t));
    }
    if (L.check) out.push(quiz(L.check, id));
    if (L.more && L.more.length) out.push(block('more', T('blockMore'),
      h('p', { class: 'hint' }, T('moreHint')),
      h('ul', { class: 'more-list' }, L.more.map((k) => h('li', null,
        h('a', { href: '#bibliothek--' + k, onclick: (e) => { e.preventDefault(); openApp('bibliothek', k); } },
          C().apps.bibliothek.title + ': ' + C().articles[k]))))));

    // Fuß: gelesen + Navigation
    const idx = allLessons.findIndex((x) => x.app === app.id && x.lesson === id);
    const prev = allLessons[idx - 1], next = allLessons[idx + 1];
    const doneKey = key(app.id, id);
    const isDone = state.done.has(doneKey);
    out.push(h('footer', { class: 'lesson-foot' },
      h('button', { type: 'button', class: 'btn ' + (isDone ? 'done' : 'primary'), 'aria-pressed': String(isDone), onclick: () => {
        if (state.done.has(doneKey)) state.done.delete(doneKey); else state.done.add(doneKey);
        saveDone(); renderWindowBody(app, w); renderDesktop();
      } }, isDone ? '✓ ' + T('isDone') : T('markDone')),
      h('div', { class: 'pager' },
        prev ? h('button', { type: 'button', class: 'btn', onclick: () => goTo(prev) }, '← ' + T('prev')) : null,
        next ? h('button', { type: 'button', class: 'btn', onclick: () => goTo(next) }, T('next') + ' →') : null)));
    out.push(h('p', { class: 'fiction' }, T('footerFiction')));
    return out;
  }
  function goTo(x) {
    openApp(x.app, x.lesson);
    const ww = state.windows.get(x.app);
    const art = ww && $('.lesson', ww.el);
    if (art) { art.scrollTop = 0; art.focus({ preventScroll: true }); }
    updateHash();
  }

  /* ---------- Bibliothek ---------- */
  const mdCache = new Map();   // 'uk/D1' -> Promise<string>
  function loadArticle(lang, id) {
    const k = lang + '/' + id;
    if (!mdCache.has(k)) {
      const p = fetch(S.articles.dir + lang + '/' + S.articles.files[id])
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then((t) => { p.done = parseArticle(t); return p.done; });
      p.catch(() => mdCache.delete(k));
      mdCache.set(k, p);
    }
    return mdCache.get(k);
  }

  function articleView(app, w) {
    const id = w.lesson;
    const nav = h('nav', { class: 'lesson-nav', 'aria-label': T('articlesNav') },
      h('div', { class: 'nav-head' }, icon(app, 32), h('div', null, h('strong', null, C().apps[app.id].title), h('small', null, C().apps[app.id].desc))),
      S.articles.groups.map((g) => [
        h('div', { class: 'nav-group' }, C().articleGroups[g.id]),
        h('ol', null, g.items.map((a) => h('li', null, h('button', { type: 'button', class: 'nav-item' + (a === id ? ' current' : ''),
          'aria-current': a === id ? 'page' : null,
          onclick: () => { w.lesson = a; LS.set('article', a); renderWindowBody(app, w); updateHash(); const art = $('.lesson', w.el); if (art) art.scrollTop = 0; } },
          h('span', { class: 'nav-num', 'aria-hidden': 'true' }, a),
          h('span', null, C().articles[a])))))
      ]));
    const article = h('article', { class: 'lesson md-article', tabindex: '-1', lang: state.lang });
    const lang = state.lang;
    const fill = (doc) => {
      const all = articleIds(); const idx = all.indexOf(id);
      const prev = all[idx - 1], next = all[idx + 1];
      const go = (a) => { w.lesson = a; LS.set('article', a); renderWindowBody(app, w); updateHash(); const art = $('.lesson', w.el); if (art) { art.scrollTop = 0; art.focus({ preventScroll: true }); } };
      article.replaceChildren(
        h('header', { class: 'lesson-head' },
          h('div', { class: 'eyebrow' }, C().apps[app.id].title + ' · ' + id + ' · ' + T('readTime', { n: doc.minutes })),
          h('h1', null, doc.title || C().articles[id])),
        h('p', { class: 'note' }, T('articleBonus')),
        h('div', { class: 'md', html: doc.html }),
        doc.meta ? h('details', { class: 'md-meta' }, h('summary', null, T('articleSources')), h('pre', { class: 'code', lang: 'de' }, h('code', null, doc.meta))) : null,
        h('footer', { class: 'lesson-foot' }, h('span'),
          h('div', { class: 'pager' },
            prev ? h('button', { type: 'button', class: 'btn', onclick: () => go(prev) }, '← ' + T('prev')) : null,
            next ? h('button', { type: 'button', class: 'btn', onclick: () => go(next) }, T('next') + ' →') : null)));
    };
    const p = loadArticle(lang, id);
    if (p.done) fill(p.done);
    else {
      article.replaceChildren(h('p', { class: 'hint' }, T('articleLoading')));
      p.then((doc) => { if (w.lesson === id && state.lang === lang && article.isConnected) fill(doc); })
        .catch(() => { if (article.isConnected) article.replaceChildren(h('p', { class: 'note' }, T('articleError'))); });
    }
    return [nav, article];
  }

  /* ---------- Notizen ----------
     Einfacher Textmanager: mehrere Notizen, die erste Zeile ist der Titel.
     Alles bleibt im localStorage dieses Browsers, nichts wird hochgeladen. */
  const NOTES_KEY = 'kiw.notes';
  const loadNotes = () => {
    try { const v = JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'); return Array.isArray(v) ? v.filter((n) => n && typeof n.id === 'string' && typeof n.text === 'string') : []; }
    catch (e) { return []; }
  };
  const notes = {
    list: loadNotes(),
    save() { try { localStorage.setItem(NOTES_KEY, JSON.stringify(this.list)); return true; } catch (e) { return false; } },
    get(id) { return this.list.find((n) => n.id === id); },
    add() {
      const t = Date.now();
      const n = { id: 'n' + t.toString(36) + Math.random().toString(36).slice(2, 6), text: '', created: t, updated: t };
      this.list.unshift(n); this.save(); return n;
    },
    remove(id) { this.list = this.list.filter((n) => n.id !== id); this.save(); }
  };
  const notesCount = (n) => {
    let form = 'other';
    try { form = new Intl.PluralRules(T('clock')).select(n); } catch (e) { /* alter Browser */ }
    return T('notesCount_' + form, { n }) || T('notesCount_other', { n });
  };
  const noteTitle = (n) => (n.text.split('\n').find((l) => l.trim()) || '').trim().slice(0, 80) || T('noteUntitled');
  const noteSnippet = (n) => (n.text.split('\n').map((l) => l.trim()).filter(Boolean)[1] || '').slice(0, 90);
  function noteTime(t) {
    const d = new Date(t);
    return d.toDateString() === new Date().toDateString()
      ? d.toLocaleTimeString(T('clock'), { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString(T('clock'), { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  const noteMeta = (n) => noteTime(n.updated) + (noteSnippet(n) ? ' · ' + noteSnippet(n) : '');
  function dropIfEmpty(id) {
    const n = notes.get(id);
    if (n && !n.text.trim()) notes.remove(id);
  }
  function focusEditor(w) { const ta = $('.note-text', w.el); if (ta) ta.focus(); }
  function newNote(app, w) {
    const cur = notes.get(w.note);
    const n = cur && !cur.text.trim() ? cur : notes.add();
    w.note = n.id; w.noteQuery = ''; w.confirmDelete = false; LS.set('note', n.id);
    renderWindowBody(app, w); renderTaskbar(); focusEditor(w);
  }
  function downloadNote(n) {
    saveText((noteTitle(n).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'notiz') + '.txt', n.text);
  }
  function downloadAllNotes() {
    const all = [...notes.list].filter((n) => n.text.trim()).sort((a, b) => b.updated - a.updated);
    const text = all.map((n) => '# ' + noteTitle(n) + '   (' + new Date(n.updated).toLocaleString(T('clock')) + ')\n\n' + n.text.trim()).join('\n\n----------\n\n') + '\n';
    saveText(T('notesFile') + '-' + new Date().toISOString().slice(0, 10) + '.txt', text);
  }
  function saveText(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = h('a', { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function notesView(app, w) {
    const sorted = [...notes.list].sort((a, b) => b.updated - a.updated);
    if (!notes.get(w.note)) w.note = (notes.get(LS.get('note', null)) || sorted[0] || {}).id || null;
    const list = h('ol', { class: 'note-list' });
    const fillList = () => {
      const q = (w.noteQuery || '').trim().toLowerCase();
      const hits = sorted.filter((n) => !q || n.text.toLowerCase().includes(q));
      list.replaceChildren(...hits.map((n) => h('li', null, h('button', { type: 'button', class: 'nav-item note-item' + (n.id === w.note ? ' current' : ''),
        'aria-current': n.id === w.note ? 'true' : null, 'data-note': n.id,
        onclick: () => {
          if (n.id === w.note) return focusEditor(w);
          dropIfEmpty(w.note);
          w.note = n.id; w.confirmDelete = false; LS.set('note', n.id);
          renderWindowBody(app, w); renderTaskbar(); focusEditor(w);
        } },
        h('span', { class: 'note-item-text' }, h('strong', null, noteTitle(n)), h('small', null, noteMeta(n)))))));
      if (q && !hits.length) list.append(h('li', { class: 'hint note-nohit' }, T('notesNoHit')));
    };
    fillList();
    const search = sorted.length > 1 ? h('input', { type: 'search', class: 'gl-search note-search', placeholder: T('notesSearch'), 'aria-label': T('notesSearch'),
      oninput: (e) => { w.noteQuery = e.target.value; fillList(); } }) : null;
    if (search) search.value = w.noteQuery || '';
    const nav = h('nav', { class: 'lesson-nav notes-nav', 'aria-label': T('notesNav') },
      h('div', { class: 'nav-head' }, icon(app, 32), h('div', null, h('strong', null, C().apps[app.id].title), h('small', null, C().apps[app.id].desc))),
      h('button', { type: 'button', class: 'btn primary note-new', onclick: () => newNote(app, w) }, '+ ' + T('noteNew')),
      search, list);

    const n = notes.get(w.note);
    if (!n) {
      return [nav, h('div', { class: 'page notes-empty' },
        h('h1', null, C().apps[app.id].title),
        h('p', null, T('notesEmpty')),
        h('button', { type: 'button', class: 'btn primary', onclick: () => newNote(app, w) }, '+ ' + T('noteNew')),
        h('p', { class: 'hint small' }, T('notesPrivacy')))];
    }

    const ta = h('textarea', { class: 'note-text', 'aria-label': T('noteText'), placeholder: T('notePlaceholder'), spellcheck: 'true' });
    ta.value = n.text;
    const status = h('span', { class: 'note-status', 'aria-live': 'polite' });
    const count = h('span', { class: 'note-count' });
    const info = (ok) => {
      const t = n.text.trim();
      count.textContent = T('noteCount', { w: t ? t.split(/\s+/).length : 0, c: n.text.length });
      status.textContent = ok === false ? T('noteSaveFailed') : T('noteSaved', { t: noteTime(n.updated) });
      status.classList.toggle('bad', ok === false);
    };
    ta.addEventListener('input', () => {
      n.text = ta.value; n.updated = Date.now();
      info(notes.save());
      const btn = $(`[data-note="${n.id}"]`, list);
      if (btn) {
        $('strong', btn).textContent = noteTitle(n);
        $('small', btn).textContent = noteMeta(n);
        if (list.firstElementChild !== btn.parentElement) list.prepend(btn.parentElement);
      }
    });
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); info(notes.save()); }
    });
    info(true);
    const del = w.confirmDelete
      ? h('span', { class: 'note-confirm', role: 'group', 'aria-label': T('noteDeleteConfirm') },
        h('span', null, T('noteDeleteConfirm')),
        h('button', { type: 'button', class: 'btn danger', onclick: () => {
          notes.remove(n.id); w.note = null; w.confirmDelete = false; LS.set('note', null);
          renderWindowBody(app, w); renderTaskbar();
        } }, T('noteDeleteYes')),
        h('button', { type: 'button', class: 'btn', onclick: () => { w.confirmDelete = false; renderWindowBody(app, w); focusEditor(w); } }, T('no')))
      : h('button', { type: 'button', class: 'btn', onclick: () => {
        if (!n.text.trim()) { notes.remove(n.id); w.note = null; renderWindowBody(app, w); renderTaskbar(); return; }
        w.confirmDelete = true; renderWindowBody(app, w);
        const b = $('.note-confirm .btn', w.el); if (b) b.focus();
      } }, T('noteDelete'));
    const dl = h('button', { type: 'button', class: 'btn', title: T('noteDownloadHint'), disabled: !n.text.trim(), onclick: () => downloadNote(n) }, T('noteDownload'));
    ta.addEventListener('input', () => { dl.disabled = !n.text.trim(); });
    const main = h('div', { class: 'note-main' },
      h('div', { class: 'note-bar' }, status, count, h('span', { class: 'spacer' }), dl, del),
      ta,
      h('p', { class: 'hint small note-privacy' }, T('notesPrivacy')));
    return [nav, main];
  }

  /* ---------- Einstellungen ---------- */
  const viewerTheme = document.documentElement.getAttribute('data-theme');   // falls ein Viewer das Thema vorgibt
  function applyTheme() {
    const t = state.theme === 'light' || state.theme === 'dark' ? state.theme : viewerTheme;
    if (t) document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  }
  function setTheme(t) {
    state.theme = t; LS.set('theme', t); applyTheme();
    const w = state.windows.get('einstellungen');
    if (w) renderWindowBody(appById('einstellungen'), w);
  }
  function choice(name, label, options, current, onPick, hint) {
    return h('fieldset', { class: 'set-group' },
      h('legend', null, label),
      h('div', { class: 'seg', role: 'radiogroup' }, options.map(([value, text, lang]) => {
        const input = h('input', { type: 'radio', name, value, id: name + '-' + value, onchange: () => onPick(value) });
        input.checked = value === current;
        return h('label', { class: 'seg-opt', for: name + '-' + value, lang: lang || null }, input, h('span', null, text));
      })),
      hint ? h('p', { class: 'hint small' }, hint) : null);
  }
  function settingsView(app, w) {
    const loc = T('clock');
    const [y, mo] = S.stand.split('-').map(Number);
    const stand = new Date(y, mo - 1, 1).toLocaleDateString(loc, { month: 'long', year: 'numeric' });
    const reset = w.askReset
      ? h('div', { class: 'sm-confirm', role: 'group', 'aria-label': T('resetConfirm') },
        h('span', null, T('resetConfirm')),
        h('button', { type: 'button', class: 'btn danger', onclick: () => {
          w.askReset = false; state.done.clear(); saveDone(); state.last = null; LS.set('last', null); rerenderAll();
        } }, T('yes')),
        h('button', { type: 'button', class: 'btn', onclick: () => { w.askReset = false; renderWindowBody(app, w); } }, T('no')))
      : h('button', { type: 'button', class: 'btn', disabled: state.done.size === 0, onclick: () => { w.askReset = true; renderWindowBody(app, w); const b = $('.sm-confirm .btn', w.el); if (b) b.focus(); } }, T('resetProgress'));
    const n = notes.list.filter((x) => x.text.trim()).length;
    return h('div', { class: 'page settings' },
      h('h1', null, C().apps[app.id].title),
      choice('set-lang', T('settingsLang'), [['de', 'Deutsch', 'de'], ['uk', 'Українська', 'uk']], state.lang, (v) => setLang(v)),
      choice('set-theme', T('settingsTheme'), [['auto', T('themeAuto')], ['light', T('themeLight')], ['dark', T('themeDark')]], state.theme, (v) => setTheme(v), T('themeHint')),
      h('section', { class: 'set-group' },
        h('h2', null, T('settingsProgress')),
        h('div', { class: 'set-progress' },
          h('div', { class: 'bar' }, h('span', { style: `width:${Math.round(progressRatio() * 100)}%` })),
          h('small', null, progressText())),
        reset),
      h('section', { class: 'set-group' },
        h('h2', null, C().apps.notizen.title),
        h('p', { class: 'hint' }, notesCount(n) + '. ' + T('notesPrivacy')),
        h('div', { class: 'set-row' },
          h('button', { type: 'button', class: 'btn', onclick: () => openApp('notizen') }, T('notesOpen')),
          h('button', { type: 'button', class: 'btn', disabled: n === 0, onclick: downloadAllNotes }, T('notesExportAll')))),
      h('section', { class: 'set-group' },
        h('h2', null, T('settingsAbout')),
        h('p', { class: 'hint' }, T('aboutText', { stand }))));
  }

  function quiz(check, id) {
    const fb = h('div', { class: 'quiz-feedback', 'aria-live': 'polite' });
    const opts = h('div', { class: 'quiz-opts', role: 'group', 'aria-label': check.q });
    check.options.forEach((o, i) => {
      opts.append(h('button', { type: 'button', class: 'quiz-opt', onclick: (e) => {
        opts.querySelectorAll('.quiz-opt').forEach((b) => b.classList.remove('right', 'wrongsel'));
        const right = i === check.correct;
        e.currentTarget.classList.add(right ? 'right' : 'wrongsel');
        fb.replaceChildren(h('strong', null, right ? T('correct') : T('wrong')), ' ', right ? check.explain : T('tryAgain'));
        fb.className = 'quiz-feedback ' + (right ? 'ok' : 'no');
      } }, h('span', { class: 'opt-letter', 'aria-hidden': 'true' }, 'ABC'[i]), h('span', { html: inline(o) })));
    });
    return block('check', T('blockCheck'), P(check.q), opts, fb);
  }

  function promptCheck(items) {
    const saved = LS.get('prompt', { text: '', checks: [] });
    const ta = h('textarea', { rows: '7', placeholder: T('promptCheckPlaceholder'), 'aria-label': T('promptCheckTitle') });
    ta.value = saved.text || '';
    const score = h('p', { class: 'pc-score', 'aria-live': 'polite' });
    const boxes = items.map((it, i) => {
      const cb = h('input', { type: 'checkbox', id: 'pc' + i });
      cb.checked = !!(saved.checks || [])[i];
      return { cb, row: h('label', { class: 'pc-item', for: 'pc' + i }, cb, h('span', null, it)) };
    });
    const update = () => {
      const n = boxes.filter((b) => b.cb.checked).length;
      score.textContent = n === items.length ? T('promptCheckGood') : T('promptCheckScore', { n, total: items.length });
      score.classList.toggle('full', n === items.length);
      LS.set('prompt', { text: ta.value, checks: boxes.map((b) => b.cb.checked) });
    };
    ta.addEventListener('input', update);
    boxes.forEach((b) => b.cb.addEventListener('change', update));
    update();
    return block('promptcheck', T('promptCheckTitle'), h('p', { class: 'hint' }, T('promptCheckIntro')), ta,
      h('div', { class: 'pc-list' }, boxes.map((b) => b.row)), score);
  }

  function glossaryView() {
    const G = C().glossary;
    const ids = Object.keys(G).sort((a, b) => G[a].term.localeCompare(G[b].term, state.lang));
    const list = h('dl', { class: 'gl-list' });
    const empty = h('p', { class: 'hint', hidden: true }, T('glossaryEmpty'));
    const fill = (q) => {
      q = (q || '').trim().toLowerCase();
      const hits = ids.filter((id) => !q || (G[id].term + ' ' + G[id].def + ' ' + ALL.de.glossary[id].term).toLowerCase().includes(q));
      list.replaceChildren(...hits.map((id) => h('div', { class: 'gl-entry', id: 'gl-' + id },
        h('dt', null, G[id].term, state.lang !== 'de' ? h('span', { class: 'de-term', lang: 'de' }, T('termGerman') + ': ' + ALL.de.glossary[id].term) : null),
        h('dd', null, G[id].def))));
      empty.hidden = hits.length > 0;
    };
    const search = h('input', { type: 'search', class: 'gl-search', placeholder: T('glossarySearch'), 'aria-label': T('glossarySearch'), oninput: (e) => fill(e.target.value) });
    fill('');
    return h('div', { class: 'page' }, h('h1', null, C().apps.glossar.title), h('p', { class: 'hint' }, T('glossaryIntro')), search, empty, list);
  }

  function linksView() {
    return h('div', { class: 'page' },
      h('h1', null, C().apps.links.title),
      h('p', { class: 'hint' }, T('linksIntro')),
      h('ol', { class: 'link-cards' }, S.links.map((l, i) => {
        const t = C().links[l.id];
        return h('li', { class: 'link-card' },
          h('div', { class: 'lc-num', 'aria-hidden': 'true' }, String(i + 1)),
          h('div', { class: 'lc-body' },
            h('div', { class: 'lc-meta' }, h('span', { class: 'lc-kind' }, t.kind), h('span', null, t.who), h('span', { class: 'lc-lang' }, l.lang)),
            h('h2', null, t.title),
            h('p', null, t.desc),
            h('a', { href: l.url, target: '_blank', rel: 'noopener', class: 'btn primary', title: T('externalOpen') }, T('linksOpen') + ' ↗')));
      })),
      h('p', { class: 'hint small' }, T('linksStand')));
  }

  function trashView() {
    const t = C().trash;
    return h('div', { class: 'page trash' }, h('h1', null, t.title), h('p', null, t.text),
      h('ul', { class: 'trash-list' }, t.items.map((x) => h('li', null, h('span', { class: 'file' }, '“' + x + '”')))),
      h('p', { class: 'hint' }, t.footer));
  }

  /* ---------- Begriffs-Popover ---------- */
  const pop = () => $('#term-pop');
  function showTerm(btn) {
    const id = btn.dataset.term;
    const g = C().glossary[id];
    if (!g) return;
    const p = pop();
    p.replaceChildren(...[
      h('div', { class: 'tp-term' }, g.term),
      state.lang !== 'de' ? h('div', { class: 'de-term', lang: 'de' }, T('termGerman') + ': ' + ALL.de.glossary[id].term) : null,
      h('p', null, g.def),
      h('button', { type: 'button', class: 'link-btn', onclick: () => { hideTerm(); openGlossaryAt(id); } }, T('glossaryOpen') + ' →')
    ].filter(Boolean));
    p.hidden = false;
    const r = btn.getBoundingClientRect();
    const pw = Math.min(320, window.innerWidth - 20);
    p.style.width = pw + 'px';
    let left = Math.min(window.innerWidth - pw - 10, Math.max(10, r.left));
    let top = r.bottom + 8;
    p.style.left = left + 'px'; p.style.top = top + 'px';
    const ph = p.offsetHeight;
    if (top + ph > window.innerHeight - 56) p.style.top = Math.max(10, r.top - ph - 8) + 'px';
    p.dataset.for = id;
    state.popFrom = btn;
    btn.setAttribute('aria-expanded', 'true');
  }
  function hideTerm() {
    const p = pop(); if (p.hidden) return;
    p.hidden = true;
    if (state.popFrom) { state.popFrom.setAttribute('aria-expanded', 'false'); state.popFrom = null; }
  }
  function openGlossaryAt(id) {
    openApp('glossar');
    const w = state.windows.get('glossar');
    const el = w && $('#gl-' + id, w.el);
    if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }
  }

  /* ---------- Sprache, Hash, Neuzeichnen ---------- */
  function setLang(lang) {
    state.lang = lang; LS.set('lang', lang);
    document.documentElement.lang = lang;
    document.title = T('appTitle') + ' · ' + T('appSubtitle');
    rerenderAll();
  }
  function rerenderAll() {
    hideTerm();
    renderDesktop(); renderTaskbar(); tickClock();
    if (!$('#start-menu').hidden) renderStart();
    if (!$('#clock-pop').hidden) renderClockPop();
    for (const [id, w] of state.windows) {
      const art = $('.lesson, .page', w.el); const st = art ? art.scrollTop : 0;
      renderWindowChrome(appById(id), w); renderWindowBody(appById(id), w);
      const art2 = $('.lesson, .page', w.el); if (art2) art2.scrollTop = st;
    }
  }
  function updateHash() {
    let top = null, z = -1;
    for (const [id, w] of state.windows) if (!w.minimized && +w.el.style.zIndex > z) { z = +w.el.style.zIndex; top = [id, w]; }
    const hash = top ? '#' + top[0] + (top[1].lesson ? '--' + top[1].lesson : '') : '';
    if (location.hash !== hash) { try { history.replaceState(null, '', hash || location.pathname + location.search); } catch (e) { /* eingebettet */ } }
  }
  function openFromHash() {
    const m = location.hash.replace(/^#/, '').split(/--|\//);
    if (m[0] && appById(m[0])) {
      const app = appById(m[0]);
      const sub = (app.lessons && app.lessons.includes(m[1])) || (app.type === 'articles' && S.articles.files[m[1]]) ? m[1] : undefined;
      openApp(m[0], sub);
      return true;
    }
    return false;
  }

  /* ---------- Start ---------- */
  function init() {
    document.documentElement.lang = state.lang;
    document.title = T('appTitle') + ' · ' + T('appSubtitle');
    applyTheme();
    renderDesktop(); renderTaskbar(); tickClock();
    setInterval(tickClock, 30000);
    $('#clock').addEventListener('click', (e) => { e.stopPropagation(); if (!closeClockPop()) { closeStart(); openClockPop(); } });

    document.addEventListener('click', (e) => {
      const t = e.target.closest('.term');
      if (t) { e.preventDefault(); if (pop().dataset.for === t.dataset.term && !pop().hidden) hideTerm(); else showTerm(t); return; }
      if (!e.target.closest('#term-pop')) hideTerm();
      if (!e.target.closest('#start-menu') && !e.target.closest('#start-btn')) closeStart();
      if (!e.target.closest('#clock-pop') && !e.target.closest('#clock')) closeClockPop();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!pop().hidden) { const from = state.popFrom; hideTerm(); if (from) from.focus(); }
        else if (!$('#start-menu').hidden) { closeStart(); $('#start-btn').focus(); }
        else if (closeClockPop()) $('#clock').focus();
      }
    });
    window.addEventListener('resize', () => {
      for (const [, w] of state.windows) if (isSmall()) { w.maximized = true; w.el.classList.add('max'); }
      hideTerm();
    });
    window.addEventListener('hashchange', openFromHash);
    window.addEventListener('storage', (e) => {
      if (e.key !== NOTES_KEY) return;
      notes.list = loadNotes();
      const app = S.apps.find((a) => a.type === 'notes');
      const w = app && state.windows.get(app.id);
      if (w && !(document.activeElement && document.activeElement.classList.contains('note-text'))) renderWindowBody(app, w);
      renderTaskbar();
    });
    if (!openFromHash() && !LS.get('seen', false)) { openApp('start'); LS.set('seen', true); }
  }
  init();
})();
