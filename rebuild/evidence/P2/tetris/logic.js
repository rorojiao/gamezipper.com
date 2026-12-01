// Tetris Neon Stack — deterministic fixed-tick logic. Runs in browser AND openmotion_game_simulate.
// No imports, no Math.random, no Date.now. Randomness via ctx.random(); time via ctx.now / ctx.tick.
export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 20, serverTick: true };

export const config = {
  COLS: 10, ROWS: 20,
  winLines: 10,            // WIN milestone: clear 10 lines (reach level 2). Run continues endlessly afterwards.
  idleLossTicks: 1500,     // no player input for this long -> LOSS (simulate idle must lose < 2500 ticks)
  linesPerLevel: 10,
  gravityBase: 48,         // ticks per row at level 1
  gravityMin: 6,
  softDropFactor: 10,      // hold Down -> gravity / 10
  lockDelay: 30,           // ticks a grounded piece can still move before locking
  previewCount: 3,
};

// ---- pieces (SRS spawn orientations) ----
// Each shape: list of rotations; each rotation: list of [x,y] cells relative to a 4x4 box.
const SHAPES = {
  I: [[[0,1],[1,1],[2,1],[3,1]], [[2,0],[2,1],[2,2],[2,3]], [[0,2],[1,2],[2,2],[3,2]], [[1,0],[1,1],[1,2],[1,3]]],
  O: [[[1,0],[2,0],[1,1],[2,1]]],
  T: [[[0,1],[1,1],[2,1],[1,0]], [[1,0],[1,1],[1,2],[2,1]], [[0,1],[1,1],[2,1],[1,2]], [[1,0],[1,1],[1,2],[0,1]]],
  S: [[[1,1],[2,1],[0,2],[1,2]], [[1,0],[1,1],[2,1],[2,2]], [[1,1],[2,1],[0,2],[1,2]], [[1,0],[1,1],[2,1],[2,2]]],
  Z: [[[0,1],[1,1],[1,2],[2,2]], [[2,0],[1,1],[2,1],[1,2]], [[0,1],[1,1],[1,2],[2,2]], [[2,0],[1,1],[2,1],[1,2]]],
  J: [[[0,0],[0,1],[1,1],[2,1]], [[1,0],[2,0],[1,1],[1,2]], [[0,1],[1,1],[2,1],[2,2]], [[1,0],[1,1],[0,2],[1,2]]],
  L: [[[2,0],[0,1],[1,1],[2,1]], [[1,0],[1,1],[1,2],[2,2]], [[0,1],[1,1],[2,1],[0,2]], [[0,0],[1,0],[1,1],[1,2]]],
};
const TYPES = ['I','O','T','S','Z','J','L'];
// SRS wall kicks (JLSTZ share; I has its own). Indexed [from][to].
const KICKS_JLSTZ = { '0>1': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]], '1>0': [[0,0],[1,0],[1,-1],[0,2],[1,2]], '1>2': [[0,0],[1,0],[1,-1],[0,2],[1,2]], '2>1': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]], '2>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]], '3>2': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]], '3>0': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]], '0>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]] };
const KICKS_I = { '0>1': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]], '1>0': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]], '1>2': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]], '2>1': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]], '2>3': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]], '3>2': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]], '3>0': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]], '0>3': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]] };

function emptyGrid() { return new Array(config.COLS * config.ROWS).fill(null); }
function bag(state, ctx) { if (!state.bag.length) { state.bag = TYPES.slice(); // Fisher-Yates with ctx.random
    for (let i = state.bag.length - 1; i > 0; i--) { const j = Math.floor(rnd(ctx) * (i + 1)); const t = state.bag[i]; state.bag[i] = state.bag[j]; state.bag[j] = t; } } return state.bag.pop(); }
function rnd(ctx) { return typeof ctx.random === 'function' ? ctx.random() : 0.5; }
function refillQueue(state, ctx) { while (state.queue.length < config.previewCount + 1) state.queue.push(bag(state, ctx)); }
function cellsOf(type, rot, px, py) { return SHAPES[type][rot].map(([x, y]) => [px + x, py + y]); }
function collides(grid, cells) { for (const [x, y] of cells) { if (x < 0 || x >= config.COLS || y >= config.ROWS) return true; if (y >= 0 && grid[y * config.COLS + x]) return true; } return false; }
function spawnPiece(state, ctx) { refillQueue(state, ctx); const type = state.queue.shift(); refillQueue(state, ctx); const piece = { type, rot: 0, x: type === 'O' ? 4 : 3, y: -1, grounded: 0 }; state.piece = piece; state.events.push({ kind: 'spawn', type }); return piece; }
function gravityTicks(level) { return Math.max(config.gravityMin, config.gravityBase - (level - 1) * 6); }

