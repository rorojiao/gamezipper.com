// R488 masyu deep-level replay: extract IIFE script, run in vm with DOM stubs,
// solve ALL 30 levels via production toggleEdge (fires validateSolution -> winLevel).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const html = fs.readFileSync('/home/msdn/gamezipper.com/masyu/index.html', 'utf8');
const m = html.match(/<script>\s*\(function\(\)\{[\s\S]*?\}\)\(\);\s*<\/script>/);
if (!m) { console.log('SCRIPT_NOT_FOUND'); process.exit(2); }
const script = m[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
// expose IIFE internals to the vm global for probing
const scriptExposed = script.replace(/\}\)\(\);\s*$/, "window.__M={get LV(){return LV},get ROWS(){return ROWS},get COLS(){return COLS},get solution(){return solution},get playerEdges(){return playerEdges},get won(){return won},get progress(){return progress},get showTut(){return showTut},set showTut(v){showTut=v},startLevel:startLevel,toggleEdge:toggleEdge,edgeKey:edgeKey,useHint:useHint,undo:undo};})();");

function mkEl() {
  return new Proxy({ style: {}, classList: { add(){}, remove(){}, contains(){return false} },
    getContext: () => new Proxy({}, { get: (t,p) => {
      if (p === 'canvas') return {width:100,height:100};
      if (p === 'measureText') return () => ({width:10});
      if (p === 'getImageData') return () => ({data:[]});
      return typeof p === 'string' ? function(){} : undefined;
    }, set: () => true }),
    addEventListener(){}, removeEventListener(){}, appendChild(){}, setAttribute(){},
    getBoundingClientRect: () => ({left:0,top:0,width:100,height:100}),
    innerWidth: 0, width: 100, height: 100 },
    { get: (t,p) => p in t ? t[p] : (typeof p === 'string' ? undefined : undefined), set: (t,p,v)=>{t[p]=v;return true} });
}
const store = {};
const sandbox = {
  window: null, document: { getElementById: () => mkEl(), createElement: () => mkEl(),
    addEventListener(){}, querySelector: () => mkEl(), querySelectorAll: () => [] },
  localStorage: { getItem: k => store[k] ?? null, setItem: (k,v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  requestAnimationFrame: () => 0, cancelAnimationFrame(){}, setTimeout: (f,t) => 0, clearTimeout(){}, setInterval: () => 0, clearInterval(){},
  performance: { now: () => Date.now() }, Date, Math, JSON, console,
  AudioContext: function(){ return { state:'running', currentTime:0, resume(){}, destination:{}, createOscillator: () => ({ connect(){}, start(){}, stop(){}, frequency:{setValueAtTime(){}} }), createGain: () => ({ connect(){}, gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}} }) }; },
};
sandbox.window = sandbox; sandbox.globalThis = sandbox;
sandbox.window.innerWidth = 1280; sandbox.window.innerHeight = 577;
sandbox.window.devicePixelRatio = 1;
sandbox.window.addEventListener = () => {};
vm.createContext(sandbox);
try { vm.runInContext(scriptExposed, sandbox, { timeout: 20000 }); }
catch (e) { console.log('SCRIPT_ERROR:', e.message); process.exit(2); }

// expose internals via a probe appended
const probe = `
(function(){
  var M = window.__M;
  var out = [];
  for (var i = 0; i < M.LV.length; i++) {
    M.startLevel(i);
    M.showTut = false;
    var applied = 0;
    for (var j = 0; j < M.solution.length; j++) {
      var k = M.solution[j];
      if (!M.playerEdges[k]) { M.toggleEdge(k, false); applied++; }
      if (M.won) break;
    }
    out.push({ lvl: i, name: M.LV[i].n, grid: M.ROWS + 'x' + M.COLS, solutionEdges: M.solution.length, applied: applied, won: M.won, stars: M.progress.stars[i] });
    if (!M.won) break;
  }
  return out;
})()
`;
let res;
try { res = vm.runInContext(probe, sandbox, { timeout: 120000 }); }
catch (e) { console.log('PROBE_ERROR:', e.message); process.exit(2); }
let pass = 0;
for (const r of res) { console.log(`L${String(r.lvl).padStart(2)} ${r.grid.padEnd(6)} sol=${r.solutionEdges} won=${r.won} stars=${r.stars} ${r.name}`); if (r.won) pass++; }
console.log(`masyu engine-replay: ${pass}/${res.length} levels won via production toggleEdge path`);
const prog = JSON.parse(store['masyu_progress'] || '{}');
console.log('progress persisted: done=' + (prog.done||[]).length + ' v=' + prog.v);
process.exit(pass === res.length && res.length === 30 ? 0 : 1);
