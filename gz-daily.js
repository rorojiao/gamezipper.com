/* gz-daily.js — site-wide daily challenge streak system (R531 2026-11-22; REBUILT 2026-12-19)
 *
 * 2026-12-19 rebuild — the 11-22 version pointed its four cards (Wordle / Nerdle / Sudoku /
 * Word Scramble) at games that were delisted on 12-01; every card linked to /magic-sort/.
 * Now the three live boutique titles are the daily set, and completion is detected from
 * the games' own public state hook (window.__omGame.getState().phase) — no game code touched.
 *
 *   localStorage gz_daily_state = { d: 'YYYY-MM-DD', c: n, best: n, done: {nebula:1, stack:1, lab:1} }
 *   - d    = date of last activity (streak anchor)
 *   - c    = current consecutive-day streak, best = all-time best
 *   - done = which daily challenges were completed today
 *
 *   1. Any visit normalizes state (resets 'done' on date rollover; breaks streak if a day was missed)
 *   2. While a daily game is open, this script polls __omGame.getState() every 500ms and marks
 *      the challenge done the first time phase === 'win' today
 *   3. Streak +1 once per day on the FIRST completed challenge
 *   4. Renders the streak badge on game pages + powers daily-puzzle.html cards
 *   Games may still opt in explicitly with:
 *     document.dispatchEvent(new CustomEvent('gz_daily_done', {detail:{game:'nebula'}}))
 */
