// App shell: routing, sidebar, home, module reader, interview practice, glossary, search.
import { h, esc, store, progress, toast, fetchJSON, fetchText, slugger, isDark, SITE_ROOT, CONTENT_ROOT, COURSE_REPO } from './util.js';
import { renderDoc, renderFragment } from './markdown.js';

const main = document.getElementById('main');
const sidebar = document.getElementById('sidebar');
let manifest = null;
let current = null;
const SITE = 'ImageFixIt Deep-Dive';

// ---------- theme ----------
function applyTheme() {
  const dark = isDark();
  document.getElementById('hljs-light').disabled = dark;
  document.getElementById('hljs-dark').disabled = !dark;
}
document.getElementById('theme-btn').addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('ifx.theme', next); } catch (e) { /* ignore */ }
  applyTheme();
});
window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
applyTheme();

// ---------- mobile menu, top search ----------
document.getElementById('menu-btn').addEventListener('click', () => document.body.classList.toggle('side-open'));
document.getElementById('scrim').addEventListener('click', () => document.body.classList.remove('side-open'));
document.getElementById('top-search').addEventListener('submit', e => {
  e.preventDefault();
  const q = document.getElementById('top-search-q').value.trim();
  if (q) location.hash = `#/search?q=${encodeURIComponent(q)}`;
});

// ---------- helpers ----------
const written = () => manifest.phases.flatMap(p => p.modules.filter(m => m.written).map(m => Object.assign({ phase: p }, m)));
function findModule(path) {
  for (const p of manifest.phases) for (const m of p.modules) if (m.path === path) return { phase: p, mod: m };
  return null;
}
const minutes = words => Math.max(1, Math.round(words / 200));
const moduleByNum = num => written().find(m => m.num === num);

// ---------- sidebar ----------
function renderSidebar() {
  const r = current || {};
  const mods = written();
  const done = mods.filter(m => progress.moduleDone(m.path)).length;
  sidebar.innerHTML = '';
  const search = h('input', { class: 'side-search', type: 'search', placeholder: 'Filter modules…', 'aria-label': 'Filter modules' });
  sidebar.append(search,
    h('div', { class: 'side-progress' }, `You completed ${done} of ${mods.length} written modules (${manifest.stats.modules} planned)`,
      h('div', { class: 'bar' }, h('span', { style: { width: `${mods.length ? 100 * done / mods.length : 0}%` } }))),
    h('a', { class: 'side-top' + (r.name === 'home' ? ' active' : ''), href: '#/' }, 'Home'),
    h('a', { class: 'side-top' + (r.name === 'interview' ? ' active' : ''), href: '#/interview' }, `Interview practice (${manifest.stats.questions})`),
    h('a', { class: 'side-top' + (r.name === 'glossary' ? ' active' : ''), href: '#/glossary' }, `Glossary (${manifest.stats.glossary})`),
    h('div', { class: 'side-sep' }));
  const groups = h('div');
  const nextUp = mods.find(m => !progress.moduleDone(m.path));
  for (const p of manifest.phases) {
    const wr = p.modules.filter(m => m.written);
    const pd = wr.filter(m => progress.moduleDone(m.path)).length;
    const open = p.modules.some(m => m.path && m.path === r.path) || (!r.path && nextUp && nextUp.phase === p);
    const g = h('details', { class: 'side-group', open: open || null },
      h('summary', {}, h('span', {}, `${p.num}. ${p.title}`), h('span', { class: 'count' }, wr.length ? `${pd}/${wr.length}` : 'soon')));
    for (const m of p.modules) {
      const q = `${m.num} ${m.title}`.toLowerCase();
      if (m.written) {
        g.append(h('a', { class: 'side-link' + (m.path === r.path ? ' active' : ''), href: `#/read/${m.path}`, 'data-q': q },
          h('span', { class: 'num' }, m.num), h('span', {}, m.title), progress.moduleDone(m.path) ? h('span', { class: 'done', title: 'Completed' }, '✓') : null));
      } else {
        g.append(h('div', { class: 'side-link soon', 'data-q': q, title: 'Not written yet' }, h('span', { class: 'num' }, m.num), h('span', {}, m.title), h('span', { class: 'soon-tag' }, 'soon')));
      }
    }
    groups.append(g);
  }
  const more = h('details', { class: 'side-group', open: manifest.pages.some(x => x.path === r.path) || null }, h('summary', {}, h('span', {}, 'Course files')));
  manifest.pages.forEach(x => more.append(h('a', { class: 'side-link' + (x.path === r.path ? ' active' : ''), href: `#/read/${x.path}`, 'data-q': x.name.toLowerCase() }, h('span', { class: 'num' }, '•'), h('span', {}, x.name))));
  groups.append(more);
  sidebar.append(groups);
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    groups.querySelectorAll('.side-group').forEach(g => {
      let any = false;
      g.querySelectorAll('.side-link').forEach(a => { const hit = !q || a.dataset.q.includes(q); a.hidden = !hit; any ||= hit; });
      g.hidden = !any;
      if (q) g.open = any;
    });
  });
  const act = sidebar.querySelector('.side-link.active');
  if (act) act.scrollIntoView({ block: 'center' });
}

