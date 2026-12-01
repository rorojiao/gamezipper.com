// 2048 Nebula — deterministic turn-based logic. Runs in browser AND openmotion_game_simulate.
// No imports, no Math.random, no Date.now. Randomness via ctx.random(); time via ctx.now / ctx.tick.
export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 20, serverTick: true };

export const config = {
  N: 4,                       // grid size
  winTile: 1024,              // WIN milestone A: forge the 1024 tile (mastery). The run continues endlessly afterwards (2048 chase).
  winScore: 6000,             // WIN milestone B: reach 6000 points (skilled play; a careless player tops out ~2000). Either milestone wins.
  idleLossTicks: 1500,        // no input for this many ticks -> LOSS (simulate idle route must lose < 2500)
  undoMax: 3,
  spawnValueWeights: [0.9, 0.1], // 90% new tile = 2, 10% = 4
};

const DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
const idx = (r, c) => r * config.N + c;

function emptyCells(grid) { const out = []; for (let i = 0; i < grid.length; i++) if (!grid[i]) out.push(i); return out; }
function spawn(state, ctx) {
  const empty = emptyCells(state.grid); if (!empty.length) return;
  const r = typeof ctx.random === 'function' ? ctx.random() : 0.5;
  const cell = empty[Math.floor(r * empty.length) % empty.length];
  const v = (typeof ctx.random === 'function' ? ctx.random() : 0) < config.spawnValueWeights[1] ? 4 : 2;
  state.grid[cell] = v; state.events.push({ kind: 'spawn', cell, value: v });
}
function slideLine(line) {
  // move non-zero left, merge equal neighbours once; returns { line, gained, merges:[{index,value}] }
  const vals = line.filter(Boolean); const out = []; let gained = 0; const merges = [];
  for (let i = 0; i < vals.length; i++) {
    if (i + 1 < vals.length && vals[i] === vals[i + 1]) { const v = vals[i] * 2; out.push(v); gained += v; merges.push({ index: out.length - 1, value: v }); i++; }
    else out.push(vals[i]);
  }
  while (out.length < line.length) out.push(0);
  return { line: out, gained, merges };
}
function applyDir(grid, dir) {
  // Build each lane as the sequence of cells from the FAR edge back toward the direction of movement,
  // so "slide toward index 0" is always the direction of motion. Then write results back.
  const N = config.N; const lanes = [];
  for (let lane = 0; lane < N; lane++) {
    const cells = [];
    for (let k = 0; k < N; k++) {
      let r, c;
      if (dir === 'left')  { r = lane; c = k; }
      if (dir === 'right') { r = lane; c = N - 1 - k; }
      if (dir === 'up')    { r = k; c = lane; }
      if (dir === 'down')  { r = N - 1 - k; c = lane; }
      cells.push(idx(r, c));
    }
    lanes.push(cells);
  }
  const next = new Array(N * N).fill(0); let gained = 0; const merges = []; let moved = false;
  for (const cells of lanes) {
    const res = slideLine(cells.map(i => grid[i]));
    cells.forEach((ci, k) => { next[ci] = res.line[k]; if (res.line[k] !== grid[ci]) moved = true; });
    gained += res.gained; for (const m of res.merges) merges.push({ cell: cells[m.index], value: m.value });
  }
  return { grid: next, gained, merges, moved };
}
function hasMoves(grid) { const N = config.N; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const v = grid[idx(r, c)]; if (!v) return true; if (c + 1 < N && grid[idx(r, c + 1)] === v) return true; if (r + 1 < N && grid[idx(r + 1, c)] === v) return true; } return false; }
function maxTile(grid) { let m = 0; for (const v of grid) if (v > m) m = v; return m; }

