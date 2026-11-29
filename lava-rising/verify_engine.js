#!/usr/bin/env node
/* lava-rising verifier — B/A-type climber: challenge level 1 via REAL arrow keys.
 * window.selectLevel(0) (the level button's own handler); the player auto-bounces on
 * platforms; steering = ArrowLeft/ArrowRight keydown/keyup through the engine's own
 * keys{} force/friction physics; lava rises on the engine loop.
 * Policy: steer toward the nearest safe (non-spiky) platform above the player.
 * PASS: reach >=1 star (30% of L1 targetH — the engine's own passing bar), overScreen
 * shown by the engine, stars persisted, retry path works, boot clean. */
const { bootGame } = require('../_optimization/scripts/harness-lib.js');
const g = bootGame('lava-rising', { viewport: [600, 900], inject: { // H=innerHeight; challenge level plats are baked for a tall viewport — at 640 the player spawns below the bottom row
  anchor: 'window.startEndless=function(){',
  exports: "globalThis.__LV = { state: () => state, vy: () => player.vy, vx: () => player.vx, height: () => heightReached, target: () => (LVLS[currentLvl] ? LVLS[currentLvl].targetH : 0), px: () => player.x, py: () => player.y, plats: () => platforms.filter(p => p.alive !== false).map(p => ({ x: p.x, y: p.y, w: p.w, spiky: p.type === 'spiky', type: p.type })), stars: () => (STARS_DATA[currentLvl] || 0), lvls: () => LVLS.map(l => ({ targetH: l.targetH, diff: l.diff, plats: l.plats.map(q => ({ x: q.x, y: q.y, w: q.w, type: q.type })) })), save: () => ({ stars0: STARS_DATA[0] || 0, unlocked: UNLOCKED }), overActive: () => { const e = document.getElementById('overScreen'); return e && e.classList ? (e.classList.contains('active') ? 1 : 0) : -1; } };",
} });
let pass = 0, fail = 0; const fails = [];
const T = (n, ok, info) => { if (ok) pass++; else { fail++; fails.push(n + (info ? ': ' + info : '')); } };
T('boot-clean', g.loadErrors.length === 0, JSON.stringify((g.loadErrors || [])[0] || '').slice(0, 90));

/* FIX(R1244): BFS WINNABLE gate over ALL 25 challenge levels. Pre-fix px was fully random:
 * independent BFS (bounce apex vs ±80px drift; spiky rows unlandable; moving rows patrol
 * full width) found 0/25 ladders reaching their own targetH and 13 levels stuck at 0px —
 * challenge mode un-unlockable (next level needs stars>=1 = targetH*0.3). The generator now
 * guarantees a reachable chain; this gate fails on any future generator regression.
 * (Provenance: negative control = revert px to rng()*(W-pw) -> this gate exits 1.) */
{
  const LV = g.call('__LV.lvls()') || [];
  const unsolvable = [];
  for (let i = 0; i < LV.length; i++) {
    const apex = 0.95 * (420 + (LV[i].diff || 0) * 20) * (420 + (LV[i].diff || 0) * 20) / 1800;
    const rows = (LV[i].plats || []).filter(q => q.type !== 'spiky');
    if (!rows.length) { unsolvable.push((i + 1) + ':EMPTY'); continue; }
    const idx = new Map(rows.map((q, j) => [q, j]));
    let bottom = rows[0];
    for (const q of rows) if (q.y > bottom.y) bottom = q;
    const seen = new Set([bottom]);
    const q0 = [bottom];
    let minY = bottom.y;
    while (q0.length) {
      const a = q0.pop();
      const aLo = a.type === 'moving' ? 0 : a.x, aHi = a.type === 'moving' ? 600 : a.x + a.w - 28;
      for (const b of rows) {
        if (seen.has(b)) continue;
        const dy = a.y - b.y;
        if (dy < 10 || dy > apex - 6) continue;
        const bLo = b.type === 'moving' ? 0 : b.x, bHi = b.type === 'moving' ? 600 : b.x + b.w - 28;
        if (bLo > aHi + 80 || bHi < aLo - 80) continue;
        seen.add(b); q0.push(b);
        if (b.y < minY) minY = b.y;
      }
    }
    const climb = bottom.y - minY;
    if (climb < LV[i].targetH) unsolvable.push((i + 1) + ':climb=' + Math.round(climb) + '/' + LV[i].targetH);
  }
  T('bfs-solvable-all-levels', LV.length >= 25 && unsolvable.length === 0, 'levels=' + LV.length + ' ' + unsolvable.join(','));
}

g.call('selectLevel(0)');
g.pump(5);
T('level-started', g.call('__LV.state()') === 'game', 'state=' + g.call('__LV.state()'));