export function setup(ctx, players) {
  const id = players[0] ?? 'player-1';
  const s = { selfId: id, players: { [id]: { id, connected: true } }, grid: emptyGrid(), events: [], phase: 'playing', result: null,
    score: 0, best: 0, lines: 0, level: 1, combo: -1, bag: [], queue: [], piece: null, hold: null, holdUsed: false, holdSwaps: 0,
    tick: ctx.tick, startTick: ctx.tick, lastInputTick: ctx.tick, gravityCounter: 0, softDropping: false, wonAt: null, pieces: 0, lastClear: 0 };
  spawnPiece(s, ctx); return s;
}
export function validateAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object' || !state.players[playerId]) return false;
  if (action.type === 'restart') return !!state.result;
  if (state.result) return false;
  if (action.type === 'auto') return (action.policy === 'pilot' || action.policy === 'weak' || action.policy === undefined) && (action.count === undefined || (Number.isInteger(action.count) && action.count >= 1 && action.count <= 1000));
  if (!state.piece) return false;
  if (action.type === 'move') return action.dir === 'left' || action.dir === 'right';
  if (action.type === 'rotate') return action.dir === 'cw' || action.dir === 'ccw';
  if (action.type === 'softdrop') return typeof action.on === 'boolean';
  if (action.type === 'harddrop') return true;
  if (action.type === 'hold') return !state.holdUsed;
  return false;
}

function tryMove(state, dx, dy) { const p = state.piece; const cells = cellsOf(p.type, p.rot, p.x + dx, p.y + dy); if (collides(state.grid, cells)) return false; p.x += dx; p.y += dy; return true; }
function tryRotate(state, dir) {
  const p = state.piece; if (p.type === 'O') { state.events.push({ kind: 'rotate' }); return true; }
  const from = p.rot, to = (from + (dir === 'cw' ? 1 : 3)) % 4; const table = p.type === 'I' ? KICKS_I : KICKS_JLSTZ; const kicks = table[from + '>' + to];
  for (const [kx, ky] of kicks) { const cells = cellsOf(p.type, to, p.x + kx, p.y + ky); if (!collides(state.grid, cells)) { p.rot = to; p.x += kx; p.y += ky; state.events.push({ kind: 'rotate' }); return true; } }
  return false;
}
function lockPiece(state, ctx) {
  const p = state.piece; const cells = cellsOf(p.type, p.rot, p.x, p.y);
  for (const [x, y] of cells) { if (y < 0) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'topout' }); return; } state.grid[y * config.COLS + x] = p.type; }
  state.pieces++; state.events.push({ kind: 'lock', type: p.type });
  // clear lines
  let cleared = 0; const fullRows = [];
  for (let y = 0; y < config.ROWS; y++) { let full = true; for (let x = 0; x < config.COLS; x++) if (!state.grid[y * config.COLS + x]) { full = false; break; } if (full) fullRows.push(y); }
  for (const y of fullRows) { state.grid.splice(y * config.COLS, config.COLS); state.grid.unshift(...new Array(config.COLS).fill(null)); cleared++; }
  if (cleared) { state.combo++; const base = [0, 100, 300, 500, 800][Math.min(4, cleared)]; state.score += base * state.level + (state.combo > 0 ? 50 * state.combo * state.level : 0); state.lines += cleared; state.lastClear = cleared;
    state.events.push({ kind: 'clear', rows: fullRows, count: cleared, combo: state.combo });
    const newLevel = 1 + Math.floor(state.lines / config.linesPerLevel); if (newLevel > state.level) { state.level = newLevel; state.events.push({ kind: 'levelup', level: newLevel }); }
  } else state.combo = -1;
  state.holdUsed = false; state.gravityCounter = 0;
  if (state.lines >= config.winLines && !state.wonAt) { state.wonAt = state.lines; state.events.push({ kind: 'win', lines: state.lines }); state.result = 'win'; state.phase = 'win'; return; }
  spawnPiece(state, ctx);
  // lock out check: new piece immediately collides
  if (collides(state.grid, cellsOf(state.piece.type, state.piece.rot, state.piece.x, state.piece.y))) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'topout' }); }
}