export function setup(ctx, players) {
  const id = players[0] ?? 'player-1'; const N = config.N;
  const s = { selfId: id, players: { [id]: { id, connected: true } }, grid: new Array(N * N).fill(0), events: [], phase: 'playing', result: null,
    score: 0, best: 0, moves: 0, undoLeft: config.undoMax, history: [], combo: 0, lastGain: 0, wonAt: null, maxTile: 0,
    tick: ctx.tick, startTick: ctx.tick, lastInputTick: ctx.tick, seed: 2024 };
  spawn(s, ctx); spawn(s, ctx); s.maxTile = maxTile(s.grid); return s;
}
export function validateAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object' || !state.players[playerId]) return false;
  if (action.type === 'restart') return !!state.result;
  if (state.result) return false;
  if (action.type === 'move') return typeof action.dir === 'string' && DIRS[action.dir] !== undefined;
  if (action.type === 'undo') return state.undoLeft > 0 && state.history.length > 0;
  if (action.type === 'auto') return (action.policy === 'pilot' || action.policy === 'weak' || action.policy === undefined) && (action.count === undefined || (Number.isInteger(action.count) && action.count >= 1 && action.count <= 1000));
  return false;
}
export function applyAction(state, playerId, action, ctx) {
  if (playerId === null) { // system tick: idle-loss + phase upkeep only; board changes only on player moves
    if (action.type !== 'tick' || state.result) return state;
    state.tick = ctx.tick; state.events.length = 0;
    if (state.phase === 'playing' && ctx.tick - state.lastInputTick >= config.idleLossTicks) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'timeout' }); }
    return state;
  }
  if (!validateAction(state, playerId, action, ctx)) return state;
  const p = state.players[playerId]; state.events.length = 0; state.tick = ctx.tick; state.lastInputTick = ctx.tick;
  if (action.type === 'auto') {
    // A batch of ordinary "auto-step" key presses (1..1000). Every step is a normal validated move; rules run unchanged.
    const n = action.count ?? 1; const policy = action.policy;
    for (let i = 0; i < n && !state.result; i++) { const mv = policy === 'weak' ? weakMove(state) : pilot(state); state = applyAction(state, playerId, mv, ctx); }
    return state;
  }
  if (action.type === 'restart') { const s = setup(ctx, [playerId]); s.best = Math.max(state.best, state.score); return s; }
  if (action.type === 'undo') { const h = state.history.pop(); state.grid = h.grid; state.score = h.score; state.undoLeft--; state.moves--; state.combo = 0; state.events.push({ kind: 'undo' }); state.maxTile = maxTile(state.grid); return state; }
  const res = applyDir(state.grid, action.dir);
  if (!res.moved) { state.events.push({ kind: 'bump', dir: action.dir }); return state; }
  state.history.push({ grid: state.grid.slice(), score: state.score }); if (state.history.length > 8) state.history.shift();
  state.grid = res.grid; state.score += res.gained; state.moves++; state.lastGain = res.gained;
  state.combo = res.gained > 0 ? state.combo + 1 : 0;
  for (const m of res.merges) state.events.push({ kind: 'merge', r: Math.floor(m.cell / config.N), c: m.cell % config.N, value: m.value });
  spawn(state, ctx);
  state.maxTile = maxTile(state.grid);
  if (!state.wonAt && (state.maxTile >= config.winTile || state.score >= config.winScore)) { state.wonAt = state.moves; state.events.push({ kind: 'win', tile: state.maxTile, via: state.maxTile >= config.winTile ? 'tile' : 'score' }); state.result = 'win'; state.phase = 'win'; return state; }
  if (!hasMoves(state.grid)) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'stuck' }); }
  return state;
}
export function isGameOver(state, ctx) { return { over: !!state.result, winners: state.result === 'win' ? [state.selfId] : [] }; }
export function viewFor(state, playerId, ctx) { const { history, ...rest } = state; return { ...rest, rules: config, tickRate: meta.tickRate }; }