function setNav(name, path) {
  const key = name === 'read' ? (path === 'BUGS_FOUND.md' ? 'bugs' : 'home') : name;
  document.querySelectorAll('.topnav a').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
}

// ---------- home ----------
const PARTS = ['In one line', 'The story', 'Why this exists', 'Level 1: Beginner', 'Level 2: Engineer', 'Level 3: Architect', 'Diagram', 'Try it yourself', 'Mistakes and real bugs', 'Interview questions', 'Say it in 30 seconds', 'Revision'];
const STUDIO = [
  ['Web app', 'the shop counter', 'Takes the order. Local Mode is a do-it-yourself kit: the photo never leaves home.'],
  ['API server', 'the receptionist', 'Checks limits, hands out a token, never edits a photo.'],
  ['PostgreSQL', 'the order register', 'The book of orders and the job queue. Never holds a photo.'],
  ['Worker daemon', 'the floor manager', 'Watches the register, picks the next order, issues receipts, cleans up.'],
  ['Sandbox (bubblewrap)', 'a sealed glass room', 'No phone, no windows, a timer on the wall.'],
  ['convert-worker', 'the technician', 'The only one who ever opens a customer’s file.'],
  ['libconvert', 'the technician’s toolkit', 'C++ over libvips, QPDF, PDFium, Tesseract and OpenSSL.'],
  ['tmpfs job folder', 'a tray on a table', 'Lives in RAM, wiped after the job, never filed in a cabinet.'],
  ['Receipt', 'a signed, numbered slip', '“We processed a file with this fingerprint and shredded it at 10:03.”'],
];