export function applyAction(state, playerId, action, ctx) {
  if (playerId === null) {
    if (action.type !== 'tick' || state.result) return state;
    state.tick = ctx.tick; state.events.length = 0;
    if (state.phase === 'playing' && ctx.tick - state.lastInputTick >= config.idleLossTicks) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'timeout' }); return state; }
    if (!state.piece) return state;
    const g = state.softDropping ? Math.max(1, Math.round(gravityTicks(state.level) / config.softDropFactor)) : gravityTicks(state.level);
    state.gravityCounter++;
    if (state.gravityCounter >= g) { state.gravityCounter = 0; if (!tryMove(state, 0, 1)) { state.piece.grounded++; if (state.piece.grounded >= config.lockDelay) lockPiece(state, ctx); } else state.piece.grounded = 0; }
    return state;
  }
  if (!validateAction(state, playerId, action, ctx)) return state;
  state.tick = ctx.tick; state.lastInputTick = ctx.tick; state.events.length = 0;
  if (action.type === 'auto') { const n = action.count ?? 1; for (let i = 0; i < n && !state.result; i++) { const mv = action.policy === 'weak' ? weakMove(state) : pilot(state); state = applyAction(state, playerId, mv, ctx); } return state; }
  if (action.type === 'restart') { const s = setup(ctx, [playerId]); s.best = Math.max(state.best, state.score); return s; }
  if (!state.piece) return state;
  const p = state.piece;
  if (action.type === 'move') { if (tryMove(state, action.dir === 'left' ? -1 : 1, 0)) { p.grounded = 0; state.events.push({ kind: 'move', dir: action.dir }); } else state.events.push({ kind: 'bump' }); }
  else if (action.type === 'rotate') { if (!tryRotate(state, action.dir)) state.events.push({ kind: 'bump' }); }
  else if (action.type === 'softdrop') { state.softDropping = action.on; if (action.on) { if (tryMove(state, 0, 1)) state.score += 1; } }
  else if (action.type === 'harddrop') { let d = 0; while (tryMove(state, 0, 1)) d++; state.score += d * 2; state.events.push({ kind: 'harddrop', distance: d }); lockPiece(state, ctx); }
  else if (action.type === 'hold') { const cur = p.type; if (state.hold) { const t = state.hold; state.hold = cur; state.piece = { type: t, rot: 0, x: t === 'O' ? 4 : 3, y: -1, grounded: 0 }; if (collides(state.grid, cellsOf(t, 0, state.piece.x, state.piece.y))) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'topout' }); return state; } } else { state.hold = cur; spawnPiece(state, ctx); } state.holdUsed = true; state.holdSwaps++; state.gravityCounter = 0; state.events.push({ kind: 'hold' }); }
  return state;
}
export function isGameOver(state, ctx) { return { over: !!state.result, winners: state.result === 'win' ? [state.selfId] : [] }; }
export function viewFor(state, playerId, ctx) { const { bag, ...rest } = state; return { ...rest, rules: config, tickRate: meta.tickRate }; }

