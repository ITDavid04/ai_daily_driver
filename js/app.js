/* KI-Werkstatt: Desktop, Fenster, Lektionen, Glossar, Sprachumschaltung.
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
    wiki: '<path d="M12 20c0-6 2-10 7-13-6 0-9 3-9 7M12 20c0-4-2-7-6-8 0 4 2 7 6 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
    trash: '<path d="M6 8h12l-1 12H7zM9 8V5.5h6V8M4.5 8h15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'
  };
  const icon = (app, size) => {
    const s = size || 40;
    return h('span', { class: 'app-icon', style: `--c:${app.color};width:${s}px;height:${s}px`, 'aria-hidden': 'true',
      html: `<svg viewBox="0 0 24 24" width="${Math.round(s * 0.62)}" height="${Math.round(s * 0.62)}">${GLYPH[app.icon]}</svg>` });
  };
  const startGlyph = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="url(#sg)"/><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><path d="M12 6.5l1.4 3.6 3.6 1.4-3.6 1.4L12 16.5l-1.4-3.6L7 11.5l3.6-1.4z" fill="#fff"/></svg>';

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

  /* ---------- Fortschritt ---------- */
  const key = (app, lesson) => app + '/' + lesson;
  function saveDone() { LS.set('done', [...state.done]); }
  function progressText() { return T('lessonsDone', { done: allLessons.filter((x) => state.done.has(key(x.app, x.lesson))).length, total: allLessons.length }); }
  function progressRatio() { return allLessons.filter((x) => state.done.has(key(x.app, x.lesson))).length / allLessons.length; }

  /* ---------- Desktop ---------- */
  function renderDesktop() {
    const grid = $('#desktop-icons');
    grid.replaceChildren(...S.apps.map((app) => {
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
    center.replaceChildren(
      h('button', { type: 'button', class: 'tb-btn tb-start', id: 'start-btn', 'aria-label': T('start'), 'aria-expanded': String(!$('#start-menu').hidden),
        'aria-controls': 'start-menu', title: T('start'), html: startGlyph, onclick: toggleStart }),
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
    const lang = $('#lang-btn');
    lang.innerHTML = `<span class="${state.lang === 'de' ? 'on' : ''}">DE</span><span class="sep">|</span><span class="${state.lang === 'uk' ? 'on' : ''}">УКР</span>`;
    lang.setAttribute('aria-label', T('langButton') + ': ' + C().langName);
    lang.title = T('langButton');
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
    $('#clock').innerHTML = `<span>${d.toLocaleTimeString(T('clock'), { hour: '2-digit', minute: '2-digit' })}</span><span>${d.toLocaleDateString(T('clock'), { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>`;
  }

  /* ---------- Startmenü ---------- */
  function renderStart() {
    const m = $('#start-menu');
    const last = state.last && appById(state.last.app) ? state.last : null;
    const nextUp = allLessons.find((x) => !state.done.has(key(x.app, x.lesson)));
    const target = last || nextUp;
    m.replaceChildren(
      h('div', { class: 'sm-head' }, h('strong', null, T('appTitle')), h('span', null, T('appSubtitle'))),
      h('div', { class: 'sm-section' }, T('pinned')),
      h('div', { class: 'sm-grid' }, S.apps.filter((a) => a.id !== 'papierkorb').map((app) => app.type === 'external'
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
          h('small', null, progressText())),
        state.askReset
          ? h('div', { class: 'sm-confirm', role: 'group', 'aria-label': T('resetConfirm') },
            h('span', null, T('resetConfirm')),
            h('button', { type: 'button', class: 'btn primary', onclick: (e) => {
              e.stopPropagation(); state.askReset = false;
              state.done.clear(); saveDone(); state.last = null; LS.set('last', null); rerenderAll();
            } }, T('yes')),
            h('button', { type: 'button', class: 'btn', onclick: (e) => { e.stopPropagation(); state.askReset = false; renderStart(); } }, T('no')))
          : h('button', { type: 'button', class: 'link-btn', onclick: (e) => { e.stopPropagation(); state.askReset = true; renderStart(); } }, T('resetProgress')))
    );
  }
  function toggleStart(e) {
    if (e) e.stopPropagation();
    const m = $('#start-menu');
    if (m.hidden) { renderStart(); m.hidden = false; $('#start-btn').setAttribute('aria-expanded', 'true'); const f = $('.sm-app', m); if (f) f.focus(); }
    else closeStart();
  }
  function closeStart() { state.askReset = false; const m = $('#start-menu'); if (!m.hidden) { m.hidden = true; const b = $('#start-btn'); if (b) { b.setAttribute('aria-expanded', 'false'); } } }

  /* ---------- Fenster ---------- */
  const isSmall = () => window.matchMedia('(max-width: 760px)').matches;

  function openApp(id, lesson) {
    const app = appById(id);
    if (!app) return;
    closeStart();
    if (app.type === 'external') { window.open(app.url, '_blank', 'noopener'); return; }
    let w = state.windows.get(id);
    if (!w) {
      w = { el: null, lesson: lesson || (app.lessons ? firstOpenLesson(app) : null), minimized: false, maximized: isSmall() };
      state.windows.set(id, w);
      w.el = buildWindow(app, w);
      $('#windows').append(w.el);
    } else {
      if (lesson && lesson !== w.lesson) { w.lesson = lesson; renderWindowBody(app, w); }
      w.minimized = false; w.el.hidden = false;
    }
    setLast(id, w.lesson);
    focusWin(id);
    updateHash();
    renderTaskbar();
  }
  function setLast(appId, lesson) {
    if (!lesson) return;
    state.last = { app: appId, lesson }; LS.set('last', state.last);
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
    else if (app.type === 'glossary') body.replaceChildren(glossaryView());
    else if (app.type === 'links') body.replaceChildren(linksView());
    else if (app.type === 'trash') body.replaceChildren(trashView());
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
    if (L.wiki && L.wiki.length) out.push(block('more', T('blockMore'),
      h('p', { class: 'hint' }, T('moreHint')),
      h('ul', { class: 'wiki-list' }, L.wiki.map((k) => {
        const wk = S.wiki[k];
        return h('li', null, h('a', { href: S.wikiBase + encodeURI(wk.path), target: '_blank', rel: 'noopener', lang: 'de', title: T('externalOpen') }, wk.title));
      }))));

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
      openApp(m[0], app.lessons && app.lessons.includes(m[1]) ? m[1] : undefined);
      return true;
    }
    return false;
  }

  /* ---------- Start ---------- */
  function init() {
    document.documentElement.lang = state.lang;
    document.title = T('appTitle') + ' · ' + T('appSubtitle');
    renderDesktop(); renderTaskbar(); tickClock();
    setInterval(tickClock, 30000);
    $('#lang-btn').addEventListener('click', () => setLang(state.lang === 'de' ? 'uk' : 'de'));

    document.addEventListener('click', (e) => {
      const t = e.target.closest('.term');
      if (t) { e.preventDefault(); if (pop().dataset.for === t.dataset.term && !pop().hidden) hideTerm(); else showTerm(t); return; }
      if (!e.target.closest('#term-pop')) hideTerm();
      if (!e.target.closest('#start-menu') && !e.target.closest('#start-btn')) closeStart();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!pop().hidden) { const from = state.popFrom; hideTerm(); if (from) from.focus(); }
        else if (!$('#start-menu').hidden) { closeStart(); $('#start-btn').focus(); }
      }
    });
    window.addEventListener('resize', () => {
      for (const [, w] of state.windows) if (isSmall()) { w.maximized = true; w.el.classList.add('max'); }
      hideTerm();
    });
    window.addEventListener('hashchange', openFromHash);
    if (!openFromHash() && !LS.get('seen', false)) { openApp('start'); LS.set('seen', true); }
  }
  init();
})();
