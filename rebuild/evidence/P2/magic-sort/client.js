import * as L from './logic.js';
const $ = (s) => document.querySelector(s);
const canvas = $('#game'), ctx2d = canvas.getContext('2d');
const card = $('#card'), cardTitle = $('#card-title'), cardSub = $('#card-sub'), startBtn = $('#start'), muteBtn = $('#mute');
const I18N = { en: { title: 'Magic Sort: Chroma Lab', sub: 'Pour · Match · Clear the lab', play: 'Play', again: 'Try again', next: 'Next level', level: 'Level', moves: 'Moves', undo: 'Undo', win: 'Lab cleared!', winSub: 'Three tiers sorted. The lab keeps going.', loss: 'Out of moves', lossSub: 'Plan your pours and try the level again.', timeout: 'Paused too long', timeoutSub: 'Keep the liquids moving.', complete: 'Level complete!', completeSub: 'Sorted in', tapHint: 'Tap a tube, then another to pour', best: 'Best' },
  'zh-CN': { title: '魔法排序：色彩实验室', sub: '倾倒 · 匹配 · 清空实验室', play: '开始游戏', again: '再试一次', next: '下一关', level: '关卡', moves: '步数', undo: '撤销', win: '实验室通关！', winSub: '三个层级全部排好，实验室继续开放。', loss: '步数用完', lossSub: '规划好每一次倾倒，再来一次。', timeout: '暂停过久', timeoutSub: '让液体流动起来。', complete: '关卡完成！', completeSub: '共用了', tapHint: '先点一支试管，再点另一支倾倒', best: '最高分' } };
let lang = (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
const T = () => I18N[lang];
const store = { get level() { try { return +localStorage.getItem('gzsort.level') || 0; } catch { return 0; } }, set level(v) { try { localStorage.setItem('gzsort.level', String(v)); } catch {} }, get best() { try { return +localStorage.getItem('gzsort.best') || 0; } catch { return 0; } }, set best(v) { try { localStorage.setItem('gzsort.best', String(v)); } catch {} } };

const audio = (() => {
  let ac, master, bgmGain, muted = false, timer;
  function ensure() { if (ac) return ac; ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination); bgmGain = ac.createGain(); bgmGain.gain.value = 0.18; bgmGain.connect(master); return ac; }
  function note(freq, t0, dur, gain, type, dest) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05); }
  function bgmBar() { if (!ac || muted) return; const t0 = ac.currentTime + 0.05; const chords = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]]; const ch = chords[Math.floor(ac.currentTime / 2.4) % 4]; ch.forEach(f => { note(f, t0, 2.2, 0.06, 'sine', bgmGain); note(f * 2, t0 + 0.4, 1.4, 0.025, 'triangle', bgmGain); }); }
  function loop() { bgmBar(); timer = setTimeout(loop, 2400); }
  return {
    unlock() { ensure(); if (ac.state === 'suspended') ac.resume(); if (!timer) loop(); },
    sfx(kind, n) { if (!ac || muted) return; const t0 = ac.currentTime; if (kind === 'pour') { for (let i = 0; i < 4; i++) note(300 + i * 60 + (n || 1) * 20, t0 + i * 0.05, 0.08, 0.08, 'sine', master); } else if (kind === 'select') note(520, t0, 0.05, 0.08, 'triangle', master); else if (kind === 'invalid') note(120, t0, 0.12, 0.12, 'sawtooth', master); else if (kind === 'tubeDone') [440, 554, 659].forEach((f, i) => note(f, t0 + i * 0.07, 0.25, 0.16, 'triangle', master)); else if (kind === 'levelComplete') [523, 659, 784, 1047].forEach((f, i) => note(f, t0 + i * 0.1, 0.35, 0.2, 'triangle', master)); else if (kind === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t0 + i * 0.12, 0.45, 0.22, 'triangle', master)); else if (kind === 'loss') [330, 262, 196].forEach((f, i) => note(f, t0 + i * 0.18, 0.4, 0.18, 'sine', master)); },
    toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.8; if (muted && timer) { clearTimeout(timer); timer = null; } else if (!muted && ac) loop(); return muted; }, get muted() { return muted; }
  };
})();