// ---- evaluation + pilot (Dellacherie-style: holes, height, bumpiness, lines, wells) ----
export function evaluateBoard(grid) {
  const C = config.COLS, R = config.ROWS; let holes = 0, agg = 0, bump = 0, wells = 0; const heights = new Array(C).fill(0);
  for (let x = 0; x < C; x++) { let y = 0; while (y < R && !grid[y * C + x]) y++; heights[x] = R - y; let blocked = false; for (let yy = y; yy < R; yy++) { if (grid[yy * C + x]) blocked = true; else if (blocked) holes++; } }
  for (let x = 0; x < C; x++) { agg += heights[x]; if (x + 1 < C) bump += Math.abs(heights[x] - heights[x + 1]); const l = x > 0 ? heights[x - 1] : 99, r = x + 1 < C ? heights[x + 1] : 99; wells += Math.max(0, Math.min(l, r) - heights[x]); }
  return agg * -0.51 + holes * -7.0 + bump * -0.36 + wells * -0.18 - 0.5;  // higher is better
}
function simulateDrop(grid, type, rot, px) { let py = -2; while (!collides(grid, cellsOf(type, rot, px, py + 1))) py++; return { py, cells: cellsOf(type, rot, px, py) }; }
function placeAndScore(grid, type, rot, px) {
  const d = simulateDrop(grid, type, rot, px); const C = config.COLS, R = config.ROWS; const g = grid.slice();
  for (const [x, y] of d.cells) { if (y < 0) return null; g[y * C + x] = type; }
  let cleared = 0; for (let y = 0; y < R; y++) { let full = true; for (let x = 0; x < C; x++) if (!g[y * C + x]) { full = false; break; } if (full) { cleared++; g.splice(y * C, C); g.unshift(...new Array(C).fill(null)); y--; } }
  return { grid: g, cleared, score: evaluateBoard(g) + cleared * cleared * 3 - (d.py < 4 ? 50 : 0) };
}
// Plan: a sequence of validated inputs reaching a chosen placement, consumed one input per tick.
function planFor(state) {
  const p = state.piece; const C = config.COLS; let best = null;
  for (let rot = 0; rot < SHAPES[p.type].length; rot++) {
    const xs = new Set(); for (let px = -2; px < C + 1; px++) xs.add(px);
    for (const px of xs) { if (collides(state.grid, cellsOf(p.type, rot, px, -1))) continue; const res = placeAndScore(state.grid, p.type, rot, px); if (!res) continue; if (!best || res.score > best.score) best = { rot, px, score: res.score }; }
  }
  if (!best) return [{ type: 'harddrop' }];
  const plan = []; let rot = p.rot, x = p.x; const targetRot = best.rot;
  // rotation first (avoid collisions near spawn), then horizontal, then hard drop
  while (rot !== targetRot) { plan.push({ type: 'rotate', dir: 'cw' }); rot = (rot + 1) % 4; }
  while (x !== best.px) { plan.push({ type: 'move', dir: x < best.px ? 'right' : 'left' }); x += x < best.px ? 1 : -1; }
  plan.push({ type: 'harddrop' });
  return plan;
}
let __plan = null, __planKey = '';
export function pilot(state) {
  const p = state.piece; if (!p) return { type: 'move', dir: 'left' };
  const key = state.pieces + ':' + p.type + ':' + p.rot + ':' + p.x + ':' + p.y + ':' + state.holdUsed;
  if (!__plan || __planKey !== key.split(':').slice(0, 2).join(':') || !__plan.length) { __plan = planFor(state); __planKey = state.pieces + ':' + p.type; }
  const step = __plan.shift();
  return step ?? { type: 'harddrop' };
}
let __weakPlan = null;
export function weakMove(state) {
  // Careless player: picks a random column + rotation from a state hash, no board evaluation, then hard-drops.
  // Deterministic (pure hash of grid/pieces) and bounded: a new plan is made for every spawned piece.
  const p = state.piece; if (!p) return { type: 'move', dir: 'left' };
  const key = state.pieces + ':' + p.type;
  if (!__weakPlan || __weakPlan.key !== key) {
    let h = 2166136261; for (const v of state.grid) { h ^= (v ? v.charCodeAt(0) : 0); h = Math.imul(h, 16777619) >>> 0; } h = (h ^ Math.imul(state.pieces + 1, 2654435761)) >>> 0;
    const rotTarget = (h >>> 2) % SHAPES[p.type].length; const px = ((h >>> 6) % 12) - 1;
    const plan = []; let rot = 0; while (rot !== rotTarget) { plan.push({ type: 'rotate', dir: 'cw' }); rot = (rot + 1) % 4; }
    let x = p.x; while (x !== px) { plan.push({ type: 'move', dir: x < px ? 'right' : 'left' }); x += x < px ? 1 : -1; }
    plan.push({ type: 'harddrop' }); __weakPlan = { key, plan };
  }
  const step = __weakPlan.plan.shift(); return step ?? { type: 'harddrop' };
}
export function referenceRoute(playerIndex) { const route = []; for (let t = 1; t <= 1000; t++) route.push({ fromTick: t, toTick: t, action: { type: 'auto', policy: 'pilot' } }); return route; }
export function summarize(state) { return { phase: state.result ?? state.phase, score: state.score, lines: state.lines, level: state.level, pieces: state.pieces, wonAt: state.wonAt }; }
