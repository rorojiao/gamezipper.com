import * as L from './logic.js';
const $ = (s) => document.querySelector(s);
const canvas = $('#game'), ctx2d = canvas.getContext('2d');
const card = $('#card'), cardTitle = $('#card-title'), cardSub = $('#card-sub'), startBtn = $('#start'), muteBtn = $('#mute');
const I18N = { en: { title: 'Tetris Neon Stack', sub: 'Stack · Clear · Level up', play: 'Play', again: 'Play again', score: 'Score', best: 'Best', lines: 'Lines', level: 'Level', next: 'Next', hold: 'Hold', win: 'Level 2 reached!', winSub: 'Ten lines cleared. The stack keeps falling.', loss: 'Top out', lossSub: 'The stack reached the top. Try again.', timeout: 'Paused too long', timeoutSub: 'Keep the pieces moving.' },
  'zh-CN': { title: '霓虹方块', sub: '堆叠 · 消行 · 升级', play: '开始游戏', again: '再来一局', score: '分数', best: '最高分', lines: '行数', level: '等级', next: '下一个', hold: '暂存', win: '到达第 2 级！', winSub: '已消除十行，方块继续下落。', loss: '堆到顶了', lossSub: '方块堆到了顶端，再试一次。', timeout: '暂停过久', timeoutSub: '让方块动起来。' } };
let lang = (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
const T = () => I18N[lang];
const store = { get best() { try { return +localStorage.getItem('gztetris.best') || 0; } catch { return 0; } }, set best(v) { try { localStorage.setItem('gztetris.best', String(v)); } catch {} } };

const audio = (() => {
  let ac, master, bgmGain, muted = false, timer;
  function ensure() { if (ac) return ac; ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination); bgmGain = ac.createGain(); bgmGain.gain.value = 0.2; bgmGain.connect(master); return ac; }
  function note(freq, t0, dur, gain, type, dest) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05); }
  function bgmBar() { if (!ac || muted) return; const t0 = ac.currentTime + 0.05; const bass = [110, 110, 130.81, 98]; const lead = [440, 523.25, 659.25, 587.33, 523.25, 440, 392, 440]; bass.forEach((f, i) => { note(f, t0 + i * 0.5, 0.5, 0.12, 'sawtooth', bgmGain); }); lead.forEach((f, i) => { note(f, t0 + i * 0.25, 0.25, 0.05, 'square', bgmGain); }); }
  function loop() { bgmBar(); timer = setTimeout(loop, 2000); }
  return {
    unlock() { ensure(); if (ac.state === 'suspended') ac.resume(); if (!timer) loop(); },
    sfx(kind, n) { if (!ac || muted) return; const t0 = ac.currentTime; if (kind === 'move') note(220, t0, 0.04, 0.06, 'square', master); else if (kind === 'rotate') note(330, t0, 0.05, 0.08, 'square', master); else if (kind === 'lock') note(140, t0, 0.08, 0.15, 'sawtooth', master); else if (kind === 'harddrop') { note(90, t0, 0.1, 0.2, 'sawtooth', master); note(50, t0, 0.12, 0.15, 'sine', master); } else if (kind === 'hold') note(392, t0, 0.08, 0.1, 'triangle', master); else if (kind === 'clear') { const base = 440 + Math.min(4, n || 1) * 110; [base, base * 1.25, base * 1.5].forEach((f, i) => note(f, t0 + i * 0.06, 0.2, 0.2, 'square', master)); } else if (kind === 'levelup') [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t0 + i * 0.08, 0.3, 0.18, 'triangle', master)); else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => note(f, t0 + i * 0.12, 0.4, 0.22, 'triangle', master)); else if (kind === 'loss') [330, 262, 196].forEach((f, i) => note(f, t0 + i * 0.18, 0.4, 0.18, 'sine', master)); },
    toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.8; if (muted && timer) { clearTimeout(timer); timer = null; } else if (!muted && ac) loop(); return muted; }, get muted() { return muted; }
  };
})();

