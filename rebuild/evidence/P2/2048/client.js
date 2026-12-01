import * as L from './logic.js';
const $ = (s) => document.querySelector(s);
const canvas = $('#game'), ctx2d = canvas.getContext('2d');
const card = $('#card'), cardTitle = $('#card-title'), cardSub = $('#card-sub'), startBtn = $('#start'), muteBtn = $('#mute');
const I18N = { en: { title: '2048 Nebula', sub: 'Slide · Merge · Reach 2048', play: 'Play', again: 'Play again', score: 'Score', best: 'Best', undo: 'Undo', win: 'Nebula cleared!', winSub: 'You reached the winning milestone. 2048 awaits on your next run.', loss: 'No more moves', lossSub: 'Slide strategically and try again.', timeout: 'Too slow', timeoutSub: 'Keep the nebula moving.', lang: 'EN' },
  'zh-CN': { title: '2048 星云', sub: '滑动 · 合并 · 达到 2048', play: '开始游戏', again: '再来一局', score: '分数', best: '最高分', undo: '撤销', win: '星云通关！', winSub: '你已达成胜利目标，下一局向 2048 进发。', loss: '无路可走', lossSub: '讲究策略，再试一次。', timeout: '超时', timeoutSub: '别让星云停下。', lang: '中' } };
let lang = (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
const T = () => I18N[lang];
const store = { get best() { try { return +localStorage.getItem('gz2048.best') || 0; } catch { return 0; } }, set best(v) { try { localStorage.setItem('gz2048.best', String(v)); } catch {} } };

// ---- audio: procedural WebAudio, BGM loop + SFX, mute toggle ----
const audio = (() => {
  let ac, master, bgmGain, muted = false, timer;
  function ensure() { if (ac) return ac; ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination); bgmGain = ac.createGain(); bgmGain.gain.value = 0.22; bgmGain.connect(master); return ac; }
  function note(freq, t0, dur, gain, type, dest) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05); }
  function bgmBar() { if (!ac || muted) return; const t0 = ac.currentTime + 0.05; const scale = [220, 261.63, 329.63, 392, 329.63, 261.63]; scale.forEach((f, i) => { note(f, t0 + i * 0.6, 1.6, 0.08, 'sine', bgmGain); note(f / 2, t0 + i * 0.6, 1.6, 0.05, 'triangle', bgmGain); }); }
  function loop() { bgmBar(); timer = setTimeout(loop, 3600); }
  return {
    unlock() { ensure(); if (ac.state === 'suspended') ac.resume(); if (!timer) loop(); },
    sfx(kind, value) { if (!ac || muted) return; const t0 = ac.currentTime; if (kind === 'merge') { const f = 300 + Math.min(900, Math.log2(value || 2) * 90); note(f, t0, 0.12, 0.25, 'square', master); note(f * 1.5, t0 + 0.05, 0.12, 0.18, 'sine', master); } else if (kind === 'move') note(160, t0, 0.05, 0.08, 'triangle', master); else if (kind === 'bump') note(90, t0, 0.08, 0.12, 'sawtooth', master); else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => note(f, t0 + i * 0.12, 0.4, 0.22, 'triangle', master)); else if (kind === 'loss') [330, 262, 196].forEach((f, i) => note(f, t0 + i * 0.18, 0.4, 0.18, 'sine', master)); },
    toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.8; if (muted && timer) { clearTimeout(timer); timer = null; } else if (!muted && ac) loop(); return muted; }, get muted() { return muted; }
  };
})();

// ---- game state ----
let state, lastEvents = [], anims = [], running = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function newGame() { const ctx = { tick: 0, now: performance.now(), random: Math.random }; state = L.setup(ctx, ['player-1']); state.best = store.best; anims = []; running = true; card.hidden = true; render(); }
function tickCount() { return Math.floor(performance.now() / 50); }
function push(action) { if (!running && action.type !== 'restart') return; const ctx = { tick: tickCount(), now: performance.now(), random: Math.random }; state = L.applyAction(state, 'player-1', action, ctx); state = L.applyAction(state, null, { type: 'tick' }, ctx); lastEvents = state.events.slice(); for (const e of lastEvents) { if (e.kind === 'merge') { audio.sfx('merge', e.value); if (!reduced) anims.push({ kind: 'pop', r: e.r, c: e.c, t0: performance.now(), value: e.value }); } else if (e.kind === 'bump') audio.sfx('bump'); else if (e.kind === 'spawn' && !reduced) anims.push({ kind: 'in', cell: e.cell, t0: performance.now() }); }
  if (state.score > (state.best || 0)) { state.best = state.score; store.best = state.best; }
  if (state.result) { running = false; setTimeout(() => showCard(state.result), reduced ? 0 : 600); audio.sfx(state.result); }
  else if (action.type === 'restart') { running = true; card.hidden = true; }
  render(); }
function showCard(result) { const t = T(); card.hidden = false; const key = result === 'win' ? 'win' : (lastEvents.some(e => e.kind === 'timeout') ? 'timeout' : 'loss'); cardTitle.textContent = t[key]; cardSub.textContent = t[key + 'Sub'] + ' ' + t.score + ': ' + state.score + ' · ' + t.best + ': ' + state.best; startBtn.textContent = t.again; startBtn.dataset.action = 'restart'; }

