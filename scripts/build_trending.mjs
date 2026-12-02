#!/usr/bin/env node
// scripts/build_trending.mjs — Build js/trending.json from D1 export (or live /api/play-stats) + GSC prior.
// Usage: node scripts/build_trending.mjs [--stats <play-stats.json>] [--out js/trending.json] [--games js/games-data.js] [--now <iso>]
// score = 0.5*log1p(plays_7d) + 0.3*log1p(uniq_7d) + 0.2*trend(plays_24h / (plays_7d/7))  [trend clamped 0..3]
// Cold start: GSC 30d clicks as prior (log1p), decaying linearly to 0 over 7 days from LAUNCH_DAY.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
const OUT = arg('--out', 'js/trending.json');
const GAMES = arg('--games', 'js/games-data.js');
const STATS = arg('--stats', '');
const LAUNCH_DAY = '2026-12-02'; // prior decay anchor
const NOW = new Date(arg('--now', new Date().toISOString()));

// --- GSC 30d prior (scripts/daily_seo_2026-12-01.md "Top landing (30d)") ---
const GSC_PRIOR = { '2048': 906, 'tetris': 377, 'snake': 347, 'magic-sort': 280, 'chess': 259, 'wordle': 255, 'bus-traffic-fever': 232, 'antistress': 213 };
// Map legacy slugs to the current premium games (old URLs 301 → these).
const PRIOR_ALIAS = {}; // games-data slugs are already 2048 / tetris / magic-sort

export function scoreOf(plays7, uniq7, plays24) {
  const avg = plays7 / 7;
  const trendRaw = avg > 0 ? plays24 / avg : (plays24 > 0 ? 3 : 0);
  const trend = Math.max(0, Math.min(3, trendRaw));
  return { score: +(0.5 * Math.log1p(plays7) + 0.3 * Math.log1p(uniq7) + 0.2 * trend).toFixed(4), trend: +trend.toFixed(3) };
}
export function priorDecay(clicks, now = NOW) {
  const age = (now - new Date(LAUNCH_DAY + 'T00:00:00Z')) / 86400000;
  const k = Math.max(0, 1 - age / 7);           // linear decay over 7 days
  return +(Math.log1p(clicks) * k).toFixed(4);
}

if (isMain) {
  // --- games list ---
  const src = readFileSync(GAMES, 'utf8');
  const G = new Function(src + ';return GAMES;')();
  const slugs = G.map(g => g.url.replace(/\//g, ''));
  // --- stats ---
  let rows = [];
  if (STATS && existsSync(STATS)) { const d = JSON.parse(readFileSync(STATS, 'utf8')); rows = d.rows || d; }
  const agg = {};
  for (const r of rows) {
    const age = (NOW - new Date(r.day + 'T00:00:00Z')) / 86400000;
    if (age < 0 || age >= 7) continue;
    const s = agg[r.slug] || (agg[r.slug] = { plays7: 0, uniq7: 0, plays24: 0 });
    s.plays7 += r.plays; s.uniq7 += r.uniq_sessions; if (age < 1) s.plays24 += r.plays;
  }
  const items = slugs.map(slug => {
    const s = agg[slug] || { plays7: 0, uniq7: 0, plays24: 0 };
    const { score, trend } = scoreOf(s.plays7, s.uniq7, s.plays24);
    const priorKey = Object.entries(PRIOR_ALIAS).find(([k, v]) => v === slug)?.[0] ?? (GSC_PRIOR[slug] !== undefined ? slug : null);
    const prior = priorKey ? priorDecay(GSC_PRIOR[priorKey]) : 0;
    // Cold-start floor for games without any data: tiny deterministic hash so ordering is stable but not alphabetical,
    // and hot-badge = score > COLD_FLOOR (so only real-data/prior games get "Hot").
    let h = 0; for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const cold = s.plays7 === 0 && !prior ? +((h % 1000) / 1000 * 0.01).toFixed(4) : 0; // 0..0.01
    return { slug, plays_7d: s.plays7, uniq_7d: s.uniq7, plays_24h: s.plays24, trend, prior, cold, score: +(score + prior + cold).toFixed(4) };
  });
  items.sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
  const out = {
    generated_at: NOW.toISOString(), launch_day: LAUNCH_DAY, days: 7, source: STATS ? 'd1' : 'cold-start-gsc',
    formula: '0.5*log1p(plays_7d)+0.3*log1p(uniq_7d)+0.2*trend(plays_24h/(plays_7d/7)) + prior(GSC 30d, 7d linear decay)',
    top: items.slice(0, 20).map(i => i.slug),
    hero: items.slice(0, 7).map(i => i.slug),
    hot: items.filter(i => i.score > 0.011).map(i => i.slug),
    new: G.filter(g => g.isNew).map(g => g.url.replace(/\//g, '')),
    items,
  };
  writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(`trending.json: ${items.length} items | source=${out.source} | hero[0..2]=${out.hero.slice(0, 3)} | has2048=${out.hero.includes('2048-nebula')} hasTetris=${out.hero.includes('tetris-neon-stack')}`);
}