function renderHome() {
  document.title = SITE;
  const mods = written();
  const done = mods.filter(m => progress.moduleDone(m.path));
  const known = Object.values(progress.all().known).filter(v => v === true).length;
  const last = progress.all().last && findModule(progress.all().last);
  const next = mods.find(m => !progress.moduleDone(m.path));
  const page = h('div', { class: 'page' });
  page.append(h('div', { class: 'hero' },
    h('div', { class: 'kicker' }, 'System software engineering, zero to architect'),
    h('h1', {}, 'Learn to build and defend a real system, one photo at a time'),
    h('p', {}, 'This course teaches one real project end to end: ImageFixIt, a privacy-first image and PDF converter. It has a C++23 engine, a Linux sandbox, a PostgreSQL job queue, signed deletion receipts and a React front end. Every module starts from zero, reads the real code line by line, and ends with interview questions from junior to architect level.'),
    h('div', { class: 'hero-actions' },
      last && last.mod.written ? h('a', { class: 'btn primary lg', href: `#/read/${last.mod.path}` }, `Continue: ${last.mod.num} ${last.mod.title}`)
        : next ? h('a', { class: 'btn primary lg', href: `#/read/${next.path}` }, `Start: ${next.num} ${next.title}`) : null,
      h('a', { class: 'btn lg', href: '#/interview' }, 'Practise interview questions'),
      h('a', { class: 'btn lg', href: '#/read/phase-0-big-picture/0.3-end-to-end-journey.md' }, 'Only one hour? Read 0.3'))));
  const st = manifest.stats;
  page.append(h('div', { class: 'stats' },
    h('div', { class: 'stat' }, h('div', { class: 'v' }, `${st.written}/${st.modules}`), h('div', { class: 'l' }, 'modules written so far')),
    h('div', { class: 'stat' }, h('div', { class: 'v' }, `${done.length}/${mods.length}`), h('div', { class: 'l' }, 'completed by you')),
    h('a', { class: 'stat', href: '#/interview' }, h('div', { class: 'v' }, `${known}/${st.questions}`), h('div', { class: 'l' }, 'interview answers you know')),
    h('a', { class: 'stat', href: '#/glossary' }, h('div', { class: 'v' }, `${st.glossary}`), h('div', { class: 'l' }, 'terms in plain English')),
    h('a', { class: 'stat', href: '#/read/BUGS_FOUND.md' }, h('div', { class: 'v' }, `${st.bugs}`), h('div', { class: 'l' }, 'real bugs found in the code'))));

  page.append(h('h2', { class: 'section-title' }, 'Every module has the same 12 parts'),
    h('div', { class: 'parts' }, PARTS.map((p, i) => h('div', { class: 'part' }, h('b', {}, String(i + 1)), p))));

  page.append(h('h2', { class: 'section-title' }, 'The running analogy: a photo studio'),
    h('div', { class: 'studio' }, STUDIO.map(([who, is, does]) => h('div', {}, h('div', { class: 'who' }, who), h('div', { class: 'is' }, `= ${is}`), h('div', { class: 'does' }, does)))));

  page.append(h('h2', { class: 'section-title' }, 'Syllabus'));
  const grid = h('div', { class: 'phase-grid' });
  for (const p of manifest.phases) {
    const wr = p.modules.filter(m => m.written);
    const pd = wr.filter(m => progress.moduleDone(m.path)).length;
    grid.append(h('div', { class: 'phase-card' },
      h('div', { class: 'k' }, `Phase ${p.num}`),
      h('h3', {}, p.title),
      p.note ? h('div', { class: 'note' }, p.note.replace(/`/g, '')) : null,
      h('ol', {}, p.modules.map(m => m.written
        ? h('li', {}, h('span', { class: 'n' }, m.num), h('a', { href: `#/read/${m.path}` }, m.title), progress.moduleDone(m.path) ? h('span', { class: 'tick' }, '✓') : null)
        : h('li', { class: 'soon' }, h('span', { class: 'n' }, m.num), h('span', {}, m.title)))),
      h('div', { class: 'bar', title: `${pd} of ${p.modules.length} complete` }, h('span', { style: { width: `${100 * pd / p.modules.length}%` } }))));
  }
  page.append(grid);

  if (manifest.bugs.length) {
    page.append(h('h2', { class: 'section-title' }, 'Bugs found in the project while teaching'),
      h('div', { class: 'bug-list' }, manifest.bugs.map((b, i) => h('a', { href: `#/read/BUGS_FOUND.md` }, h('span', { class: 'bn' }, `${i + 1}.`), h('span', { class: `sev ${b.severity}` }, b.severity), h('span', {}, b.title.replace(/`/g, ''))))));
  }
  page.append(h('p', { class: 'notice' },
    'Links marked ↗ that point into the project open the source on GitHub. The ImageConverter repository is private, so they open only for people with access. Your progress is saved in this browser only.'));
  main.replaceChildren(page);
  main.scrollTop = 0; window.scrollTo(0, 0);
}

// ---------- module reader ----------
async function renderRead(path, anchor) {
  const info = findModule(path);
  const page = h('div', { class: 'page' });
  const crumbs = h('div', { class: 'crumbs' }, h('a', { href: '#/' }, 'Course'));
  if (info) crumbs.append(h('span', {}, '›'), h('span', {}, `Phase ${info.phase.num}: ${info.phase.title}`));
  const head = h('div', { class: 'module-head' });
  const actions = h('div', { class: 'module-actions' });
  const body = h('article', { class: 'md' }, h('div', { class: 'loading' }, 'Loading…'));
  const toc = h('nav', { class: 'toc', 'aria-label': 'On this page' });
  const reader = h('div', { class: 'reader' }, h('div', {}, head, actions, body), toc);
  page.append(crumbs, reader);
  main.replaceChildren(page);
  let doc;
  try { doc = await renderDoc(path, body); } catch (e) {
    body.replaceChildren(h('div', { class: 'err-page' }, `Could not load ${path}: ${e.message}`));
    return;
  }
  if (current.path !== path) return; // the reader moved on while loading
  document.title = `${doc.title} · ${SITE}`;
  const h1 = body.querySelector('h1');
  if (h1) h1.after(actions);
  if (info) { head.append(h('div', { class: 'k' }, `Module ${info.mod.num}`)); progress.setLast(path); }
  actions.append(h('span', { class: 'chip' }, `⏱ ${minutes(doc.words)} min read`));
  if (info && info.mod.questions) actions.append(h('a', { class: 'chip', href: `#/interview?module=${info.mod.num}` }, `🎯 ${info.mod.questions} interview questions`));
  actions.append(h('a', { class: 'chip', href: `${COURSE_REPO}/blob/main/${path}`, target: '_blank', rel: 'noopener' }, 'View on GitHub'));
  if (info) {
    const markBtn = () => {
      const d = progress.moduleDone(path);
      return h('button', { class: `btn ${d ? 'ok' : 'primary'}`, onclick: () => { progress.setModule(path, !progress.moduleDone(path)); toast(progress.moduleDone(path) ? 'Marked complete' : 'Marked not complete'); refresh(); } }, d ? '✓ Completed' : 'Mark complete');
    };
    const top = h('span', {}, markBtn());
    const bottom = h('div', { style: { marginTop: '34px' } }, markBtn());
    const refresh = () => { top.replaceChildren(markBtn()); bottom.replaceChildren(markBtn()); };
    actions.append(top);
    const mods = written();
    const i = mods.findIndex(m => m.path === path);
    const prev = mods[i - 1], next = mods[i + 1];
    const nextPlanned = !next && info.phase.modules.concat(...manifest.phases.filter(p => p.num > info.phase.num).map(p => p.modules)).find(m => !m.written);
    body.append(bottom, h('div', { class: 'pager' },
      prev ? h('a', { href: `#/read/${prev.path}` }, h('div', { class: 'd' }, '← Previous'), `${prev.num} ${prev.title}`) : h('span'),
      next ? h('a', { class: 'next', href: `#/read/${next.path}` }, h('div', { class: 'd' }, 'Next →'), `${next.num} ${next.title}`)
        : nextPlanned ? h('div', { class: 'empty', style: { flex: 1 } }, `Next up: ${nextPlanned.num} ${nextPlanned.title} (not written yet)`) : null));
  }
  // table of contents with scroll tracking
  const h2s = doc.headings.filter(x => x.depth === 2);
  if (h2s.length > 2) {
    toc.append(h('div', { class: 't' }, 'On this page'));
    h2s.forEach(x => toc.append(h('a', { href: `#/read/${path}@${x.id}`, 'data-id': x.id }, x.text.replace(/^Level (\d):\s*/, 'L$1 · '))));
    const links = [...toc.querySelectorAll('a')];
    const obs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.dataset.id === en.target.id)); });
    }, { rootMargin: '-70px 0px -70% 0px' });
    body.querySelectorAll('h2[id]').forEach(el => obs.observe(el));
  } else reader.classList.add('no-toc');
  scrollToAnchor(anchor);
}

function scrollToAnchor(anchor) {
  if (!anchor) { window.scrollTo(0, 0); return; }
  const el = document.getElementById(anchor) || document.getElementById(decodeURIComponent(anchor));
  if (el) { el.scrollIntoView({ block: 'start' }); if (el.tagName === 'DETAILS') el.open = true; }
}

// ---------- interview practice ----------
const LEVELS = ['Junior', 'Mid', 'Senior', 'Architect'];
const ui = store.get('ifx.interview', { levels: LEVELS, mode: 'cards', hideKnown: false });
let deck = null, deckKey = '', idx = 0, revealed = false;

async function renderInterview(params) {
  document.title = `Interview practice · ${SITE}`;
  const page = h('div', { class: 'page' });
  main.replaceChildren(page);
  let all;
  try { all = (await fetchJSON(SITE_ROOT + 'interview.json')).questions; } catch (e) { page.append(h('div', { class: 'err-page' }, e.message)); return; }
  const mod = params.module || '';
  const pick = () => all.filter(q => ui.levels.includes(q.level) && (!mod || q.module === mod) && (!ui.hideKnown || progress.known(q.id) !== true));
  const save = () => store.set('ifx.interview', ui);

  page.append(h('h1', { style: { margin: '0 0 4px' } }, 'Interview practice'),
    h('p', { class: 'muted', style: { margin: 0 } }, 'Every question from every written module, with the model answer. Say your answer out loud first, then reveal and be honest about whether you knew it. Keys: Space shows the answer, K means "I knew it", A means "again", ← and → move between cards.'));
  const filters = h('div', { class: 'filters' });
  const area = h('div');
  page.append(filters, area);

  const draw = () => {
    filters.replaceChildren();
    LEVELS.forEach(l => filters.append(h('button', { class: ui.levels.includes(l) ? 'on' : '', onclick: () => {
      ui.levels = ui.levels.includes(l) ? ui.levels.filter(x => x !== l) : [...ui.levels, l];
      if (!ui.levels.length) ui.levels = [l];
      save(); deck = null; draw();
    } }, l)));
    filters.append(h('span', { class: 'sep' }));
    const sel = h('select', { 'aria-label': 'Module', onchange: e => { location.hash = e.target.value ? `#/interview?module=${e.target.value}` : '#/interview'; } },
      h('option', { value: '' }, 'All modules'),
      written().filter(m => m.questions).map(m => h('option', { value: m.num, selected: m.num === mod || null }, `${m.num} ${m.title}`)));
    filters.append(sel, h('span', { class: 'sep' }),
      h('button', { class: ui.mode === 'cards' ? 'on' : '', onclick: () => { ui.mode = 'cards'; save(); draw(); } }, 'Flashcards'),
      h('button', { class: ui.mode === 'list' ? 'on' : '', onclick: () => { ui.mode = 'list'; save(); draw(); } }, 'List'),
      h('span', { class: 'sep' }),
      h('button', { class: ui.hideKnown ? 'on' : '', onclick: () => { ui.hideKnown = !ui.hideKnown; save(); deck = null; draw(); } }, 'Hide ones I know'),
      h('button', { onclick: () => { deck = shuffle(pick()); idx = 0; revealed = false; draw(); toast('Shuffled'); } }, 'Shuffle'),
      h('button', { onclick: () => { if (confirm('Forget which answers you marked as known?')) { progress.resetKnown(); deck = null; draw(); } } }, 'Reset'));

    const key = JSON.stringify([ui.levels, mod, ui.hideKnown]);
    if (!deck || key !== deckKey) { deck = pick(); deckKey = key; idx = 0; revealed = false; }
    const knownCount = all.filter(q => progress.known(q.id) === true).length;
    filters.append(h('span', { class: 'muted', style: { marginLeft: 'auto', fontSize: '13px' } }, `${knownCount} of ${all.length} known`));
    area.replaceChildren();
    if (!deck.length) { area.append(h('div', { class: 'empty' }, ui.hideKnown ? 'You know every question in this selection. Turn off "Hide ones I know" or pick more levels.' : 'No questions match.')); return; }
    if (ui.mode === 'list') {
      deck.forEach(q => area.append(qaCard(q)));
      return;
    }
    idx = Math.min(idx, deck.length - 1);
    const q = deck[idx];
    const k = progress.known(q.id);
    const card = h('div', { class: 'flash' },
      h('div', { class: 'meta' }, h('span', { class: `lvl ${q.level}` }, q.level), h('a', { href: `#/read/${q.path}@interview-questions` }, `Module ${q.module}: ${q.moduleTitle}`), h('span', { style: { marginLeft: 'auto' } }, `${idx + 1} / ${deck.length}`),
        k === true ? h('span', { class: 'chip' }, '✓ known') : k === false ? h('span', { class: 'chip' }, '↻ practising') : null),
      h('div', { class: 'q', html: renderFragment(q.q, q.path, true).innerHTML }));
    if (revealed) {
      card.append(h('div', { class: 'a' }, renderFragment(q.a, q.path)),
        h('div', { class: 'row' },
          h('button', { class: 'btn primary', onclick: () => mark(true) }, '✓ I knew it (K)'),
          h('button', { class: 'btn', onclick: () => mark(false) }, '↻ Practise again (A)')));
    } else {
      card.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { revealed = true; draw(); } }, 'Show the model answer (Space)')),
        h('div', { class: 'tip' }, 'Answer out loud first. A good answer names the code: file, function, and why.'));
    }
    card.append(h('div', { class: 'row' },
      h('button', { class: 'btn', disabled: idx === 0 || null, onclick: () => move(-1) }, '← Previous'),
      h('button', { class: 'btn', disabled: idx >= deck.length - 1 || null, onclick: () => move(1) }, 'Next →')));
    area.append(card);
  };
  const move = d => { idx = Math.max(0, Math.min(deck.length - 1, idx + d)); revealed = false; draw(); };
  const mark = v => {
    const q = deck[idx];
    progress.setKnown(q.id, v);
    if (ui.hideKnown && v) { deck.splice(idx, 1); revealed = false; draw(); return; }
    if (idx < deck.length - 1) move(1); else { draw(); toast('End of the deck'); }
  };
  keyHandler = e => {
    if (ui.mode !== 'cards' || !deck || !deck.length || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === ' ') { e.preventDefault(); if (!revealed) { revealed = true; draw(); } }
    else if (e.key === 'ArrowRight') move(1);
    else if (e.key === 'ArrowLeft') move(-1);
    else if (revealed && (e.key === 'k' || e.key === 'K')) mark(true);
    else if (revealed && (e.key === 'a' || e.key === 'A')) mark(false);
  };
  draw();
}
let keyHandler = null;
document.addEventListener('keydown', e => { if (current && current.name === 'interview' && keyHandler) keyHandler(e); });

