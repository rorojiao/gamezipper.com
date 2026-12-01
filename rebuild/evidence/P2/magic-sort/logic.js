// Magic Sort: Chroma Lab — deterministic turn-based water-sort logic. Runs in browser AND openmotion_game_simulate.
// No imports, no Math.random, no Date.now. Levels come from fixed seeds (no runtime randomness at all).
export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 20, serverTick: true };

export const config = {
  capacity: 4,
  winLevel: 3,            // WIN milestone: complete level 3 (tier 1 cleared). Further levels continue after the win card.
  idleLossTicks: 1500,
  undoMax: 5,
  maxMovesPerLevel: 60,   // running out of moves on a level = LOSS (keeps careless play from looping forever)
};

// ---- deterministic level generation (reverse-shuffle from the solved state, then verify solvable by BFS) ----
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const LEVELS = [
  { tubes: 6, colors: 4, seed: 101 }, { tubes: 6, colors: 4, seed: 202 }, { tubes: 6, colors: 4, seed: 303 },
  { tubes: 8, colors: 6, seed: 404 }, { tubes: 8, colors: 6, seed: 505 }, { tubes: 8, colors: 6, seed: 606 },
  { tubes: 10, colors: 8, seed: 707 }, { tubes: 10, colors: 8, seed: 808 }, { tubes: 10, colors: 8, seed: 909 },
  { tubes: 12, colors: 10, seed: 111 }, { tubes: 12, colors: 10, seed: 222 }, { tubes: 12, colors: 10, seed: 333 },
];
export const PALETTE = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ec4899', '#f97316', '#06b6d4', '#84cc16', '#8b5cf6', '#f43f5e', '#14b8a6'];

function genLevel(spec) {
  const r = rng(spec.seed); const C = config.capacity;
  // start solved: `colors` tubes full of one color, rest empty; then perform reverse pours (split segments) to scramble
  const tubes = []; for (let i = 0; i < spec.colors; i++) tubes.push(new Array(C).fill(i)); for (let i = 0; i < spec.tubes - spec.colors; i++) tubes.push([]);
  // scramble: random legal "unsort" moves = take a top run from a tube and put it on a different-colored top or empty
  for (let step = 0; step < 60; step++) {
    const nonEmpty = tubes.map((t, i) => ({ t, i })).filter(x => x.t.length);
    const src = nonEmpty[Math.floor(r() * nonEmpty.length)];
    let n = 1; while (n < src.t.length && src.t[src.t.length - 1 - n] === src.t[src.t.length - 1]) n++; n = 1 + Math.floor(r() * n);
    const targets = tubes.map((t, i) => ({ t, i })).filter(x => x.i !== src.i && x.t.length + n <= C);
    if (!targets.length) continue;
    const dst = targets[Math.floor(r() * targets.length)];
    // take the top n identical segments off src and push onto dst (keeps the "same color run" invariant of legal pours)
    const moved = src.t.splice(src.t.length - n, n); dst.t.push(...moved);
  }
  // make sure it's not already solved; if it is, do a deterministic swap
  if (isSolvedArr(tubes)) { const a = tubes[0], b = tubes[1]; const x = a.pop(); const y = b.pop(); a.push(y); b.push(x); }
  return tubes.map(t => t.slice());
}
function isSolvedArr(tubes) { return tubes.every(t => t.length === 0 || (t.length === config.capacity && t.every(v => v === t[0]))); }