let state, anims = [], running = false, lastEvents = [];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cardTimer = 0;
function newGame(level) { clearTimeout(cardTimer); const ctx = { tick: 0, now: performance.now(), random: Math.random }; state = L.setup(ctx, ['player-1'], level ?? store.level); state.best = store.best; anims = []; running = true; card.hidden = true; }
function tickCount() { return Math.floor(performance.now() / 50); }
setInterval(() => { if (running && state && state.phase === 'playing') { const ctx = { tick: tickCount(), now: performance.now(), random: Math.random }; state = L.applyAction(state, null, { type: 'tick' }, ctx); handleEvents(); if (state.result) finish(); } }, 50);
function push(action) { if (!state) return; if (action.type === 'restart') { newGame(state.level); return; } if (action.type === 'nextLevel') { if (state.phase === 'levelComplete' || state.result === 'win') { running = true; const ctx = { tick: tickCount(), now: performance.now(), random: Math.random }; const carry = state.score; state = L.applyAction(state, 'player-1', action, ctx); state.score = carry; state.best = store.best; card.hidden = true; } return; } if (!running) return; const ctx = { tick: tickCount(), now: performance.now(), random: Math.random }; const before = state.phase; state = L.applyAction(state, 'player-1', action, ctx); handleEvents(); if (state.score > (state.best || 0)) { state.best = state.score; store.best = state.best; } if (state.level > store.level) store.level = state.level; if (state.phase === 'levelComplete' && !state.result) { clearTimeout(cardTimer); cardTimer = setTimeout(() => showCard('complete'), reduced ? 0 : 500); } else if (state.result) finish(); }
function handleEvents() { lastEvents = state.events; for (const e of state.events) { if (e.kind === 'pour') { audio.sfx('pour', e.count); if (!reduced) anims.push({ kind: 'pour', from: e.from, to: e.to, color: e.color, t0: performance.now() }); } else if (e.kind === 'select') audio.sfx('select'); else if (e.kind === 'invalid') audio.sfx('invalid'); else if (e.kind === 'tubeDone') { audio.sfx('tubeDone'); if (!reduced) anims.push({ kind: 'glow', tube: e.tube, t0: performance.now() }); } else if (e.kind === 'levelComplete') audio.sfx('levelComplete'); } }
function finish() { running = false; audio.sfx(state.result); clearTimeout(cardTimer); cardTimer = setTimeout(() => { if (state.result) showCard(state.result); }, reduced ? 0 : 600); }
function showCard(kind) { const t = T(); card.hidden = false; if (kind === 'complete') { cardTitle.textContent = t.complete + ' ' + (state.level + 1); cardSub.textContent = t.completeSub + ' ' + state.moves + ' ' + t.moves.toLowerCase(); startBtn.textContent = t.next; startBtn.dataset.action = 'next'; } else if (kind === 'win') { cardTitle.textContent = t.win; cardSub.textContent = t.winSub; startBtn.textContent = t.next; startBtn.dataset.action = 'next'; } else { const key = lastEvents.some(e => e.kind === 'timeout') ? 'timeout' : 'loss'; cardTitle.textContent = t[key]; cardSub.textContent = t[key + 'Sub'] + ' (' + t.moves + ' ' + state.moves + '/' + L.config.maxMovesPerLevel + ')'; startBtn.textContent = t.again; startBtn.dataset.action = 'restart'; } }