const key = (k, t) => g.sandbox.document.dispatch(t || 'keydown', { key: k, preventDefault() {} });
let maxH = 0, guard = 0, deaths = 0;
while (guard++ < 60000) {
  const st = g.call('__LV.state()');
  if (st === 'over') { deaths++; break; }
  if (st !== 'game') { g.pump(3); continue; }
  const p = { x: g.call('__LV.px()'), y: g.call('__LV.py()') };
  const plats = g.call('__LV.plats()') || [];
  const vy = g.call('__LV.vy()') || 0;
  const vx = g.call('__LV.vx()') || 0;
  // Choose target: reachable row above (dy within bounce apex ~105, |dx| within drift budget),
  // else nearest row below to stay alive. Steer by predicted landing x (x + vx*flight).
  let best = null, bd = Infinity;
  {
    for (const q of plats) {
      if (q.spiky) continue;
      const dy = q.y - (p.y + 28);
      if (dy < -105 || dy > -10) continue;
      const flight = (2 * Math.sqrt(Math.max(0, 2 * 900 * 100))) / 900; // ~0.94s round arc
      const predX = p.x + 14 + vx * flight * (vy < 0 ? 0.55 : 1);
      const d = Math.abs(q.x + q.w / 2 - predX);
      if (d > 350) continue;
      if (d < bd) { bd = d; best = q; }
    }
  }
  if (!best) {
    for (const q of plats) {
      if (q.spiky) continue;
      const dy = q.y - (p.y + 28);
      if (dy < -6 || dy > 500) continue;
      const d = Math.abs(q.x + q.w / 2 - (p.x + 14)) + dy * 0.15;
      if (d < bd) { bd = d; best = q; }
    }
  }
  if (best) {
    const flight = vy < 0 ? 0.45 : 0.35;
    const pred = p.x + 14 + vx * flight;
    const cx = best.x + best.w / 2;
    if (pred > cx + 14) { key('ArrowLeft'); key('ArrowRight', 'keyup'); }
    else if (pred < cx - 14) { key('ArrowRight'); key('ArrowLeft', 'keyup'); }
    else { key('ArrowLeft', 'keyup'); key('ArrowRight', 'keyup'); }
  } else { key('ArrowLeft', 'keyup'); key('ArrowRight', 'keyup'); }
  g.pump(4);
  maxH = Math.max(maxH, g.call('__LV.height()') || 0);
}
const target = g.call('__LV.target()') || 1;
// REAL solvability gate: engine's own 1-star bar = 30% of level target height
T('level1-one-star', maxH >= target * 0.3, 'maxH=' + Math.round(maxH) + ' star1_bar=' + Math.round(target * 0.3) + ' target=' + target);
T('natural-death-reached', g.call('__LV.state()') === 'over', 'state=' + g.call('__LV.state()'));
// FIX(R1212 lineage): settle — engine must actually show the result overlay after death
// (harness classList is Set-backed; className is a stale view — use contains()).
T('over-screen-shown', g.call('__LV.overActive()') === 1, 'active=' + g.call('__LV.overActive()'));
// star -> persistence via engine globals: 1 star on L1 must unlock level 2 (challenge ladder).
{
  const sv = g.call('__LV.save()') || {};
  T('stars-unlock-persisted', (sv.stars0 >= 1) && (sv.unlocked >= 2), JSON.stringify(sv));
}

// FIX(R1244): endless smoke — chain-anchored spawner must let the seeker climb >200px.
g.call('startEndless()');
g.pump(5);
{
  let eMax = 0, eg = 0;
  while (eg++ < 4000) {
    if (g.call('__LV.state()') !== 'game') break;
    {
      const p = { x: g.call('__LV.px()'), y: g.call('__LV.py()') };
      const plats = g.call('__LV.plats()') || [];
      const vy = g.call('__LV.vy()') || 0, vx = g.call('__LV.vx()') || 0;
      let best = null, bd = Infinity;
      for (const q of plats) {
        if (q.spiky) continue;
        const dy = q.y - (p.y + 28);
        if (dy < -105 || dy > -10) continue;
        const d = Math.abs(q.x + q.w / 2 - (p.x + 14 + vx * (vy < 0 ? 0.45 : 0.35)));
        if (d < bd) { bd = d; best = q; }
      }
      if (!best) {
        for (const q of plats) {
          if (q.spiky) continue;
          const dy = q.y - (p.y + 28);
          if (dy < -6 || dy > 500) continue;
          const d = Math.abs(q.x + q.w / 2 - (p.x + 14)) + dy * 0.15;
          if (d < bd) { bd = d; best = q; }
        }
      }
      if (best) {
        const pred = p.x + 14 + vx * (vy < 0 ? 0.45 : 0.35);
        const cx = best.x + best.w / 2;
        if (pred > cx + 14) { key('ArrowLeft'); key('ArrowRight', 'keyup'); }
        else if (pred < cx - 14) { key('ArrowRight'); key('ArrowLeft', 'keyup'); }
        else { key('ArrowLeft', 'keyup'); key('ArrowRight', 'keyup'); }
      } else { key('ArrowLeft', 'keyup'); key('ArrowRight', 'keyup'); }
    }
    g.pump(4);
    eMax = Math.max(eMax, g.call('__LV.height()') || 0);
  }
  T('endless-chain-climb', eMax >= 200, 'endless maxH=' + Math.round(eMax));
}

// retry path (engine's own window.retryGame)
g.call('retryGame()');
g.pump(5);
T('retry-works', g.call('__LV.state()') === 'game', 'state=' + g.call('__LV.state()'));

const out = { pass, fail, total: pass + fail, verdict: fail === 0 ? 'PASS' : 'FAIL', fails,
  extra: { maxH: Math.round(maxH), target, stars: g.call('__LV.stars()'), deaths } };
console.log('lava-rising: platform-seeking climb via real arrows: ' + out.verdict);
console.log(JSON.stringify(out));
process.exit(fail === 0 ? 0 : 1);
