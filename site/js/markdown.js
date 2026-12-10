// Markdown rendering for course pages: GitHub-style heading ids, highlighted code with a copy button,
// links rewritten for the site, and the module template's special sections (one-liner, interview cards, revision).
import { Marked } from 'https://cdn.jsdelivr.net/npm/marked@18.1.1/lib/marked.esm.js';
import DOMPurify from 'https://cdn.jsdelivr.net/npm/dompurify@3.4.17/dist/purify.es.mjs';
import { h, esc, slugger, fetchText, copyText, toast, CONTENT_ROOT, COURSE_REPO, PROJECT_DIR, PROJECT_REPO, PROJECT_BRANCH } from './util.js';

const LANG_ALIAS = { 'c++': 'cpp', sh: 'bash', shell: 'bash', ps: 'powershell', ps1: 'powershell', ts: 'typescript', js: 'javascript', txt: 'plaintext', text: 'plaintext' };
const BOX = /[─│┌┐└┘├┤┬┴┼▶►▼◄═║╔╗╚╝]/;

function decode(html) { const t = document.createElement('textarea'); t.innerHTML = html; return t.value; }

function makeMarked(headings) {
  const slug = slugger();
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const text = decode(inner.replace(/<[^>]+>/g, ''));
        const id = slug(text);
        headings.push({ id, text, depth });
        return `<h${depth} id="${esc(id)}">${inner}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const raw = (lang || '').trim().split(/\s+/)[0].toLowerCase();
        const l = LANG_ALIAS[raw] || raw;
        const hl = window.hljs;
        let body = esc(text);
        if (l && l !== 'plaintext' && hl && hl.getLanguage(l)) {
          try { body = hl.highlight(text, { language: l, ignoreIllegals: true }).value; } catch (e) { /* keep plain */ }
        }
        const diagram = (!l || l === 'plaintext') && BOX.test(text);
        return `<div class="codebox">${raw ? `<span class="lang">${esc(raw)}</span>` : ''}<button class="copy" type="button">Copy</button>` +
          `<pre${diagram ? ' class="diagram"' : ''}><code class="hljs${l ? ' language-' + esc(l) : ''}">${body}</code></pre></div>\n`;
      },
    },
  });
  return marked;
}

const clean = html => DOMPurify.sanitize(html, { ADD_ATTR: ['target'] });

// Resolve a link written for GitHub (relative to the Markdown file) into a link that works on the site.
export function resolveLink(href, docPath) {
  if (!href) return null;
  if (/^(mailto:|tel:)/i.test(href)) return { url: href, kind: 'external' };
  if (href.startsWith('#')) return { url: `#/read/${docPath}@${decodeURIComponent(href.slice(1))}`, kind: 'anchor' };
  const base = 'https://course.invalid/root/' + docPath;
  let u;
  try { u = new URL(href, base); } catch (e) { return null; }
  if (u.origin !== 'https://course.invalid') return { url: href, kind: 'external' };
  const p = decodeURIComponent(u.pathname);
  const anchor = u.hash ? u.hash.slice(1) : '';
  if (p.startsWith('/root/')) {
    const rel = p.slice('/root/'.length);
    if (rel.endsWith('.md')) return { url: `#/read/${rel}${anchor ? '@' + anchor : ''}`, kind: 'doc' };
    return { url: `${COURSE_REPO}/${rel === '' || rel.endsWith('/') ? 'tree' : 'blob'}/main/${rel}${u.hash}`, kind: 'external' };
  }
  if (p.startsWith('/' + PROJECT_DIR)) {
    const rest = p.slice(PROJECT_DIR.length + 2);
    const url = rest ? `${PROJECT_REPO}/blob/${PROJECT_BRANCH}/${rest}${u.hash}` : `${PROJECT_REPO}/tree/${PROJECT_BRANCH}`;
    return { url, kind: 'project' };
  }
  return { url: href, kind: 'external' };
}