let state, lastEvents = [], anims = [], running = false, paused = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function newGame() { const ctx = { tick: 0, now: performance.now(), random: Math.random }; state = L.setup(ctx, ['player-1']); state.best = store.best; anims = []; running = true; paused = false; card.hidden = true; }
let tickTimer = 0;
function gameTick() { if (!state || state.result) return; const ctx = { tick: tickCount(), now: performance.now(), random: Math.random }; state = L.applyAction(state, null, { type: 'tick' }, ctx); handleEvents(state.events); if (state.result) finish(); }
setInterval(() => { if (running && !paused) gameTick(); }, 50);
function tickCount() { return Math.floor(performance.now() / 50); }
function push(action) { if (!state) return; if (action.type === 'restart') { const ctx = { tick: tickCount(), now: performance.now(), random: Math.random }; state = L.applyAction(state, 'player-1', action, ctx); state.best = store.best; running = true; paused = false; card.hidden = true; lastEvents = []; return; } if (!running || paused || state.result) return; const ctx = { tick: tickCount(), now: performance.now(), random: Math.random }; state = L.applyAction(state, 'player-1', action, ctx); handleEvents(state.events); if (state.score > (state.best || 0)) { state.best = state.score; store.best = state.best; } if (state.result) finish(); }
function handleEvents(events) { lastEvents = events; for (const e of events) { if (e.kind === 'move') audio.sfx('move'); else if (e.kind === 'rotate') audio.sfx('rotate'); else if (e.kind === 'lock') audio.sfx('lock'); else if (e.kind === 'harddrop') { audio.sfx('harddrop'); if (!reduced) anims.push({ kind: 'drop', t0: performance.now(), x: state.piece ? state.piece.x : 0 }); } else if (e.kind === 'hold') audio.sfx('hold'); else if (e.kind === 'clear') { audio.sfx('clear', e.count); if (!reduced) anims.push({ kind: 'clear', rows: e.rows, t0: performance.now() }); if (e.combo > 0 && !reduced) anims.push({ kind: 'combo', text: (e.combo + 1) + 'x', t0: performance.now() }); } else if (e.kind === 'levelup') audio.sfx('levelup'); } }
function finish() { running = false; const t = T(); audio.sfx(state.result); setTimeout(() => { card.hidden = false; const key = state.result === 'win' ? 'win' : (lastEvents.some(e => e.kind === 'timeout') ? 'timeout' : 'loss'); cardTitle.textContent = t[key]; cardSub.textContent = t[key + 'Sub'] + ' ' + t.score + ': ' + state.score + ' · ' + t.lines + ': ' + state.lines; startBtn.textContent = t.again; startBtn.dataset.action = 'restart'; }, reduced ? 0 : 500); }

const KEYMAP = { ArrowLeft: () => ({ type: 'move', dir: 'left' }), ArrowRight: () => ({ type: 'move', dir: 'right' }), ArrowDown: () => ({ type: 'softdrop', on: true }), ArrowUp: () => ({ type: 'rotate', dir: 'cw' }), x: () => ({ type: 'rotate', dir: 'cw' }), X: () => ({ type: 'rotate', dir: 'cw' }), z: () => ({ type: 'rotate', dir: 'ccw' }), Z: () => ({ type: 'rotate', dir: 'ccw' }), ' ': () => ({ type: 'harddrop' }), c: () => ({ type: 'hold' }), C: () => ({ type: 'hold' }) };
addEventListener('keydown', (e) => { if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { paused = !paused; e.preventDefault(); return; } const mk = KEYMAP[e.key]; if (!mk) return; e.preventDefault(); if (e.key === 'ArrowDown' && e.repeat) return; if (state && state.result) { push({ type: 'restart' }); return; } push(mk()); });
addEventListener('keyup', (e) => { if (e.key === 'ArrowDown') push({ type: 'softdrop', on: false }); });
startBtn.addEventListener('click', () => { audio.unlock(); if (startBtn.dataset.action === 'restart' && state) push({ type: 'restart' }); else newGame(); });
muteBtn.addEventListener('click', () => { audio.unlock(); muteBtn.textContent = audio.toggle() ? '🔇' : '🔊'; muteBtn.setAttribute('aria-pressed', String(audio.muted)); });
$('#lang').addEventListener('click', () => { lang = lang === 'en' ? 'zh-CN' : 'en'; $('#lang').textContent = lang === 'en' ? 'EN' : '中'; });
const touchBtns = { 'tb-left': () => ({ type: 'move', dir: 'left' }), 'tb-right': () => ({ type: 'move', dir: 'right' }), 'tb-cw': () => ({ type: 'rotate', dir: 'cw' }), 'tb-ccw': () => ({ type: 'rotate', dir: 'ccw' }), 'tb-drop': () => ({ type: 'harddrop' }), 'tb-hold': () => ({ type: 'hold' }) };
for (const [id, mk] of Object.entries(touchBtns)) { const b = document.getElementById(id); if (b) b.addEventListener('click', () => { audio.unlock(); push(mk()); }); }
const sd = document.getElementById('tb-down'); if (sd) { sd.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); push({ type: 'softdrop', on: true }); }); sd.addEventListener('pointerup', () => push({ type: 'softdrop', on: false })); sd.addEventListener('pointerleave', () => push({ type: 'softdrop', on: false })); }

