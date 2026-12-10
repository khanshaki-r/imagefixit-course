#!/usr/bin/env node
// Builds the data files the course website reads, from the Markdown in the repository:
//   site/manifest.json   phases and modules (written and planned), from README.md's syllabus tables
//   site/interview.json  every interview question and model answer, from each module's "Interview questions"
//   site/glossary.json   every glossary entry, from GLOSSARY.md
// Run from anywhere:  node site/tools/build-manifest.mjs
// The GitHub Pages workflow runs it on every push, so new modules appear on the site automatically.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const site = join(root, 'site');
const read = p => readFileSync(join(root, p), 'utf8');
const problems = [];

// ---------- phases and modules, from the README syllabus ----------
const readme = read('README.md');
const phases = [];
let cur = null;
for (const line of readme.split(/\r?\n/)) {
  const ph = line.match(/^###\s+Phase\s+(\d+):\s*(.+)$/);
  if (ph) {
    const full = ph[2].trim();
    const note = (full.match(/\(([^)]*)\)\s*$/) || [])[1] || '';
    cur = { num: +ph[1], title: full.replace(/\s*\([^)]*\)\s*$/, ''), note, modules: [] };
    phases.push(cur);
    continue;
  }
  if (/^##\s/.test(line)) cur = null;
  if (!cur) continue;
  const row = line.match(/^\|\s*(\d+\.\d+)\s*\|\s*(.+?)\s*\|\s*(✅|⬜)\s*\|\s*$/);
  if (!row) continue;
  const [, num, cell, mark] = row;
  const link = cell.match(/^\[(.+?)\]\(([^)]+)\)(.*)$/);
  const title = (link ? link[1] + link[3] : cell).replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const path = link ? link[2] : null;
  const m = { num, title, path, written: mark === '✅' && !!path };
  if (m.written) {
    if (!existsSync(join(root, path))) { problems.push(`README links ${path}, which does not exist`); m.written = false; m.path = null; }
    else {
      const text = read(path);
      m.words = text.split(/\s+/).length;
      m.oneLine = oneLine(text);
    }
  }
  cur.modules.push(m);
}

function oneLine(text) {
  const s = text.match(/##\s+In one line\s*\n+([\s\S]*?)(?:\n---|\n## )/);
  if (!s) return '';
  return s[1].trim().replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
}

// ---------- interview questions ----------
const questions = [];
for (const p of phases) for (const m of p.modules) {
  if (!m.written) continue;
  const text = read(m.path);
  const sec = text.match(/\n##\s+Interview questions[^\n]*\n([\s\S]*?)(?=\n## |$)/);
  if (!sec) { problems.push(`${m.path}: no "Interview questions" section`); continue; }
  const body = sec[1];
  const re = /^\*\*(\d+)\.\s*\[(Junior|Mid|Senior|Architect)\]\s*([\s\S]+?)\*\*\s*$/gm;
  const hits = [...body.matchAll(re)];
  hits.forEach((q, i) => {
    const end = i + 1 < hits.length ? hits[i + 1].index : body.length;
    const answer = body.slice(q.index + q[0].length, end).replace(/\n-{3,}\s*$/, '').trim();
    questions.push({ id: `${m.num}-${q[1]}`, module: m.num, moduleTitle: m.title, path: m.path, n: +q[1], level: q[2], q: q[3].trim(), a: answer });
  });
  m.questions = hits.length;
}

// ---------- glossary ----------
const glossary = [];
if (existsSync(join(root, 'GLOSSARY.md'))) {
  for (const g of read('GLOSSARY.md').matchAll(/^\*\*(.+?)\*\*\s+—\s+([\s\S]+?)\s*\[([^\]]+)\]\s*$/gm)) {
    glossary.push({ term: g[1], def: g[2].trim(), tag: g[3].trim() });
  }
}

// ---------- bugs ----------
const bugs = existsSync(join(root, 'BUGS_FOUND.md'))
  ? [...read('BUGS_FOUND.md').matchAll(/^##\s+\d+\.\s+(.+?)\s+\(([^,)]+)/gm)].map(b => ({ title: b[1], severity: b[2] }))
  : [];

const pages = [
  { path: 'README.md', name: 'Syllabus' },
  { path: 'GLOSSARY.md', name: 'Glossary (full text)' },
  { path: 'BUGS_FOUND.md', name: 'Bugs found in the project' },
  { path: 'PROGRESS.md', name: 'Progress notes' },
].filter(p => existsSync(join(root, p.path)));

const all = phases.flatMap(p => p.modules);
const manifest = {
  generated: new Date().toISOString(),
  phases,
  pages,
  bugs,
  stats: { modules: all.length, written: all.filter(m => m.written).length, questions: questions.length, glossary: glossary.length, bugs: bugs.length },
};
writeFileSync(join(site, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
writeFileSync(join(site, 'interview.json'), JSON.stringify({ generated: manifest.generated, questions }, null, 1) + '\n');
writeFileSync(join(site, 'glossary.json'), JSON.stringify({ generated: manifest.generated, terms: glossary }, null, 1) + '\n');

const s = manifest.stats;
console.log(`manifest: ${phases.length} phases, ${s.written}/${s.modules} modules written, ${s.questions} interview questions, ${s.glossary} glossary terms, ${s.bugs} bugs`);
if (problems.length) { console.error('Problems:\n  ' + problems.join('\n  ')); process.exit(1); }