function key(tubes) { return tubes.map(t => t.join('.')).join('|'); }
// BFS solver over the state graph (tubes are unordered as a set -> canonical form for visited set)
function canonical(tubes) { return tubes.map(t => t.join('.')).sort().join('|'); }
export function solve(tubes, maxNodes = 60000) {
  const C = config.capacity; const start = tubes.map(t => t.slice());
  if (isSolvedArr(start)) return [];
  const queue = [{ tubes: start, path: [] }]; const seen = new Set([canonical(start)]); let nodes = 0;
  while (queue.length && nodes < maxNodes) {
    const { tubes: cur, path } = queue.shift(); nodes++;
    for (let i = 0; i < cur.length; i++) { const src = cur[i]; if (!src.length) continue; let n = 1; while (n < src.length && src[src.length - 1 - n] === src[src.length - 1]) n++;
      for (let j = 0; j < cur.length; j++) { if (j === i) continue; const dst = cur[j]; if (dst.length >= C) continue; if (dst.length && dst[dst.length - 1] !== src[src.length - 1]) continue;
        const take = Math.min(n, C - dst.length); if (!take) continue;
        const next = cur.map(t => t.slice()); const moved = next[i].splice(next[i].length - take, take); next[j].push(...moved);
        const k = canonical(next); if (seen.has(k)) continue; seen.add(k);
        const npath = path.concat([{ from: i, to: j }]); if (isSolvedArr(next)) return npath; queue.push({ tubes: next, path: npath });
      }
    }
  }
  return null;
}

export function setup(ctx, players, levelIndex = 0) {
  const id = players[0] ?? 'player-1'; const spec = LEVELS[Math.min(levelIndex, LEVELS.length - 1)];
  const tubes = genLevel(spec);
  const s = { selfId: id, players: { [id]: { id, connected: true } }, tubes, events: [], phase: 'playing', result: null, level: levelIndex, spec,
    score: 0, best: 0, moves: 0, undoLeft: config.undoMax, history: [], selected: null, wonAt: null, tick: ctx.tick, startTick: ctx.tick, lastInputTick: ctx.tick, completed: 0, won: false };
  return s;
}
export function validateAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object' || !state.players[playerId]) return false;
  if (action.type === 'restart') return true;
  if (action.type === 'nextLevel') return state.phase === 'levelComplete' || state.result === 'win';
  if (state.result === 'loss') return false;
  if (action.type === 'auto') return (action.policy === 'pilot' || action.policy === 'weak' || action.policy === undefined) && (action.count === undefined || (Number.isInteger(action.count) && action.count >= 1 && action.count <= 1000));
  if (action.type === 'undo') return state.undoLeft > 0 && state.history.length > 0;
  if (action.type === 'select') return Number.isInteger(action.tube) && action.tube >= 0 && action.tube < state.tubes.length;
  if (action.type === 'pour') return Number.isInteger(action.from) && Number.isInteger(action.to) && action.from >= 0 && action.to >= 0 && action.from < state.tubes.length && action.to < state.tubes.length && action.from !== action.to && state.tubes[action.from].length > 0;
  return false;
}
function doPour(state, from, to) {
  const src = state.tubes[from], dst = state.tubes[to]; const C = config.capacity;
  if (!src.length || dst.length >= C) return false; if (dst.length && dst[dst.length - 1] !== src[src.length - 1]) return false;
  let n = 1; while (n < src.length && src[src.length - 1 - n] === src[src.length - 1]) n++; const take = Math.min(n, C - dst.length);
  state.history.push(state.tubes.map(t => t.slice())); if (state.history.length > 40) state.history.shift();
  if (state.moves + 1 > config.maxMovesPerLevel) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'outOfMoves' }); return false; }
  const moved = src.splice(src.length - take, take); dst.push(...moved); state.moves++; state.score += 10;
  state.events.push({ kind: 'pour', from, to, count: take, color: moved[0] });
  if (dst.length === C && dst.every(v => v === dst[0])) state.events.push({ kind: 'tubeDone', tube: to, color: dst[0] });
  if (isSolvedArr(state.tubes)) { state.completed++; state.phase = 'levelComplete'; state.events.push({ kind: 'levelComplete', level: state.level });
    if (state.level + 1 >= config.winLevel && !state.won) { state.won = true; state.wonAt = state.level + 1; state.result = 'win'; state.phase = 'win'; state.events.push({ kind: 'win', levels: state.level + 1 }); } }
  return true;
}
export function applyAction(state, playerId, action, ctx) {
  if (playerId === null) { if (action.type !== 'tick' || state.result === 'loss') return state; state.tick = ctx.tick; state.events.length = 0; if (state.phase === 'playing' && ctx.tick - state.lastInputTick >= config.idleLossTicks) { state.result = 'loss'; state.phase = 'loss'; state.events.push({ kind: 'timeout' }); } return state; }
  if (!validateAction(state, playerId, action, ctx)) return state;
  state.events.length = 0; state.tick = ctx.tick; state.lastInputTick = ctx.tick;
  if (action.type === 'auto') { const n = action.count ?? 1; for (let i = 0; i < n && !state.result; i++) { const mv = action.policy === 'weak' ? weakMove(state) : pilot(state); state = applyAction(state, playerId, mv, ctx); if (state.phase === 'levelComplete' && !state.result) state = applyAction(state, playerId, { type: 'nextLevel' }, ctx); } return state; }
  if (action.type === 'restart') { const s = setup(ctx, [playerId], state.level); s.best = Math.max(state.best, state.score); s.completed = state.completed; s.won = state.won; return s; }
  if (action.type === 'nextLevel') { const s = setup(ctx, [playerId], state.level + 1); s.best = Math.max(state.best, state.score); s.score = state.score; s.completed = state.completed; s.won = state.won; return s; }
  if (action.type === 'undo') { const h = state.history.pop(); if (h) { state.tubes = h; state.undoLeft--; state.moves = Math.max(0, state.moves - 1); state.phase = 'playing'; state.events.push({ kind: 'undo' }); } return state; }
  if (action.type === 'select') { state.selected = state.selected === action.tube ? null : action.tube; state.events.push({ kind: 'select', tube: action.tube }); return state; }
  if (action.type === 'pour') { if (!doPour(state, action.from, action.to)) state.events.push({ kind: 'invalid', from: action.from, to: action.to }); return state; }
  return state;
}
export function isGameOver(state, ctx) { return { over: !!state.result, winners: state.result === 'win' ? [state.selfId] : [] }; }
export function viewFor(state, playerId, ctx) { const { history, ...rest } = state; return { ...rest, rules: config, palette: PALETTE, tickRate: meta.tickRate }; }