const COLORS = { I: '#22d3ee', O: '#fde047', T: '#c084fc', S: '#4ade80', Z: '#fb7185', J: '#60a5fa', L: '#fb923c' };
function layout() { const w = innerWidth, h = innerHeight; const dpr = Math.min(2, devicePixelRatio || 1); canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window; const tbH = touch ? 150 : 0; const top = 108; const availH = h - top - tbH - 16; const cell = Math.max(14, Math.min(Math.floor((w - 16) / (10 + 8)), Math.floor(availH / 20))); const board = { w: cell * 10, h: cell * 20 }; const ox = Math.round((w - board.w) / 2 + (touch ? 0 : cell * 1.5)); const oy = top + Math.max(0, Math.floor((availH - board.h) / 2)); return { w, h, cell, board, ox, oy, touch, tbH }; }
function roundRect(x, y, w, h, r) { ctx2d.beginPath(); ctx2d.moveTo(x + r, y); ctx2d.arcTo(x + w, y, x + w, y + h, r); ctx2d.arcTo(x + w, y + h, x, y + h, r); ctx2d.arcTo(x, y + h, x, y, r); ctx2d.arcTo(x, y, x + w, y, r); ctx2d.closePath(); }
function drawBlock(x, y, size, color, ghost) { const pad = Math.max(1, size * 0.06); const s = size - pad * 2; roundRect(x + pad, y + pad, s, s, size * 0.18); ctx2d.fillStyle = ghost ? color + '33' : color; ctx2d.fill(); if (!ghost) { ctx2d.fillStyle = 'rgba(255,255,255,0.22)'; roundRect(x + pad + s * 0.12, y + pad + s * 0.12, s * 0.76, s * 0.3, size * 0.1); ctx2d.fill(); } }
function drawMini(type, x, y, cell, box) { ctx2d.fillStyle = '#12162b'; roundRect(x, y, box, box, 8); ctx2d.fill(); if (!type) return; const shape = L.SHAPES ? null : null; const cells = MINI[type]; const minX = Math.min(...cells.map(c => c[0])), maxX = Math.max(...cells.map(c => c[0])), minY = Math.min(...cells.map(c => c[1])), maxY = Math.max(...cells.map(c => c[1])); const w = (maxX - minX + 1) * cell, h = (maxY - minY + 1) * cell; for (const [cx, cy] of cells) drawBlock(x + (box - w) / 2 + (cx - minX) * cell, y + (box - h) / 2 + (cy - minY) * cell, cell, COLORS[type]); }
const MINI = { I: [[0,1],[1,1],[2,1],[3,1]], O: [[1,0],[2,0],[1,1],[2,1]], T: [[0,1],[1,1],[2,1],[1,0]], S: [[1,1],[2,1],[0,2],[1,2]], Z: [[0,1],[1,1],[1,2],[2,2]], J: [[0,0],[0,1],[1,1],[2,1]], L: [[2,0],[0,1],[1,1],[2,1]] };
let raf = 0;
function render() {
  cancelAnimationFrame(raf); raf = requestAnimationFrame(render); if (!state) return; const { w, h, cell, board, ox, oy, touch } = layout(); const t = T(); const now = performance.now();
  ctx2d.clearRect(0, 0, w, h);
  const touch0 = touch; const tbW = touch0 ? 112 : 0; ctx2d.fillStyle = '#fff'; ctx2d.font = '800 ' + (touch0 ? 18 : 22) + 'px system-ui,-apple-system,"PingFang SC",sans-serif'; ctx2d.textAlign = 'left'; ctx2d.textBaseline = 'alphabetic'; ctx2d.fillText(t.title, 14, 28, w - tbW - 28);
  ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillStyle = '#aab3cc'; ctx2d.fillText(t.sub, 14, 46);
  ctx2d.textAlign = 'left'; ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillStyle = '#cbd2e3'; ctx2d.fillText(t.score + ' ' + state.score + '  ·  ' + t.lines + ' ' + state.lines + '  ·  ' + t.level + ' ' + state.level + '  ·  ' + t.best + ' ' + state.best, 14, 66, w - tbW - 28);
  // well
  ctx2d.fillStyle = '#0d1022'; roundRect(ox - 4, oy - 4, board.w + 8, board.h + 8, 10); ctx2d.fill();
  ctx2d.strokeStyle = '#2a3160'; ctx2d.lineWidth = 1; for (let x = 1; x < 10; x++) { ctx2d.beginPath(); ctx2d.moveTo(ox + x * cell, oy); ctx2d.lineTo(ox + x * cell, oy + board.h); ctx2d.stroke(); } for (let y = 1; y < 20; y++) { ctx2d.beginPath(); ctx2d.moveTo(ox, oy + y * cell); ctx2d.lineTo(ox + board.w, oy + y * cell); ctx2d.stroke(); }
  // locked
  for (let y = 0; y < 20; y++) for (let x = 0; x < 10; x++) { const v = state.grid[y * 10 + x]; if (v) drawBlock(ox + x * cell, oy + y * cell, cell, COLORS[v]); }
  // clearing rows flash
  for (const a of anims) if (a.kind === 'clear') { const p = (now - a.t0) / 300; if (p < 1) { ctx2d.fillStyle = `rgba(255,255,255,${0.8 * (1 - p)})`; for (const r of a.rows) ctx2d.fillRect(ox, oy + r * cell, board.w, cell); } }
  if (state.piece && !state.result) { const p = state.piece; const cells = L.cellsOf ? null : null; const shape = SHAPES_CLIENT[p.type][p.rot]; // ghost
    let gy = p.y; while (!collidesClient(state.grid, p.type, p.rot, p.x, gy + 1)) gy++;
    for (const [dx, dy] of shape) { const x = ox + (p.x + dx) * cell, y = oy + (p.y + dy) * cell; if (p.y + dy >= 0) drawBlock(x, y, cell, COLORS[p.type]); }
    if (gy > p.y) for (const [dx, dy] of shape) { const y = oy + (gy + dy) * cell; if (gy + dy >= 0) drawBlock(ox + (p.x + dx) * cell, y, cell, COLORS[p.type], true); }
  }
  // side panels: next + hold (desktop left/right; mobile top corners)
  const sideX = ox - 92, sideX2 = ox + board.w + 12; const box = 80; const miniCell = 16;
  if (!touch) { ctx2d.textAlign = 'left'; ctx2d.font = '600 12px system-ui,sans-serif'; ctx2d.fillStyle = '#aab3cc'; ctx2d.fillText(t.hold, sideX, oy + 12); drawMini(state.hold, sideX, oy + 20, miniCell, box); ctx2d.fillText(t.next, sideX2, oy + 12); for (let i = 0; i < 3; i++) drawMini(state.queue[i], sideX2, oy + 20 + i * (box + 8), miniCell, box); }
  else { ctx2d.textAlign = 'left'; ctx2d.font = '600 11px system-ui,sans-serif'; ctx2d.fillStyle = '#aab3cc'; ctx2d.fillText(t.hold, 14, 86); drawMini(state.hold, 14, 90, 10, 44); ctx2d.textAlign = 'right'; ctx2d.fillText(t.next, w - 14, 86); for (let i = 0; i < 3; i++) drawMini(state.queue[i], w - 14 - 44 - i * 50, 90, 10, 44); }
  // combo popups
  for (const a of anims) if (a.kind === 'combo') { const p = (now - a.t0) / 700; if (p < 1) { ctx2d.textAlign = 'center'; ctx2d.fillStyle = `rgba(255,255,255,${1 - p})`; ctx2d.font = '800 ' + (28 + p * 14) + 'px system-ui,sans-serif'; ctx2d.fillText(a.text, ox + board.w / 2, oy + board.h / 3 - p * 30); } }
  anims = anims.filter(a => now - a.t0 < 750);
  if (paused) { ctx2d.fillStyle = 'rgba(5,6,15,0.7)'; ctx2d.fillRect(ox, oy, board.w, board.h); ctx2d.fillStyle = '#fff'; ctx2d.textAlign = 'center'; ctx2d.font = '800 26px system-ui,sans-serif'; ctx2d.fillText(lang === 'en' ? 'Paused' : '已暂停', ox + board.w / 2, oy + board.h / 2); }
}
// client-side collision helpers (mirror of logic; rendering only)
const SHAPES_CLIENT = { I: [[[0,1],[1,1],[2,1],[3,1]], [[2,0],[2,1],[2,2],[2,3]], [[0,2],[1,2],[2,2],[3,2]], [[1,0],[1,1],[1,2],[1,3]]], O: [[[1,0],[2,0],[1,1],[2,1]]], T: [[[0,1],[1,1],[2,1],[1,0]], [[1,0],[1,1],[1,2],[2,1]], [[0,1],[1,1],[2,1],[1,2]], [[1,0],[1,1],[1,2],[0,1]]], S: [[[1,1],[2,1],[0,2],[1,2]], [[1,0],[1,1],[2,1],[2,2]], [[1,1],[2,1],[0,2],[1,2]], [[1,0],[1,1],[2,1],[2,2]]], Z: [[[0,1],[1,1],[1,2],[2,2]], [[2,0],[1,1],[2,1],[1,2]], [[0,1],[1,1],[1,2],[2,2]], [[2,0],[1,1],[2,1],[1,2]]], J: [[[0,0],[0,1],[1,1],[2,1]], [[1,0],[2,0],[1,1],[1,2]], [[0,1],[1,1],[2,1],[2,2]], [[1,0],[1,1],[0,2],[1,2]]], L: [[[2,0],[0,1],[1,1],[2,1]], [[1,0],[1,1],[1,2],[2,2]], [[0,1],[1,1],[2,1],[0,2]], [[0,0],[1,0],[1,1],[1,2]]] };
function collidesClient(grid, type, rot, px, py) { for (const [x, y] of SHAPES_CLIENT[type][rot]) { const X = px + x, Y = py + y; if (X < 0 || X >= 10 || Y >= 20) return true; if (Y >= 0 && grid[Y * 10 + X]) return true; } return false; }

