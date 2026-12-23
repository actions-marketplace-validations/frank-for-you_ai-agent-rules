#!/usr/bin/env node
// raw-aggregate.json -> results.json (aggregates only)
'use strict';
const fs = require('fs'), path = require('path');
const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw-aggregate.json'), 'utf8'));
const F = raw.files, n = F.length;
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); const i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const r1 = x => Math.round(x * 10) / 10;
const stats = a => a.length ? { n: a.length, mean: r1(mean(a)), median: q(a, .5), q1: q(a, .25), q3: q(a, .75), min: Math.min(...a), max: Math.max(...a) } : null;
const pct = (k, d) => d ? r1(100 * k / d) : 0;
const ruleIds = Object.keys(F[0].rules);
const byType = {}; F.forEach(f => (byType[f.type] = byType[f.type] || []).push(f));
const hist = {}; for (let b = 0; b <= 100; b += 10) hist[b === 100 ? '100' : b + '-' + (b + 9)] = 0;
F.forEach(f => hist[f.score === 100 ? '100' : Math.floor(f.score / 10) * 10 + '-' + (Math.floor(f.score / 10) * 10 + 9)]++);
const rulePass = fs2 => { const o = {}; ruleIds.forEach(id => o[id] = pct(fs2.filter(f => f.rules[id]).length, fs2.length)); return o; };
// Spearman correlation of bytes vs score
const rank = a => { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2; i = j + 1; } return r; };
const pear = (x, y) => { const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; c += (y[i] - my) ** 2; }); return a / Math.sqrt(b * c); };
const sizeBuckets = [['<500 B', 0, 500], ['500 B-2 KB', 500, 2048], ['2-5 KB', 2048, 5120], ['5-10 KB', 5120, 10240], ['10 KB+', 10240, Infinity]];
const sizeVsScore = sizeBuckets.map(([label, lo, hi]) => { const g = F.filter(f => f.bytes >= lo && f.bytes < hi); return { bucket: label, n: g.length, medianScore: g.length ? q(g.map(f => f.score), .5) : null, meanScore: g.length ? r1(mean(g.map(f => f.score))) : null }; });
const nonZero = F.filter(f => f.score > 0).length;
const ruleCount = F.map(f => ruleIds.filter(id => f.rules[id]).length);
const rcDist = {}; ruleCount.forEach(c => rcDist[c] = (rcDist[c] || 0) + 1);
const top = F.filter(f => f.score >= 50), rest = F.filter(f => f.score < 50);
const res = {
  generated: new Date().toISOString().slice(0, 10), n,
  byType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, v.length])),
  score: stats(F.map(f => f.score)),
  scoreByType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, stats(v.map(f => f.score))])),
  histogram: hist,
  pctScoreAtLeast50: pct(top.length, n), pctScoreAtLeast75: pct(F.filter(f => f.score >= 75).length, n), pctScoreBelow25OrLess: pct(F.filter(f => f.score <= 25).length, n),
  pctPassingRule: rulePass(F),
  pctPassingRuleByType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, rulePass(v)])),
  rulesPassedCountDistribution: rcDist,
  pctPassingZeroOrOneRules: pct(ruleCount.filter(c => c <= 1).length, n),
  sizeBytes: stats(F.map(f => f.bytes)), lines: stats(F.map(f => f.lines)),
  medianBytesByType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, q(v.map(f => f.bytes), .5)])),
  withSecretLikeStrings: F.filter(f => f.hardFail).length, pctWithSecretLikeStrings: pct(F.filter(f => f.hardFail).length, n),
  sizeVsScore: { pearsonLogBytes: r1(pear(F.map(f => Math.log(f.bytes + 1)), F.map(f => f.score)) * 100) / 100, spearmanBytes: Math.round(pear(rank(F.map(f => f.bytes)), rank(F.map(f => f.score))) * 100) / 100, buckets: sizeVsScore },
  topGroup: { definition: 'score >= 50', n: top.length, medianBytes: top.length ? q(top.map(f => f.bytes), .5) : null, medianLines: top.length ? q(top.map(f => f.lines), .5) : null, pctPassingRule: top.length ? rulePass(top) : null },
  restGroup: { definition: 'score < 50', n: rest.length, medianBytes: rest.length ? q(rest.map(f => f.bytes), .5) : null, medianLines: rest.length ? q(rest.map(f => f.lines), .5) : null, pctPassingRule: rest.length ? rulePass(rest) : null },
  collection: raw.note
};
fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(res, null, 2));
console.log(JSON.stringify(res, null, 1));