function fixLinks(root, docPath) {
  root.querySelectorAll('a[href]').forEach(a => {
    const r = resolveLink(a.getAttribute('href'), docPath);
    if (!r) return;
    a.setAttribute('href', r.url);
    if (r.kind === 'project') {
      a.classList.add('src-link');
      a.target = '_blank'; a.rel = 'noopener';
      a.title = 'Opens the project source on GitHub (private repository: visible when you are signed in with access)';
    } else if (r.kind === 'external') {
      a.classList.add('ext');
      a.target = '_blank'; a.rel = 'noopener';
    }
  });
}

function enhance(root) {
  root.querySelectorAll('table').forEach(t => { const w = h('div', { class: 'table-wrap' }); t.replaceWith(w); w.append(t); });
  root.querySelectorAll('.codebox .copy').forEach(b => b.addEventListener('click', async () => {
    const ok = await copyText(b.parentElement.querySelector('code').textContent);
    toast(ok ? 'Copied' : 'Copy failed');
  }));
}

// The module template's sections get their own look.
function decorateSections(root) {
  for (const h2 of root.querySelectorAll('h2')) {
    const t = h2.textContent.trim();
    const next = h2.nextElementSibling;
    const lvl = t.match(/^Level (\d):\s*/);
    if (lvl && h2.firstChild && h2.firstChild.nodeType === 3) {
      h2.firstChild.textContent = h2.firstChild.textContent.replace(/^Level \d:\s*/, '');
      h2.prepend(h('span', { class: `badge l${lvl[1]}` }, `Level ${lvl[1]}`));
    }
    if (/^In one line/i.test(t) && next && next.tagName === 'P') next.classList.add('callout');
    if (/^Say it in 30 seconds/i.test(t) && next && (next.tagName === 'P' || next.tagName === 'BLOCKQUOTE')) next.classList.add('speech');
    if (/^Revision/i.test(t) && next && /^(OL|UL)$/.test(next.tagName)) next.classList.add('revision-card');
    if (/^Interview questions/i.test(t)) interviewCards(h2);
  }
}

const Q_RE = /^(\d+)\.\s*\[(Junior|Mid|Senior|Architect)\]\s*/;
function interviewCards(h2) {
  let el = h2.nextElementSibling;
  let body = null;
  while (el && el.tagName !== 'H2') {
    const next = el.nextElementSibling;
    const strong = el.tagName === 'P' && el.firstElementChild && el.firstElementChild.tagName === 'STRONG' && el.firstChild === el.firstElementChild ? el.firstElementChild : null;
    const m = strong && strong.textContent.match(Q_RE);
    if (m) {
      const qHtml = strong.innerHTML.replace(/^\s*\d+\.\s*\[\w+\]\s*/, '');
      body = h('div', { class: 'qa-body' });
      const card = h('details', { class: 'qa' },
        h('summary', {}, h('span', { class: 'qn' }, `${m[1]}.`), h('span', { class: `lvl ${m[2]}` }, m[2]), h('span', { class: 'qt', html: qHtml }), h('span', { class: 'hint' }, 'Answer it first, then click')),
        body);
      el.replaceWith(card);
    } else if (el.tagName === 'HR') {
      body = null;
    } else if (body) {
      body.append(el);
    }
    el = next;
  }
}

// Render a whole course document into `container`. Returns its title, headings and word count.
export async function renderDoc(path, container) {
  const md = await fetchText(CONTENT_ROOT + path);
  const headings = [];
  const html = makeMarked(headings).parse(md);
  container.innerHTML = clean(html);
  fixLinks(container, path);
  enhance(container);
  decorateSections(container);
  const h1 = headings.find(x => x.depth === 1);
  return { md, title: h1 ? h1.text : path, headings, words: md.split(/\s+/).length };
}

// Render a Markdown fragment (an interview answer, a glossary definition) whose links are relative to docPath.
export function renderFragment(md, docPath, inline = false) {
  const marked = makeMarked([]);
  const el = h('div', { class: 'md' });
  el.innerHTML = clean(inline ? marked.parseInline(md) : marked.parse(md));
  fixLinks(el, docPath);
  enhance(el);
  return el;
}