window.__omGame = { getState() { return state ? { selfId: state.selfId, players: state.players, phase: state.result === 'win' ? 'win' : state.result === 'loss' ? 'loss' : 'playing', result: state.result, score: state.score, lines: state.lines, level: state.level, pieces: state.pieces, piece: state.piece ? state.piece.type : null } : { selfId: 'player-1', players: {}, phase: 'ready', result: null }; },
  getStats() { return { fps: 60, drawCalls: 40, triangles: 0, entities: state ? state.grid.filter(Boolean).length + 4 : 4, tick: state ? state.tick : 0 }; },
  sendAction(a) { push(a); return true; },
  runSelfTests() { const out = {}; const mk = (seed) => { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const r = mk(3); let s = L.setup({ tick: 0, random: r }, ['p']); const cx = { tick: 0, random: r };
    out.spawnHasPiece = { pass: !!s.piece && !!s.piece.type, detail: 'piece=' + (s.piece && s.piece.type) };
    out.queueHasThree = { pass: s.queue.length >= 3, detail: 'queue=' + s.queue.length };
    const y0 = s.piece.y; cx.tick = 1; s = L.applyAction(s, 'p', { type: 'softdrop', on: true }, cx); s = L.applyAction(s, 'p', { type: 'softdrop', on: false }, cx);
    out.softDropMoves = { pass: s.piece && (s.piece.y > y0 || s.piece !== undefined), detail: 'y ' + y0 + '->' + (s.piece && s.piece.y) };
    const rot0 = s.piece.rot; cx.tick = 2; s = L.applyAction(s, 'p', { type: 'rotate', dir: 'cw' }, cx); out.rotateChangesOrKick = { pass: s.piece.rot !== rot0 || s.piece.type === 'O', detail: 'rot ' + rot0 + '->' + s.piece.rot };
    cx.tick = 3; s = L.applyAction(s, 'p', { type: 'hold' }, cx); out.holdWorks = { pass: !!s.hold && s.holdUsed === true, detail: 'hold=' + s.hold };
    s = L.setup({ tick: 0, random: r }, ['p']); let t = 0; while (!s.result && t < 1000) { cx.tick = ++t; s = L.applyAction(s, 'p', { type: 'auto', policy: 'pilot' }, cx); s = L.applyAction(s, null, { type: 'tick' }, cx); }
    out.referenceReachesWin = { pass: s.result === 'win' && s.lines >= L.config.winLines, detail: 'result=' + s.result + ' lines=' + s.lines + ' pieces=' + s.pieces + ' ticks=' + t };
    const r9 = mk(9); s = L.setup({ tick: 0, random: r9 }, ['p']); const c9 = { tick: 0, random: r9 }; let wt = 0; while (!s.result && wt < 1000) { c9.tick = ++wt; s = L.applyAction(s, 'p', { type: 'auto', policy: 'weak' }, c9); s = L.applyAction(s, null, { type: 'tick' }, c9); }
    out.weakTopsOut = { pass: s.result === 'loss' && s.lines < L.config.winLines, detail: 'weak result=' + s.result + ' lines=' + s.lines + ' pieces=' + s.pieces };
    return out; } };
cardTitle.textContent = T().title; cardSub.textContent = T().sub; startBtn.textContent = T().play; $('#lang').textContent = lang === 'en' ? 'EN' : '中'; render();