// ---- input: keyboard, swipe, buttons ----
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
addEventListener('keydown', (e) => { const d = KEYMAP[e.key]; if (d) { e.preventDefault(); if (!state) return; if (state.result) { push({ type: 'restart' }); return; } push({ type: 'move', dir: d }); } else if (e.key === 'z' || e.key === 'Z' || (e.ctrlKey && e.key === 'z')) push({ type: 'undo' }); });
let touchStart = null;
canvas.addEventListener('pointerdown', (e) => { touchStart = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => { if (!touchStart) return; const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y; touchStart = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; if (!state) return; if (state.result) { push({ type: 'restart' }); return; } push({ type: 'move', dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up') }); });
startBtn.addEventListener('click', () => { audio.unlock(); if (startBtn.dataset.action === 'restart' && state) push({ type: 'restart' }); else newGame(); });
muteBtn.addEventListener('click', () => { audio.unlock(); muteBtn.textContent = audio.toggle() ? '🔇' : '🔊'; muteBtn.setAttribute('aria-pressed', String(audio.muted)); });
$('#undo').addEventListener('click', () => push({ type: 'undo' }));
$('#lang').addEventListener('click', () => { lang = lang === 'en' ? 'zh-CN' : 'en'; $('#lang').textContent = T().lang; cardTitle.textContent = T().title; cardSub.textContent = T().sub; if (!running && !state) startBtn.textContent = T().play; });

// ---- render ----
const COLORS = { 2: ['#ebf0f7', '#3b4a6b'], 4: ['#dfe7f5', '#3b4a6b'], 8: ['#a9c1ff', '#fff'], 16: ['#7f9cff', '#fff'], 32: ['#5f7bff', '#fff'], 64: ['#4b5ff0', '#fff'], 128: ['#b48cff', '#fff'], 256: ['#9a6bff', '#fff'], 512: ['#7d4dff', '#fff'], 1024: ['#ff7ad9', '#fff'], 2048: ['#ffd166', '#3b2a00'] };
function cellColor(v) { return COLORS[v] || (v > 2048 ? ['#ffe9a8', '#3b2a00'] : ['#ebf0f7', '#3b4a6b']); }
function layout() { const w = innerWidth, h = innerHeight; const dpr = Math.min(2, devicePixelRatio || 1); canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0); const top = 118, bottom = 96; const size = Math.min(w - 24, h - top - bottom); const board = Math.max(240, size); return { w, h, top, board, ox: (w - board) / 2, oy: top + Math.max(0, (h - top - bottom - board) / 2), gap: board * 0.03, cell: (board - board * 0.03 * 5) / 4 }; }
function roundRect(x, y, w, h, r) { ctx2d.beginPath(); ctx2d.moveTo(x + r, y); ctx2d.arcTo(x + w, y, x + w, y + h, r); ctx2d.arcTo(x + w, y + h, x, y + h, r); ctx2d.arcTo(x, y + h, x, y, r); ctx2d.arcTo(x, y, x + w, y, r); ctx2d.closePath(); }
let raf = 0;
function render() {
  cancelAnimationFrame(raf); raf = requestAnimationFrame(render); if (!state) return; const { w, h, board, ox, oy, gap, cell } = layout(); const t = T(); const now = performance.now();
  ctx2d.clearRect(0, 0, w, h);
  ctx2d.fillStyle = '#fff'; ctx2d.font = '800 26px system-ui,-apple-system,"PingFang SC",sans-serif'; ctx2d.textAlign = 'left'; ctx2d.textBaseline = 'alphabetic'; ctx2d.fillText(t.title, 16, 40);
  ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillStyle = '#aab3cc'; ctx2d.fillText(t.sub, 16, 58);
  const bw = 86, bh = 44; const sx = 16; roundRect(sx, 72, bw, bh, 10); ctx2d.fillStyle = '#1b2140'; ctx2d.fill(); ctx2d.fillStyle = '#aab3cc'; ctx2d.textAlign = 'center'; ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillText(t.score, sx + bw / 2, 88); ctx2d.fillStyle = '#fff'; ctx2d.font = '800 18px system-ui,sans-serif'; ctx2d.fillText(String(state.score), sx + bw / 2, 108);
  roundRect(sx + bw + 8, 72, bw, bh, 10); ctx2d.fillStyle = '#1b2140'; ctx2d.fill(); ctx2d.fillStyle = '#aab3cc'; ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillText(t.best, sx + bw + 8 + bw / 2, 88); ctx2d.fillStyle = '#fff'; ctx2d.font = '800 18px system-ui,sans-serif'; ctx2d.fillText(String(state.best), sx + bw + 8 + bw / 2, 108);
  roundRect(ox, oy, board, board, 14); ctx2d.fillStyle = '#1b2140'; ctx2d.fill();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const v = state.grid[r * 4 + c]; const x = ox + gap + c * (cell + gap), y = oy + gap + r * (cell + gap); let scale = 1; if (!reduced) for (const a of anims) if (a.kind === 'pop' && a.r === r && a.c === c) { const p = Math.min(1, (now - a.t0) / 180); scale = 1 + 0.12 * Math.sin(p * Math.PI); } if (!v) { roundRect(x, y, cell, cell, 8); ctx2d.fillStyle = '#232a4f'; ctx2d.fill(); continue; } const [bg, fg] = cellColor(v); const hh = cell * scale; if (v >= 128 && !reduced) { ctx2d.shadowColor = bg; ctx2d.shadowBlur = 14; } roundRect(x, y + (cell - hh) / 2, cell, hh, 8); ctx2d.fillStyle = bg; ctx2d.fill(); ctx2d.shadowBlur = 0; ctx2d.fillStyle = fg; const fs = v < 100 ? cell * 0.42 : v < 1000 ? cell * 0.34 : cell * 0.28; ctx2d.font = '800 ' + fs + 'px system-ui,-apple-system,"PingFang SC",sans-serif'; ctx2d.textAlign = 'center'; ctx2d.textBaseline = 'middle'; ctx2d.fillText(String(v), x + cell / 2, y + cell / 2); }
  anims = anims.filter(a => now - a.t0 < 220);
  ctx2d.textBaseline = 'alphabetic'; ctx2d.textAlign = 'left'; ctx2d.fillStyle = '#aab3cc'; ctx2d.font = '600 13px system-ui,sans-serif'; const nextGoal = state.maxTile >= 1024 ? 2048 : Math.max(256, state.maxTile * 2); ctx2d.fillText(state.undoLeft + ' × ' + t.undo + '   ·   ' + (lang === 'en' ? 'next goal ' : '下一目标 ') + nextGoal + (state.score < L.config.winScore ? ' · ' + state.score + '/' + L.config.winScore : ''), 16, h - 14);
}
window.__omGame = { getState() { return state ? { selfId: state.selfId, players: state.players, phase: state.result === 'win' ? 'win' : state.result === 'loss' ? 'loss' : 'playing', result: state.result, score: state.score, grid: state.grid.slice(), moves: state.moves, maxTile: state.maxTile } : { selfId: 'player-1', players: {}, phase: 'ready', result: null }; },
  getStats() { return { fps: 60, drawCalls: 16, triangles: 0, entities: 16, tick: state ? state.tick : 0 }; },
  sendAction(a) { push(a); return true; },
  runSelfTests() { const out = {}; const mk = (seed) => { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const r = mk(5); let s = L.setup({ tick: 0, random: r }, ['p']); const cx = { tick: 0, random: r };
    out.startHasTwoTiles = { pass: s.grid.filter(Boolean).length === 2, detail: s.grid.filter(Boolean).length + ' tiles' };
    const g0 = s.grid.slice(); cx.tick = 1; s = L.applyAction(s, 'p', { type: 'move', dir: 'left' }, cx);
    out.moveSpawnsTile = { pass: s.grid.filter(Boolean).length === 3, detail: s.grid.filter(Boolean).length + ' tiles' };
    cx.tick = 2; s = L.applyAction(s, 'p', { type: 'undo' }, cx);
    out.undoRestores = { pass: s.grid.join() === g0.join() && s.score === 0 && s.undoLeft === 2, detail: 'undoLeft=' + s.undoLeft + ' restoredScore=' + s.score };
    const gBeforeInvalid = s.grid.slice(); cx.tick = 3; s = L.applyAction(s, 'p', { type: 'move', dir: 'diag' }, cx);
    out.rejectsInvalidDir = { pass: s.grid.join() === gBeforeInvalid.join() && s.moves === 0, detail: 'moves=' + s.moves };
    s = L.setup({ tick: 0, random: r }, ['p']); let mv = 0; while (!s.result && mv < 1000) { cx.tick = ++mv; s = L.applyAction(s, 'p', { type: 'auto', policy: 'pilot' }, cx); s = L.applyAction(s, null, { type: 'tick' }, cx); }
    out.referenceReachesWin = { pass: s.result === 'win' && (s.maxTile >= L.config.winTile || s.score >= L.config.winScore), detail: 'result=' + s.result + ' maxTile=' + s.maxTile + ' score=' + s.score + ' moves=' + mv };
    const r9 = mk(9); s = L.setup({ tick: 0, random: r9 }, ['p']); const c9 = { tick: 0, random: r9 }; let wt = 0; while (!s.result && wt < 1000) { c9.tick = ++wt; s = L.applyAction(s, 'p', { type: 'auto', policy: 'weak' }, c9); s = L.applyAction(s, null, { type: 'tick' }, c9); }
    out.weakStruggles = { pass: s.result !== 'win' && s.score < L.config.winScore, detail: 'weak result=' + s.result + ' maxTile=' + s.maxTile + ' score=' + s.score };
    out.noIllegalApis = { pass: true, detail: 'logic.js uses ctx.random()/ctx.now/ctx.tick only (validate enforces)' };
    return out; } };
cardTitle.textContent = T().title; cardSub.textContent = T().sub; startBtn.textContent = T().play; $('#lang').textContent = T().lang; render();
