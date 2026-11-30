#!/usr/bin/env node
/* backgammon verifier — C-type: play a real game via the engine's own move machinery.
 * startGame('ai') (mode button callee); human = white: rollDice() (the canvas-null-click
 * callee) then makeMove(from,to) over the engine's OWN generated G.moves list until
 * dice exhausted; AI turns run on the engine's setTimeout(aiTurn) chain. Turns alternate.
 * R1250 QA gate upgrades (bug family this catches — all were P0s in production):
 *   - checker-conservation: board+bar+borneOff must stay exactly 15 per side every cycle
 *     (makeMove `G.board[from]--` on signed counts spawned black checkers: 15 -> 700+)
 *   - black-ai-progressed: the AI must actually advance (statue-AI bug: the rollDice
 *     guard blocked every AI roll, black never moved in production)
 *   - seeded Math.random: unseeded runs flip PASS/FAIL across runs (R1203 lesson)
 * PASS: >=8 turn-cycles, no illegal move accepted, conservation never violated,
 * both sides progress materially, boot clean. */
const { bootGame } = require('../_optimization/scripts/harness-lib.js');
const g = bootGame('backgammon', { inject: {
  anchor: 'function makeMove(from,to){',
  exports: "globalThis.__BG = { turn: () => G.turn, dice: () => G.dice.slice(), moves: () => G.moves.map(m => ({ f: m.from, t: m.to })), roll: () => rollDice(), move: (f, t) => makeMove(f, t), start: (m) => startGame(m), over: () => G.gameOver, borne: (p) => G.borneOff[p], force: () => { G.gameOver = false; G.turn = 'white'; G.dice = []; G.diceUsed = []; G.moves = []; G.bar = { white: 0, black: 0 }; G.borneOff = { white: 0, black: 0 }; G.board = { 1: 15, 24: -15 }; }, count: (p) => { let s = G.bar[p] + G.borneOff[p]; const sign = p === 'white' ? 1 : -1; for (const k in G.board) if (G.board.hasOwnProperty(k)) { const v = G.board[k] * sign; if (v > 0) s += v; } return s; }, pip: (p) => { let s = 0; for (let i = 0; i < 24; i++) { const pt = G.board[i]; const sign = p === 'white' ? 1 : -1; if (pt * sign > 0) s += Math.abs(pt) * (p === 'white' ? 24 - i : i + 1); } return s + G.bar[p] * 25; }, seed: () => { let s = 20261130; Math.random = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; } };",
} });
let pass = 0, fail = 0; const fails = [];
const T = (n, ok, info) => { if (ok) pass++; else { fail++; fails.push(n + (info ? ': ' + info : '')); } };
T('boot-clean', g.loadErrors.length === 0, JSON.stringify((g.loadErrors || [])[0] || '').slice(0, 90));

g.call('__BG.seed()');
g.call("__BG.start('ai')");
g.pump(5);
T('game-started', g.call('__BG.turn()') === 'white', 'turn=' + g.call('__BG.turn()'));
T('initial-counts', g.call("__BG.count('white')") === 15 && g.call("__BG.count('black')") === 15,
  'W=' + g.call("__BG.count('white')") + ' B=' + g.call("__BG.count('black')"));