function qaCard(q) {
  const k = progress.known(q.id);
  return h('details', { class: 'qa' },
    h('summary', {}, h('span', { class: `lvl ${q.level}` }, q.level), h('span', { class: 'qt', html: renderFragment(q.q, q.path, true).innerHTML }),
      h('span', { class: 'hint' }, `${q.module}${k === true ? ' · ✓' : ''}`)),
    h('div', { class: 'qa-body' }, renderFragment(q.a, q.path), h('p', {}, h('a', { href: `#/read/${q.path}@interview-questions` }, `From module ${q.module}: ${q.moduleTitle}`))));
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- glossary ----------
async function renderGlossary(params) {
  document.title = `Glossary · ${SITE}`;
  const page = h('div', { class: 'page' });
  main.replaceChildren(page);
  let terms;
  try { terms = (await fetchJSON(SITE_ROOT + 'glossary.json')).terms; } catch (e) { page.append(h('div', { class: 'err-page' }, e.message)); return; }
  const input = h('input', { class: 'side-search', type: 'search', placeholder: `Search ${terms.length} terms…`, value: params.q || '', style: { maxWidth: '420px' }, 'aria-label': 'Search the glossary' });
  const az = h('div', { class: 'az' });
  const list = h('div', { class: 'terms' });
  page.append(h('h1', { style: { margin: '0 0 4px' } }, 'Glossary'),
    h('p', { class: 'muted', style: { margin: '0 0 12px' } }, 'Every technical word in the course, in plain language. The number shows the module that teaches it.'),
    input, az, list);
  const letterOf = t => { const c = t.replace(/^[^A-Za-z0-9]+/, '')[0] || '#'; return /[A-Za-z]/.test(c) ? c.toUpperCase() : '#'; };
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    const hits = terms.filter(t => !q || t.term.toLowerCase().includes(q) || t.def.toLowerCase().includes(q));
    list.replaceChildren();
    const letters = new Set();
    let last = null;
    for (const t of hits) {
      const L = letterOf(t.term);
      if (L !== last) { last = L; letters.add(L); list.append(h('div', { class: 'letter', id: `letter-${L}` }, L)); }
      const tags = t.tag.split(/[;,]/).map(s => s.trim()).filter(Boolean).map(s => {
        const num = (s.match(/(\d+\.\d+)/) || [])[1];
        const m = num && moduleByNum(num);
        return m ? h('a', { class: 'chip', href: `#/read/${m.path}` }, `${s} · ${m.title}`) : h('span', { class: 'chip' }, s);
      });
      list.append(h('div', { class: 'term' },
        h('div', { class: 'tn', html: renderFragment(t.term, 'GLOSSARY.md', true).innerHTML }),
        h('div', { class: 'td', html: renderFragment(t.def, 'GLOSSARY.md', true).innerHTML }),
        h('div', { class: 'tt' }, tags)));
    }
    if (!hits.length) list.append(h('div', { class: 'empty' }, 'No term matches. Try the full-text search in the top bar.'));
    az.replaceChildren(...['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L => h('a', { class: letters.has(L) ? '' : 'off', href: '#', onclick: e => { e.preventDefault(); document.getElementById(`letter-${L}`)?.scrollIntoView({ block: 'start' }); } }, L)));
  };
  input.addEventListener('input', draw);
  draw();
  input.focus();
}

// ---------- full-text search ----------
let index = null;
async function buildIndex() {
  if (index) return index;
  const docs = [...written().map(m => ({ path: m.path, title: `${m.num} ${m.title}` })), ...manifest.pages.map(p => ({ path: p.path, title: p.name }))];
  index = [];
  await Promise.all(docs.map(async d => {
    let md;
    try { md = await fetchText(CONTENT_ROOT + d.path); } catch (e) { return; }
    const slug = slugger();
    let sec = { path: d.path, doc: d.title, heading: '', id: '', text: [] };
    const push = () => { if (sec.text.length) index.push(Object.assign(sec, { text: sec.text.join('\n') })); };
    let fence = false;
    for (const line of md.split(/\r?\n/)) {
      if (/^```/.test(line)) fence = !fence;
      const hm = !fence && line.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const plain = hm[2].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`_]/g, '').trim();
        push();
        sec = { path: d.path, doc: d.title, heading: plain, id: slug(plain), text: [] };
      } else sec.text.push(line);
    }
    push();
  }));
  return index;
}