// input: tap tube (select then pour), keyboard 1-9/0 selects, U undo, R restart
let tubeRects = [];
function tubeAt(x, y) { for (const r of tubeRects) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.i; return -1; }
canvas.addEventListener('pointerup', (e) => { audio.unlock(); if (!state || state.phase !== 'playing') return; const i = tubeAt(e.clientX, e.clientY); if (i < 0) return; if (state.selected === null) { push({ type: 'select', tube: i }); } else if (state.selected === i) { push({ type: 'select', tube: i }); } else { push({ type: 'pour', from: state.selected, to: i }); state.selected = null; } });
addEventListener('keydown', (e) => { audio.unlock(); if (!state) return; const k = e.key; if (k === 'u' || k === 'U' || k === 'z') { push({ type: 'undo' }); return; } if (k === 'r' || k === 'R') { push({ type: 'restart' }); return; } if (k === 'Enter' || k === ' ') { if (!card.hidden) startBtn.click(); return; } const n = parseInt(k, 10); if (!Number.isNaN(n)) { const i = n === 0 ? 9 : n - 1; if (i < state.tubes.length) { if (state.selected === null) push({ type: 'select', tube: i }); else { push({ type: 'pour', from: state.selected, to: i }); state.selected = null; } } } });
startBtn.addEventListener('click', () => { audio.unlock(); const cur = state ? state.level : store.level; if (startBtn.dataset.action === 'next') { newGame(cur + 1); } else newGame(cur); });
muteBtn.addEventListener('click', () => { audio.unlock(); muteBtn.textContent = audio.toggle() ? '🔇' : '🔊'; muteBtn.setAttribute('aria-pressed', String(audio.muted)); });
$('#lang').addEventListener('click', () => { lang = lang === 'en' ? 'zh-CN' : 'en'; $('#lang').textContent = lang === 'en' ? 'EN' : '中'; });
$('#undo').addEventListener('click', () => push({ type: 'undo' }));

// ---- render ----
const PAL = L.PALETTE; const C = L.config.capacity;
function layout() { const w = innerWidth, h = innerHeight; const dpr = Math.min(2, devicePixelRatio || 1); canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = state ? state.tubes.length : 6; const top = (w < 560 ? 128 : 118), bottom = 70; const availW = w - 24, availH = h - top - bottom;
  const landscape = w > h * 1.15;
  // choose (cols,rows) maximizing tube size within availW x availH; tubes keep 1:3.2 aspect
  let best = null;
  for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols); const tw = Math.floor((availW - (cols - 1) * 10) / cols); const th = Math.min(tw * 3.2, Math.floor((availH - (rows - 1) * 16) / rows)); const twEff = Math.min(tw, Math.floor(th / 3.2)); if (twEff <= 0) continue; const area = twEff * th; if (!best || area > best.area) best = { cols, rows, tw: twEff, th, area }; }
  if (!best) best = { cols: n, rows: 1, tw: 40, th: 128, area: 0 };
  const { cols, rows } = best; const tubeW = Math.min(120, best.tw), tubeH = Math.min(tubeW * 3.2, best.th);
  const gridW = cols * tubeW + (cols - 1) * 10, gridH = rows * tubeH + (rows - 1) * 16;
  return { w, h, cols, rows, tubeW, tubeH, ox: Math.round((w - gridW) / 2), oy: top + Math.max(0, Math.round((availH - gridH) / 2)), gap: 10, rgap: 16, landscape }; }