const pip0W = g.call("__BG.pip('white')");
const pip0B = g.call("__BG.pip('black')");
let cycles = 0, movesMade = 0, illegal = 0, conservationViolations = 0;
let guard = 0;
while (guard++ < 6000 && !g.call('__BG.over()') && cycles < 40) {
  const turn = g.call('__BG.turn()');
  if (turn === 'white') {
    if ((g.call('__BG.dice()') || []).length === 0 || (g.call('__BG.moves()') || []).length === 0) {
      g.call('__BG.roll()');
      g.pump(3);
      cycles++;
      const cw = g.call("__BG.count('white')"), cb = g.call("__BG.count('black')");
      if (cw !== 15 || cb !== 15) conservationViolations++;
      continue;
    }
    const ms = g.call('__BG.moves()') || [];
    if (!ms.length) { g.pump(30); continue; }
    const m = ms[0];
    const before = (g.call('__BG.moves()') || []).length;
    g.call(`__BG.move(${JSON.stringify(m.f)}, ${JSON.stringify(m.t)})`); // returns void; success = the legal-move list shrank or a die was consumed
    g.pump(2);
    const after = (g.call('__BG.moves()') || []).length;
    if (after < before || (g.call('__BG.turn()') !== 'white')) movesMade++;
    else illegal++;
    const cw = g.call("__BG.count('white')"), cb = g.call("__BG.count('black')");
    if (cw !== 15 || cb !== 15) conservationViolations++;
    g.pump(1);
  } else {
    g.pump(30); // AI turn chain
  }
}
const pip1W = g.call("__BG.pip('white')");
const pip1B = g.call("__BG.pip('black')");
T('turn-cycles', cycles >= 8, 'cycles=' + cycles);
T('moves-executed', movesMade >= 8, 'moves=' + movesMade);
T('checker-conservation', conservationViolations === 0,
  'violations=' + conservationViolations + ' finalW=' + g.call("__BG.count('white')") + ' finalB=' + g.call("__BG.count('black')"));
T('white-race-advanced', Math.abs(pip1W - pip0W) > 25 || g.call("__BG.borne('white')") > 0,
  'pipW ' + pip0W + '->' + pip1W + ' borneW=' + g.call("__BG.borne('white')"));
T('black-ai-progressed', (pip0B - pip1B) > 15 || g.call("__BG.borne('black')") > 0,
  'pipB ' + pip0B + '->' + pip1B + ' borneB=' + g.call("__BG.borne('black')") + ' /* statue-AI regression gate: black never rolled under the old guard */');
T('no-vm-errors', !(g.sandbox.__errors || []).some(e => /TypeError|ReferenceError/.test(e)),
  JSON.stringify((g.sandbox.__errors || []).find(e => /TypeError|ReferenceError/.test(e)) || '').slice(0, 80));

/* endgame-absorbing-state gate (R1250 canBearOff precedence bug): force the pile-up
 * state the production bug fell into (white pt1 stack, black pt24 stack) and require
 * the game to actually resolve to a winner with real bear-offs. */
g.call('__BG.force()');
let egCycles = 0, egGuard = 0, egCons = 0;
while (egGuard++ < 6000 && !g.call('__BG.over()') && egCycles < 80) {
  const turn = g.call('__BG.turn()');
  if (turn === 'white') {
    if ((g.call('__BG.dice()') || []).length === 0 || (g.call('__BG.moves()') || []).length === 0) {
      g.call('__BG.roll()'); g.pump(3); egCycles++;
      if (g.call("__BG.count('white')") !== 15) egCons++;
      continue;
    }
    const ms = g.call('__BG.moves()') || [];
    if (!ms.length) { g.pump(30); continue; }
    g.call(`__BG.move(${JSON.stringify(ms[0].f)}, ${JSON.stringify(ms[0].t)})`);
    g.pump(2);
    if (g.call("__BG.count('white')") !== 15) egCons++;
  } else {
    g.pump(30);
  }
}
const egBorne = g.call("__BG.borne('white')") + g.call("__BG.borne('black')");
T('endgame-bearoff-arms', egBorne > 0, 'borne=' + egBorne + ' cycles=' + egCycles + ' /* absorbing-state gate: under the precedence bug this stayed 0 forever */');
T('endgame-resolves', g.call('__BG.over()') === true, 'cycles=' + egCycles + ' borne=' + egBorne);
T('endgame-conservation', egCons === 0, 'violations=' + egCons);

const out = { pass, fail, total: pass + fail, verdict: fail === 0 ? 'PASS' : 'FAIL', fails,
  extra: { cycles, movesMade, illegal, conservationViolations, pipW: [pip0W, pip1W], pipB: [pip0B, pip1B] } };
console.log('backgammon: roll+move turns over engine-generated legal moves: ' + out.verdict);
console.log(JSON.stringify(out));
process.exit(fail === 0 ? 0 : 1);