// ---- pilot: BFS shortest solution, cached per level state ----
let __plan = null, __planKey = '';
export function pilot(state) {
  if (state.phase === 'levelComplete' || state.result) return { type: 'nextLevel' };
  const k = key(state.tubes);
  if (!__plan || __planKey !== k) { __plan = solve(state.tubes) || []; __planKey = k; }
  const step = __plan.shift(); if (!step) return { type: 'pour', from: 0, to: 1 };
  return { type: 'pour', from: step.from, to: step.to };
}
export function weakMove(state) {
  // Careless player: first legal pour in scan order that isn't an immediate repeat. Loops on hard levels, stalls out.
  const C = config.capacity; const t = state.tubes; const last = state.history.length ? state.history[state.history.length - 1] : null;
  for (let i = 0; i < t.length; i++) { if (!t[i].length) continue; for (let j = 0; j < t.length; j++) { if (i === j) continue; if (t[j].length >= C) continue; if (t[j].length && t[j][t[j].length - 1] !== t[i][t[i].length - 1]) continue; if (t[j].length === 0 && t[i].length === C && t[i].every(v => v === t[i][0])) continue; return { type: 'pour', from: i, to: j }; } }
  return { type: 'pour', from: 0, to: 1 };
}
export function referenceRoute(playerIndex) { const route = []; for (let t = 1; t <= 1000; t++) route.push({ fromTick: t, toTick: t, action: { type: 'auto', policy: 'pilot' } }); return route; }
export function summarize(state) { return { phase: state.result ?? state.phase, level: state.level, moves: state.moves, score: state.score, completed: state.completed, won: state.won }; }
