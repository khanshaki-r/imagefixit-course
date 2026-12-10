// Small shared helpers: DOM building, storage, progress, fetching, slugs.

// Where the site is served from, and where the course Markdown lives (the repository root, one level up).
export const SITE_ROOT = new URL('../', import.meta.url).href;
export const CONTENT_ROOT = new URL('../../', import.meta.url).href;

// The course repository (public site source) and the project it teaches (a private repository).
export const COURSE_REPO = 'https://github.com/khanshaki-r/imagefixit-course';
export const PROJECT_DIR = 'ImageConverter-claude-image-pdf-conversion-research-ifg6fu';
export const PROJECT_REPO = 'https://github.com/khanshaki-r/ImageConverter';
export const PROJECT_BRANCH = 'claude/image-pdf-conversion-research-ifg6fu';

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export const store = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ } },
};

// Progress: modules marked complete, interview questions known, last page read.
const PROG = 'ifx.progress';
const listeners = [];
function prog() { return Object.assign({ modules: {}, known: {}, last: null }, store.get(PROG, {})); }
function save(p) { store.set(PROG, p); listeners.forEach(fn => fn()); }
export const progress = {
  all: prog,
  onChange(fn) { listeners.push(fn); },
  moduleDone: path => !!prog().modules[path],
  setModule(path, done) { const p = prog(); if (done) p.modules[path] = Date.now(); else delete p.modules[path]; save(p); },
  known: id => prog().known[id],
  setKnown(id, v) { const p = prog(); p.known[id] = v; save(p); },
  resetKnown() { const p = prog(); p.known = {}; save(p); },
  setLast(path) { const p = prog(); p.last = path; store.set(PROG, p); },
};

export function toast(msg, ms = 2000) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), ms);
}

const cache = new Map();
export async function fetchText(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(`${r.status} ${r.statusText}`); return r.text(); });
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
}
export async function fetchJSON(url) { return JSON.parse(await fetchText(url)); }

// GitHub-compatible heading ids, so links like file.md#level-2-working-engineer work on the site and on GitHub.
export function slugger() {
  const seen = {};
  return text => {
    let s = String(text).toLowerCase().trim().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-');
    if (seen[s] !== undefined) { seen[s]++; s = `${s}-${seen[s]}`; } else seen[s] = 0;
    return s;
  };
}

export function isDark() {
  const t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
}
