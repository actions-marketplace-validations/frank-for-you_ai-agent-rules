#!/usr/bin/env node
// Samples public AGENTS.md / CLAUDE.md / .cursorrules files via GitHub code search and scores them
// with tools/audit.js. Output (research/raw-aggregate.json) holds NO repo names, URLs or contents:
// per file only type, bytes, lines, score and per-rule pass/fail. Dedup state lives in /tmp.
// Usage: GH_TOKEN=... node research/collect.js [target=400]
'use strict';
const fs = require('fs');
const path = require('path');
const { audit } = require('../tools/audit.js');

const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) { console.error('GH_TOKEN required'); process.exit(2); }
const TARGET = Number(process.argv[2]) || 400;
const MAX_BYTES = 200 * 1024;
const OUT = path.join(__dirname, 'raw-aggregate.json');
const CACHE = '/tmp/agents-md-study-cache.json'; // seen ids only; never committed
const H = { Authorization: 'Bearer ' + TOKEN, 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'frank-agents-md-study' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let lastSearch = 0;

async function gh(url, accept, search) {
  for (let attempt = 0; attempt < 6; attempt++) {
    if (search) { const w = 7500 - (Date.now() - lastSearch); if (w > 0) await sleep(w); lastSearch = Date.now(); }
    let res;
    try { res = await fetch(url, { headers: Object.assign({ Accept: accept || 'application/vnd.github+json' }, H) }); }
    catch (e) { await sleep(5000 * (attempt + 1)); continue; }
    if (res.ok) return res;
    if (res.status === 403 || res.status === 429) {
      const ra = Number(res.headers.get('retry-after'));
      const rem = res.headers.get('x-ratelimit-remaining');
      const reset = Number(res.headers.get('x-ratelimit-reset'));
      let wait = ra ? ra * 1000 : (rem === '0' && reset ? reset * 1000 - Date.now() + 2000 : 60000 * (attempt + 1));
      wait = Math.min(Math.max(wait, 5000), 15 * 60000);
      console.log('rate limited (' + res.status + '), waiting ' + Math.round(wait / 1000) + 's');
      await sleep(wait); continue;
    }
    if (res.status === 404 || res.status === 422 || res.status === 451) return null;
    await sleep(5000 * (attempt + 1));
  }
  return null;
}

const TYPES = [
  { type: 'AGENTS.md', q: 'filename:AGENTS.md' },
  { type: 'CLAUDE.md', q: 'filename:CLAUDE.md' },
  { type: '.cursorrules', q: 'filename:.cursorrules' }
];
const VARIANTS = ['', 'language:Markdown', 'language:TypeScript', 'language:Python', 'language:JavaScript', 'language:Go', 'language:Rust',
  'size:<400', 'size:400..1000', 'size:1000..2500', 'size:2500..6000', 'size:6000..20000', 'size:>20000'];

function agg(files) { return files; }
function save(files, note) { fs.writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString(), note, files }, null, 1)); }

(async () => {
  const seen = new Set(), seenRepoType = new Set(), files = [];
  const perType = {}; TYPES.forEach(t => perType[t.type] = 0);
  const quota = Math.ceil(TARGET / TYPES.length) + 20;
  const stats = { searches: 0, candidates: 0, skippedBig: 0, skippedDup: 0, fetchFail: 0 };
  for (const v of VARIANTS) {
    for (const t of TYPES) {
      if (files.length >= TARGET) break;
      if (perType[t.type] >= quota) continue;
      for (let page = 1; page <= 5; page++) {
        if (perType[t.type] >= quota) break;
        const q = encodeURIComponent(t.q + (v ? ' ' + v : ''));
        const res = await gh('https://api.github.com/search/code?q=' + q + '&per_page=100&page=' + page, null, true);
        stats.searches++;
        if (!res) break;
        const data = await res.json();
        const items = data.items || [];
        console.log(t.type + ' [' + v + '] p' + page + ': ' + items.length + ' items; collected ' + files.length);
        for (const it of items) {
          stats.candidates++;
          if (it.name.toLowerCase() !== t.type.toLowerCase()) continue;
          const rt = it.repository.full_name + '|' + t.type;
          if (seen.has(it.sha) || seenRepoType.has(rt)) { stats.skippedDup++; continue; } // identical blob or same repo already sampled
          seen.add(it.sha); seenRepoType.add(rt);
          const raw = await gh(it.url, 'application/vnd.github.raw');
          if (!raw) { stats.fetchFail++; continue; }
          const buf = Buffer.from(await raw.arrayBuffer());
          if (buf.length > MAX_BYTES) { stats.skippedBig++; continue; }
          const text = buf.toString('utf8');
          const a = audit(text);
          const rules = {}; a.results.forEach(r => rules[r.id] = r.ok);
          files.push({ type: t.type, bytes: buf.length, lines: text.split('\n').length, score: a.score, hardFail: a.hardFail, rules });
          perType[t.type]++;
          if (perType[t.type] >= quota || files.length >= TARGET) break;
        }
        save(files, stats);
        if (items.length < 100) break;
      }
    }
  }
  save(files, stats);
  fs.writeFileSync(CACHE, JSON.stringify([...seen]));
  console.log('DONE n=' + files.length + ' ' + JSON.stringify(stats) + ' perType=' + JSON.stringify(perType));
})();
