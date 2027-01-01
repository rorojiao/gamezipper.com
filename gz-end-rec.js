/* gz-end-rec.js — end-of-run "Play next" for every game page (D1 generalised, 2026-12-20)
 *
 * Why: 84% of real sessions touch one game. The strongest second-hop moment is the
 * second a run ends — the player has just had a verdict and no next intention.
 * All 173 live games expose window.__omGame.getState() with phase
 * ready → playing → win|loss (verified contract). This script polls that hook and,
 * on the FIRST end of a run, slides a small "Play next" strip in over the canvas
 * (bottom centre, 2 same-genre picks + 1 wildcard), dismissible, pauses nothing.
 * Game code is not touched. Boutique titles keep their in-card row (gz-daily.js);
 * this strip is suppressed there to avoid double UI.
 * Links: on /es/ or /pt/ pages stay in-language. Embed iframes open a new tab.
 */
(function () {
  var path = location.pathname;
  var m = path.match(/^\/(?:(es|pt)\/)?([a-z0-9][a-z0-9-]{0,99})\/?(?:index\.html)?$/i);
  if (!m) return;
  var lang = m[1] || '', slug = m[2].toLowerCase();
  if (/^(2048|tetris|magic-sort)$/.test(slug)) return;   // boutique pages (any language): gz-daily already injects into #card
  var EMBED = false; try { EMBED = window.self !== window.top || /[?&]utm_medium=embed/i.test(location.search); } catch (e) { EMBED = true; }
  var L = {
    '': { h: 'Play next', all: 'All games' },
    es: { h: 'Juega ahora', all: 'Todos los juegos' },
    pt: { h: 'Jogue agora', all: 'Todos os jogos' }
  }[lang];
  var pre = lang ? '/' + lang : '';
  var CAT_PAGE = { puzzle: '/puzzle-games.html', arcade: '/arcade-games.html', casual: '/casual-games.html', card: '/card-games.html', idle: '/idle-games.html', racing: '/arcade-games.html', strategy: '/simulation-games.html', simulation: '/simulation-games.html' };
  var DERIVED = [
    ['card', /\b(card|solitaire|poker|blackjack|mahjong|solit|cartas)\b/i],
    ['idle', /\b(idle|tycoon|clicker|farm|cafe|shop|mart|bistro)\b/i],
    ['racing', /\b(rac|drift|drive|kart|rider|dash|run|courier|tails|prix|bike)\b/i],
    ['strategy', /\b(tower|defense|td\b|war|battle|siege|kingdom|commander)\b/i],
    ['arcade', /\b(shooter|sniper|blast|breakout|jump|hop|flappy|stack|bounce|slash|whack|billiard|dunk|shoot|ball|bow|knife|fight|arena)\b/i]
  ];
  function catOf(g) { var hay = (g.name + ' ' + (g.tags || []).join(' ')).toLowerCase(); for (var i = 0; i < DERIVED.length; i++) if (DERIVED[i][1].test(hay)) return DERIVED[i][0]; return 'puzzle'; }
  var shown = false, lastPhase = 'ready', playLogged = false;
  function pick(list) {
    var me = null; list.forEach(function (g) { if (g.url.replace(/\//g, '') === slug) me = g; });
    var current = (me && me.editionOf) || slug;
    var master = list.find(function(g){return g.url === '/' + current + '/';}) || me;
    var myCat = master ? catOf(master) : 'puzzle';
    list = list.filter(function(g){
      return g.status === 'live' && !g.editionOf && g.url !== '/' + current + '/';
    });
    var same = list.filter(function (g) { return g.url.replace(/\//g, '') !== slug && catOf(g) === myCat; });
    // deterministic per page so the strip is stable across runs
    function h(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return Math.abs(x); }
    var seed = h(slug), out = [];
    for (var i = 0; i < 2 && same.length; i++) out.push(same.splice(seed % same.length, 1)[0]);
    var wild = list.filter(function (g) { return out.indexOf(g) < 0 && g.url.replace(/\//g, '') !== slug; });
    while (out.length < 3 && wild.length) out.push(wild.splice(seed % wild.length, 1)[0]);
    return { picks: out.slice(0, 3), cat: myCat };
  }
  function show() {
    if (shown || EMBED) return; shown = true;
    var list = (typeof GAMES !== 'undefined' && GAMES) || window.GAMES || [];
    list = list.filter(function (g) { return g && g.status !== 'hidden'; });
    if (!list.length) return;
    var r = pick(list);
    var el = document.createElement('div');
    el.id = 'gz-end-rec';
    el.setAttribute('role', 'region'); el.setAttribute('aria-label', L.h);
    var cards = r.picks.map(function (g) {
      var href = pre + g.url, ext = EMBED ? ' target="_blank" rel="noopener"' : '';
      return '<a href="' + href + '"' + ext + ' data-gz-rec="' + g.url + '" style="display:flex;flex-direction:column;align-items:center;gap:4px;width:84px;padding:8px 4px;border-radius:10px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#fff;text-decoration:none;font:700 11px/1.2 system-ui,sans-serif;text-align:center;transition:transform .15s,border-color .15s" onmouseover="this.style.borderColor=\'#4ecdc4\';this.style.transform=\'translateY(-2px)\'" onmouseout="this.style.borderColor=\'rgba(255,255,255,.12)\';this.style.transform=\'\'">' +
        '<img src="/covers/' + g.url.replace(/\//g, '') + '.webp" alt="" width="56" height="56" loading="lazy" style="border-radius:8px;object-fit:cover;background:#1b2037">' +
        '<span style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-height:2.4em">' + String(g.name).replace(/[<>&]/g, '') + '</span></a>';
    }).join('');
    el.innerHTML = '<div style="display:flex;align-items:center;gap:10px;background:rgba(10,12,28,.94);border:1px solid rgba(78,205,196,.45);border-radius:16px;padding:10px 12px;box-shadow:0 10px 40px rgba(0,0,0,.6);backdrop-filter:blur(8px)">' +
      '<span style="color:#4ecdc4;font:800 12px/1.2 system-ui,sans-serif;letter-spacing:.06em;white-space:nowrap">' + L.h + '</span>' +
      '<div style="display:flex;gap:6px">' + cards + '</div>' +
      '<a href="' + (pre || '') + '/sitemap-page.html"' + (EMBED ? ' target="_blank" rel="noopener"' : '') + ' style="color:#a9adc4;font:600 11px/1.2 system-ui,sans-serif;text-decoration:none;white-space:nowrap">' + L.all + ' &rarr;</a>' +
      '<button type="button" aria-label="Dismiss" style="min-width:44px;min-height:44px;background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:2px 4px" onclick="var r=document.getElementById(\'gz-end-rec\');if(r)r.remove()">&times;</button></div>';
    el.style.cssText = 'position:fixed;left:50%;bottom:calc(70px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;max-width:calc(100vw - 24px);animation:gzErIn .35s cubic-bezier(.2,.9,.3,1.2) both';
    var st = document.createElement('style'); st.textContent = '@keyframes gzErIn{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}#gz-end-rec a:focus-visible,#gz-end-rec button:focus-visible{outline:3px solid #52efd7;outline-offset:1px}#gz-end-rec>div>a{display:flex;align-items:center;min-height:44px}@media(max-width:560px){#gz-end-rec{width:370px}#gz-end-rec>div{display:grid!important;grid-template-columns:1fr auto 44px;gap:4px!important;padding:4px 10px 10px!important}#gz-end-rec>div>div{grid-column:1/-1;grid-row:2}#gz-end-rec a[data-gz-rec]{width:auto!important;flex:1;min-width:0}#gz-end-rec img{width:42px;height:42px}}@media(prefers-reduced-motion:reduce){#gz-end-rec{animation:none!important}}';
    document.head.appendChild(st);
    document.body.appendChild(el);
    el.addEventListener('click', function (ev) { var a = ev.target.closest && ev.target.closest('a[data-gz-rec]'); if (a) { try { if (window.gzAnalytics && window.gzAnalytics.track) window.gzAnalytics.track('rec_click', { slot: 'end-strip', target: a.getAttribute('data-gz-rec') }); } catch (e) {} } });
    // auto-hide after 25s if ignored
    setTimeout(function () { if (el.parentNode && !el.contains(document.activeElement)) el.remove(); }, 25000);
  }
  /* Start attribution (2027-01-01). Phase alone is NOT a start: 5 of 10 sampled Cocos games report
     phase 'playing' the moment the scene mounts, with no user input at all (void-fix-the-typo,
     neon-ink-word-defense, void-merge-tower-defense, pixel-kitty-match-3d, void-mahjong-slide-pair).
     That inflated game_start for indexers and bounced visitors (void-zuma-marble-blast: 52 starts /
     7d, almost all of them non-players) and corrupted KPI I and J. Require a real pointer or key
     event inside the game surface BEFORE the first 'playing' counts. If the game is already playing
     on load, the start is attributed to the player's first input — not to page load. */
  var interacted = 0, interactedAt = 0;
  function gameSurface(el) {
    return !!(el && el.closest && el.closest('canvas, #card, #card button, #toolbar, #touch, .gz-pk-canvas-wrap, [class*="touch"], [class*="controls"], [class*="hud"], #game, .game-root, #GameCanvas'));
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab|Escape|CapsLock)$/.test(e.key || '')) return;
      if (!interacted && gameSurface(e.target)) { interacted = 1; interactedAt = performance.now(); }
    }, { capture: true, passive: true });
  });
  var n = 0;
  var t = setInterval(function () {
    try {
      var om = window.__omGame;
      if (!om || typeof om.getState !== 'function') { if (++n > 120) clearInterval(t); return; }
      var s = om.getState(); var ph = s && s.phase;
      // play telemetry for the 170 non-boutique pages (gz-growth.js only ships on 2048/tetris/magic-sort):
      // 'playing' + a real input on the game surface == the player actually started a round.
      if (ph === 'playing' && !playLogged && interacted) {
        playLogged = true;
        try { if (window.gzAnalytics && window.gzAnalytics.track) { window.gzAnalytics.track('game_ready', { ready_ms: Math.round(interactedAt || performance.now()), src: 'end-rec' }); window.gzAnalytics.track('game_start', { action: 'phase', src: 'end-rec', input: 1 }); } } catch (e) {}
      }
      if (ph === 'playing' && interacted) lastPhase = 'playing';
      if ((ph === 'win' || ph === 'loss') && lastPhase === 'playing') { show(); clearInterval(t); }
      if (++n > 720) clearInterval(t);   // 6 min cap
    } catch (e) { if (++n > 120) clearInterval(t); }
  }, 500);
})();