async function renderSearch(params) {
  const q = (params.q || '').trim();
  document.title = `Search: ${q} · ${SITE}`;
  document.getElementById('top-search-q').value = q;
  const page = h('div', { class: 'page' });
  const out = h('div', { class: 'results' }, h('div', { class: 'loading' }, 'Searching…'));
  page.append(h('h1', { style: { margin: '0 0 4px' } }, `Search: “${q}”`), out);
  main.replaceChildren(page);
  const idx = await buildIndex();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) { out.replaceChildren(h('div', { class: 'empty' }, 'Type something in the search box.')); return; }
  const hits = [];
  for (const s of idx) {
    const hay = (s.heading + '\n' + s.text).toLowerCase();
    if (!terms.every(t => hay.includes(t))) continue;
    const score = terms.reduce((n, t) => n + hay.split(t).length - 1 + (s.heading.toLowerCase().includes(t) ? 5 : 0), 0);
    hits.push({ s, score });
  }
  hits.sort((a, b) => b.score - a.score);
  out.replaceChildren(h('p', { class: 'muted' }, `${hits.length} section${hits.length === 1 ? '' : 's'} found`));
  const re = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  for (const { s } of hits.slice(0, 80)) {
    const plain = s.text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`#|>]/g, ' ').replace(/\s+/g, ' ');
    const at = Math.max(0, plain.toLowerCase().indexOf(terms[0]) - 90);
    const snip = (at > 0 ? '…' : '') + plain.slice(at, at + 260) + '…';
    out.append(h('a', { class: 'result', href: `#/read/${s.path}${s.id ? '@' + s.id : ''}` },
      h('div', { class: 'where' }, s.doc + (s.heading ? ` › ${s.heading}` : '')),
      h('div', { class: 'snip', html: esc(snip).replace(re, '<mark>$1</mark>') })));
  }
  if (!hits.length) out.append(h('div', { class: 'empty' }, 'Nothing found. Try fewer or shorter words, or the glossary.'));
}