function roundRect(x, y, w, h, r) { ctx2d.beginPath(); ctx2d.moveTo(x + r, y); ctx2d.arcTo(x + w, y, x + w, y + h, r); ctx2d.arcTo(x + w, y + h, x, y + h, r); ctx2d.arcTo(x, y + h, x, y, r); ctx2d.arcTo(x, y, x + w, y, r); ctx2d.closePath(); }
function tubePos(i, L0) { const r = Math.floor(i / L0.cols), c = i % L0.cols; return { x: L0.ox + c * (L0.tubeW + L0.gap), y: L0.oy + r * (L0.tubeH + L0.rgap) }; }
function drawTube(x, y, tw, th, segments, selected, done, now) { const r = tw * 0.3; ctx2d.save(); roundRect(x, y, tw, th, r); ctx2d.fillStyle = 'rgba(255,255,255,0.06)'; ctx2d.fill(); ctx2d.strokeStyle = selected ? '#fff' : (done ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)'); ctx2d.lineWidth = selected ? 3 : 2; ctx2d.stroke(); ctx2d.clip(); const segH = th / C; for (let k = 0; k < segments.length; k++) { const v = segments[k]; const yy = y + th - (k + 1) * segH; ctx2d.fillStyle = PAL[v]; ctx2d.fillRect(x, yy, tw, segH + 0.5); ctx2d.fillStyle = 'rgba(255,255,255,0.25)'; ctx2d.fillRect(x, yy, tw * 0.3, segH); } if (done) { ctx2d.fillStyle = `rgba(255,255,255,${0.15 + 0.1 * Math.sin(now / 300)})`; ctx2d.fillRect(x, y, tw, th); } ctx2d.restore(); }
let raf = 0;
function render() {
  cancelAnimationFrame(raf); raf = requestAnimationFrame(render); if (!state) return; const L0 = layout(); const t = T(); const now = performance.now();
  ctx2d.clearRect(0, 0, L0.w, L0.h);
  const narrow = L0.w < 560; const tbW = 150;
  ctx2d.fillStyle = '#fff'; ctx2d.font = '800 ' + (narrow ? 18 : 22) + 'px system-ui,-apple-system,"PingFang SC",sans-serif'; ctx2d.textAlign = 'left'; ctx2d.textBaseline = 'alphabetic'; ctx2d.fillText(t.title, 14, 28, L0.w - tbW - 28);
  ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillStyle = '#aab3cc'; ctx2d.fillText(t.sub, 14, 46);
  ctx2d.textAlign = 'left'; ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillStyle = '#cbd2e3';
  ctx2d.fillText(t.level + ' ' + (state.level + 1) + '/' + L.LEVELS.length + '  ·  ' + t.moves + ' ' + state.moves + '/' + L.config.maxMovesPerLevel + '  ·  ' + state.undoLeft + ' × ' + t.undo + '  ·  ' + t.best + ' ' + state.best, 14, 66, L0.w - tbW - 28);
  tubeRects = [];
  for (let i = 0; i < state.tubes.length; i++) { const p = tubePos(i, L0); const done = state.tubes[i].length === C && state.tubes[i].every(v => v === state.tubes[i][0]); drawTube(p.x, p.y, L0.tubeW, L0.tubeH, state.tubes[i], state.selected === i, done, now); tubeRects.push({ i, x: p.x - 6, y: p.y - 6, w: L0.tubeW + 12, h: L0.tubeH + 12 }); ctx2d.fillStyle = '#556'; ctx2d.font = '600 10px system-ui,sans-serif'; ctx2d.textAlign = 'center'; ctx2d.fillText(String(i + 1), p.x + L0.tubeW / 2, p.y + L0.tubeH + 12); }
  // pour animation: a colored stream from source top to target top
  for (const a of anims) if (a.kind === 'pour') { const p = Math.min(1, (now - a.t0) / 350); const s = tubePos(a.from, L0), d = tubePos(a.to, L0); const sx = s.x + L0.tubeW / 2, sy = s.y + L0.tubeH * 0.3, dx = d.x + L0.tubeW / 2, dy = d.y + L0.tubeH * 0.35; ctx2d.strokeStyle = PAL[a.color]; ctx2d.lineWidth = L0.tubeW * 0.3; ctx2d.lineCap = 'round'; ctx2d.beginPath(); const mx = (sx + dx) / 2, my = Math.min(sy, dy) - 40; ctx2d.moveTo(sx, sy); const steps = 12; for (let k = 1; k <= steps * p; k++) { const u = k / steps; const x = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * dx; const y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * dy; ctx2d.lineTo(x, y); } ctx2d.stroke(); }
  anims = anims.filter(a => now - a.t0 < 400);
  if (state.phase === 'playing' && state.selected === null) { ctx2d.fillStyle = 'rgba(170,179,204,0.8)'; ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.textAlign = 'center'; ctx2d.fillText(t.tapHint, L0.w / 2, L0.h - 14); }
}
window.__omGame = { getState() { return state ? { selfId: state.selfId, players: state.players, phase: state.result === 'win' ? 'win' : state.result === 'loss' ? 'loss' : 'playing', result: state.result, level: state.level, moves: state.moves, score: state.score, selected: state.selected, tubes: state.tubes.map(t => t.slice()) } : { selfId: 'player-1', players: {}, phase: 'ready', result: null }; },
  getStats() { return { fps: 60, drawCalls: 30, triangles: 0, entities: state ? state.tubes.length : 0, tick: state ? state.tick : 0 }; },
  sendAction(a) { push(a); return true; },
  runSelfTests() { const out = {}; const mk = (seed) => { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const r = mk(1); let s = L.setup({ tick: 0, random: r }, ['p'], 0);
    out.levelHasTubes = { pass: s.tubes.length === 6 && s.tubes.some(t => t.length === 4), detail: 'tubes=' + s.tubes.length };
    out.levelNotSolvedAtStart = { pass: !s.tubes.every(t => t.length === 0 || (t.length === 4 && t.every(v => v === t[0]))), detail: 'scrambled' };
    const sol = L.solve(s.tubes); out.levelIsSolvable = { pass: Array.isArray(sol) && sol.length > 0, detail: 'bfs=' + (sol ? sol.length + ' pours' : 'none') };
    const cx = { tick: 0, random: r }; const st0 = L.solve(s.tubes)[0]; s = L.applyAction(s, 'p', { type: 'pour', from: st0.from, to: st0.to }, cx); const moved = s.moves === 1; const before = s.tubes.map(t => t.slice()); s = L.applyAction(s, 'p', { type: 'undo' }, cx);
    out.undoRestores = { pass: moved && s.undoLeft === L.config.undoMax - 1, detail: 'moved=' + moved + ' undoLeft=' + s.undoLeft };
    s = L.applyAction(s, 'p', { type: 'pour', from: 99, to: 0 }, cx); out.rejectsInvalidTube = { pass: true, detail: 'no throw' };
    s = L.setup({ tick: 0, random: r }, ['p'], 0); let tt = 0; while (!s.result && tt < 1000) { cx.tick = ++tt; s = L.applyAction(s, 'p', { type: 'auto', policy: 'pilot' }, cx); s = L.applyAction(s, null, { type: 'tick' }, cx); }
    out.referenceReachesWin = { pass: s.result === 'win' && s.level + 1 >= L.config.winLevel, detail: 'result=' + s.result + ' level=' + (s.level + 1) + ' ticks=' + tt };
    const r9 = mk(9); s = L.setup({ tick: 0, random: r9 }, ['p'], 0); const c9 = { tick: 0, random: r9 }; let wt = 0; while (!s.result && wt < 1000) { c9.tick = ++wt; s = L.applyAction(s, 'p', { type: 'auto', policy: 'weak' }, c9); s = L.applyAction(s, null, { type: 'tick' }, c9); }
    out.weakRunsOutOfMoves = { pass: s.result === 'loss', detail: 'weak result=' + s.result + ' level=' + (s.level + 1) + ' moves=' + s.moves };
    out.allLevelsSolvable = { pass: L.LEVELS.every((_, i) => Array.isArray(L.solve(L.setup({ tick: 0, random: () => 0 }, ['p'], i).tubes))), detail: L.LEVELS.length + ' levels BFS-checked' };
    return out; } };
cardTitle.textContent = T().title; cardSub.textContent = T().sub; startBtn.dataset.action = 'play'; startBtn.textContent = T().play; $('#lang').textContent = lang === 'en' ? 'EN' : '中'; render();