(function () {
  var KEY = 'gz_daily_state';
  var DAILY = [
    { id: 'nebula', path: '/2048/',        name: '2048 Nebula',        goal: 'win' },
    { id: 'stack',  path: '/tetris/',       name: 'Tetris Neon Stack',  goal: 'win' },
    { id: 'lab',    path: '/magic-sort/',   name: 'Magic Sort',         goal: 'win' }
  ];
  var BY_PATH = {}; DAILY.forEach(function (g) { BY_PATH[g.path] = g; });

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function yesterdayStr() { var d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { d: '', c: 0, best: 0, done: {} }; }
    catch (e) { return { d: '', c: 0, best: 0, done: {} }; }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function normalize(s) {
    var t = today();
    if (s.d === t) return s;
    if (s.d === yesterdayStr()) { /* streak alive, carry c */ }
    else if (s.d) { s.c = 0; /* missed a day — streak broken */ }
    s.d = t; s.done = {};
    return s;
  }
  function markDone(id) {
    var s = normalize(load());
    if (s.done[id]) return s;
    s.done[id] = 1;
    if (Object.keys(s.done).length === 1) s.c = (s.c || 0) + 1;   // +1 only on the FIRST puzzle of the day
    if (s.c > (s.best || 0)) s.best = s.c;
    save(s);
    try { if (window.gzAnalytics && window.gzAnalytics.track) window.gzAnalytics.track('daily_done', { game: id, streak: s.c }); } catch (e) {}
    return s;
  }

  // ---- UI: streak badge on game pages ----
  function renderBadge(s) {
    var chip = document.getElementById('gz-daily-streak-chip');
    if (chip) {
      var d = Object.keys(s.done).length;
      chip.textContent = '🔥 ' + (s.c || 0) + '-day streak' + (d ? ' · ' + d + '/' + DAILY.length : '');
      return;
    }
    var host = document.querySelector('.pk-actions');
    if (!host) return;
    var b = document.createElement('span');
    b.id = 'gz-daily-streak-chip';
    b.className = 'gz-daily-chip';
    b.style.cssText = 'display:inline-flex;align-items:center;gap:4px;background:rgba(251,191,36,.14);border:1px solid rgba(251,191,36,.45);color:#fde68a;border-radius:999px;padding:4px 10px;font:700 12px/1.2 system-ui,sans-serif;white-space:nowrap';
    var done = Object.keys(s.done).length;
    b.innerHTML = '🔥 ' + (s.c || 0) + '-day streak' + (done ? ' · ' + done + '/' + DAILY.length + ' today' : '');
    b.title = 'Complete today\'s daily challenges (2048 Nebula, Tetris, Magic Sort) to keep your streak alive';
    host.appendChild(b);
  }

  // ---- daily-puzzle.html cards ----
  function renderCards(s) {
    var n = Object.keys(s.done).length;
    DAILY.forEach(function (g) {
      var card = document.querySelector('[data-gz-daily="' + g.id + '"]');
      if (!card) return;
      var st = card.querySelector('.gc-state');
      if (s.done[g.id]) { card.classList.add('done'); if (st) { st.textContent = '✓ Done today'; st.className = 'gc-state done'; } }
      else { card.classList.remove('done'); if (st) { st.textContent = 'Play today\'s challenge →'; st.className = 'gc-state todo'; } }
    });
    var el = document.getElementById('gz-streak');
    if (el) el.textContent = (s.c || 0) + '-day streak · ' + n + '/' + DAILY.length + ' today' + (s.best ? ' · best ' + s.best : '');
    var td = document.getElementById('gz-today-done'); if (td) td.textContent = n + '/' + DAILY.length;
    var bs = document.getElementById('gz-best'); if (bs) bs.textContent = String(s.best || 0);
  }
  function renderAll() { var s = normalize(load()); renderBadge(s); renderCards(s); }

  // ---- event wiring (explicit opt-in) ----
  document.addEventListener('gz_daily_done', function (e) {
    var g = e && e.detail && e.detail.game;
    var hit = null; DAILY.forEach(function (d) { if (d.id === g) hit = d; });
    if (!hit) return;
    renderAll.call(null); var s = markDone(hit.id); renderBadge(s); renderCards(s);
  });

  // ---- end-of-run recommendation (D1, 2026-12-19) ----
  // The boutique games' own end card (#card, fixed, z-index 10) offers only "Play again".
  // A finished run is the strongest second-hop moment (Magic Sort real dwell ≈ 15 min).
  // Inject a "Play next" row INTO that card the first time a run ends — game code untouched.
  var NEXT_PICKS = { '/2048/': ['tetris', 'magic-sort'], '/tetris/': ['2048', 'magic-sort'], '/magic-sort/': ['2048', 'tetris'] };
  var NEXT_META = { '2048': ['🌌', '2048 Nebula', '/2048/'], 'tetris': ['🧱', 'Tetris Neon Stack', '/tetris/'], 'magic-sort': ['🧪', 'Magic Sort', '/magic-sort/'] };
  var nextInjected = false;
  function injectNext() {
    if (nextInjected) return;
    var card = document.getElementById('card');
    if (!card || card.hidden) return;
    var picks = NEXT_PICKS[location.pathname] || NEXT_PICKS[location.pathname.replace(/^\/es\//, '/')]; if (!picks) return;
    var row = document.createElement('div');
    row.id = 'gz-next-row';
    row.style.cssText = 'margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.12)';
    var HL = { '': 'PLAY NEXT', es: 'JUEGA AHORA', pt: 'JOGUE AGORA' }[/^\/(es|pt)\//.exec(location.pathname)?.[1] || ''] || 'PLAY NEXT';
    var html = '<div style="font:600 12px/1.2 system-ui,sans-serif;color:#8b93b0;margin-bottom:8px;letter-spacing:.06em">' + HL + '</div><div style="display:flex;gap:8px;justify-content:center">';
    var inEs = /^\/es\//.test(location.pathname);
    picks.forEach(function (k) { var m = NEXT_META[k]; html += '<a href="' + (inEs ? '/es' + m[2] : m[2]) + '" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#fff;text-decoration:none;font:700 12px/1.2 system-ui,sans-serif"><span style="font-size:22px">' + m[0] + '</span>' + m[1] + '</a>'; });
    html += '</div>';
    row.innerHTML = html;
    row.addEventListener('click', function (ev) { var a = ev.target.closest && ev.target.closest('a[href]'); if (a) { try { if (window.gzAnalytics && window.gzAnalytics.track) window.gzAnalytics.track('rec_click', { slot: 'end-card', target: a.getAttribute('href') }); } catch (e) {} } });
    card.appendChild(row);
    nextInjected = true;
  }

  // ---- completion detection from the game's public state hook ----
  // /es/<slug>/ pages are the same games → map them onto the daily set too
  var current = BY_PATH[location.pathname] || BY_PATH[location.pathname.replace(/^\/es\//, '/')];
  if (current) {
    var lastWinSeen = false;
    setInterval(function () {
      try {
        var om = window.__omGame;
        if (!om || typeof om.getState !== 'function') return;
        var st = om.getState();
        if (!st) return;
        if (st.phase === 'win') {
          if (!lastWinSeen) { lastWinSeen = true; var s = markDone(current.id); renderBadge(s); renderCards(s); }
        } else if (st.phase === 'playing') {
          lastWinSeen = false; nextInjected = false;   // new run — allow a fresh end-card row next time
        }
        if (st.phase === 'win' || st.phase === 'loss') injectNext();
      } catch (e) {}
    }, 500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAll); else renderAll();
})();