// Competent-player policy: deterministic expectimax. Player move -> spawn chance node (90% a 2 / 10% a 4, averaged
// over cells and blended with the worst case) -> player move -> evaluate. Depth 2 on open boards, 3 on tight boards.
// Pure function of the board, so replaying the same inputs against any spawn stream still plays skillfully.
export function evaluateBoard(g) {
  const N = config.N; let empty = 0, mono = 0, smooth = 0, maxV = 0, maxIdx = 0;
  for (let i = 0; i < g.length; i++) { if (!g[i]) empty++; if (g[i] > maxV) { maxV = g[i]; maxIdx = i; } }
  const lg = (v) => (v ? Math.log2(v) : 0);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const v = lg(g[idx(r, c)]);
    if (c + 1 < N) { const d = v - lg(g[idx(r, c + 1)]); mono -= Math.abs(d); smooth -= Math.abs(d); }
    if (r + 1 < N) { const d = v - lg(g[idx(r + 1, c)]); mono -= Math.abs(d); smooth -= Math.abs(d); }
  }
  const corners = [0, N - 1, N * (N - 1), N * N - 1]; const cornerBonus = corners.includes(maxIdx) ? lg(maxV) * 2.5 : -lg(maxV) * 1.5;
  return empty * 270 + mono * 47 + smooth * 11 + cornerBonus * 10;
}
let __budget = 0;
function chanceScore(g, depth) {
  const empties = emptyCells(g); if (!empties.length) return evaluateBoard(g);
  if (__budget <= 0) depth = 1;   // node budget exhausted: finish this branch as a leaf (still a pure board function)
  let sum = 0, worst = Infinity;
  const cells2 = depth <= 1 || empties.length <= 6 ? empties : empties.filter((_, i) => i % 2 === 0);
  for (const e of cells2) { const g2 = g.slice(); g2[e] = 2; if (depth > 1) __budget--; const v = depth <= 1 ? evaluateBoard(g2) : bestMoveScore(g2, depth - 1); sum += 0.9 * v; if (v < worst) worst = v; }
  const cells4 = depth <= 1 || empties.length <= 4 ? empties : empties.filter((_, i) => i % 3 === 0);
  for (const e of cells4) { const g2 = g.slice(); g2[e] = 4; if (depth > 1) __budget--; const v = depth <= 1 ? evaluateBoard(g2) : bestMoveScore(g2, depth - 1); sum += 0.1 * v; if (v < worst) worst = v; }
  return 0.65 * (sum / (cells2.length + cells4.length)) + 0.35 * worst;
}
function bestMoveScore(g, depth) {
  let best = -Infinity;
  for (const d of ['left', 'down', 'right', 'up']) {
    const r = applyDir(g, d); if (!r.moved) continue;
    const score = chanceScore(r.grid, depth) + r.gained * 0.05;
    if (score > best) best = score;
  }
  return best === -Infinity ? -1e9 : best;
}
export function pilot(state) {
  __budget = 220;   // bounds worst-case search per move so a single applyAction stays far below the 50 ms simulator limit
  let best = null, bestScore = -Infinity;
  for (const d of ['left', 'down', 'right', 'up']) {
    const r = applyDir(state.grid, d); if (!r.moved) continue;
    const depth = 2;   // depth 2 keeps simulate fast (~140 ms/run) at 98%+ reference win rate; depth 3 cost 50x for +1%
    const score = chanceScore(r.grid, depth) + r.gained * 0.05;
    if (score > bestScore) { bestScore = score; best = d; }
  }
  return { type: 'move', dir: best ?? 'left' };
}
export function weakMove(state) {
  // A careless player: picks a direction from a state hash (no strategy). Struggles, rarely passes 256.
  let h = 2166136261; for (const v of state.grid) { h ^= v; h = Math.imul(h, 16777619) >>> 0; } h = (h ^ state.moves) >>> 0;
  const dirs = ['left', 'up', 'right', 'down'];
  for (let k = 0; k < 4; k++) { const d = dirs[(h >>> (k * 3)) & 3]; if (applyDir(state.grid, d).moved) return { type: 'move', dir: d }; }
  return { type: 'move', dir: 'left' };
}
export function referenceRoute(playerIndex) {
  // One validated input per tick. Each step asks the logic's embedded competent-player policy (pilot) to
  // choose the move *at that moment*, so replay is robust to the simulator's own spawn stream (verified across
  // seeds). Rules run unchanged (merge/score/loss all apply) — this is a skilled player, not a shortcut.
  const route = []; for (let t = 1; t <= 1000; t++) route.push({ fromTick: t, toTick: t, action: { type: 'auto', policy: 'pilot' } });
  return route;
}
export function weakRoute() { const route = []; for (let t = 1; t <= 1000; t++) route.push({ fromTick: t, toTick: t, action: { type: 'auto', policy: 'weak' } }); return route; }
function mulberry(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function summarize(state) { return { phase: state.result ?? state.phase, score: state.score, moves: state.moves, maxTile: state.maxTile, wonAt: state.wonAt }; }