// ---------- router ----------
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [p, query = ''] = raw.split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  if (!p) return { name: 'home', params };
  if (p.startsWith('read/')) {
    const rest = decodeURIComponent(p.slice(5));
    const at = rest.indexOf('@');
    return { name: 'read', path: at >= 0 ? rest.slice(0, at) : rest, anchor: at >= 0 ? rest.slice(at + 1) : '', params };
  }
  if (['interview', 'glossary', 'search'].includes(p)) return { name: p, params };
  if (current && current.name === 'read') return Object.assign({}, current, { anchor: decodeURIComponent(raw) }); // a plain #anchor
  return { name: 'home', params };
}

async function route() {
  const prev = current;
  const r = parseHash();
  current = r;
  document.body.classList.remove('side-open');
  setNav(r.name, r.path);
  if (r.name === 'read' && prev && prev.name === 'read' && prev.path === r.path) { scrollToAnchor(r.anchor); return; }
  renderSidebar();
  if (r.name === 'home') return renderHome();
  if (r.name === 'read') return renderRead(r.path, r.anchor);
  if (r.name === 'interview') return renderInterview(r.params);
  if (r.name === 'glossary') return renderGlossary(r.params);
  if (r.name === 'search') return renderSearch(r.params);
}

progress.onChange(() => { if (current) renderSidebar(); });

(async function start() {
  try {
    manifest = await fetchJSON(SITE_ROOT + 'manifest.json');
  } catch (e) {
    main.innerHTML = `<div class="page"><div class="err-page">Could not load the course manifest (${esc(e.message)}). If you are running it locally, serve the repository root (not site/) and open /site/.</div></div>`;
    return;
  }
  window.addEventListener('hashchange', route);
  route();
})();
