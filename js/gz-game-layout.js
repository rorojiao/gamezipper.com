/* gz-game-layout.js — Poki-aligned GAME page layout (layout goal 2026-12-02). Vanilla JS; never touches game source.
   Wraps the existing game element (#GameDiv | .game-root | canvas) into .gz-pk-canvas-wrap (grid centered, letterboxed by orientation),
   adds: fixed left rail (logo/search/5 recs) · title bar (icon/title/category/fullscreen/restart) · below shelf (≥10 recs from trending.json,
   excluding current slug) · keeps existing ads/SEO blocks. Orientation = portrait if viewport or canvas is taller than wide, else landscape. */
(function () {
  var body = document.body; if (!body || body.classList.contains('gz-pk-game')) return;
  var slug = (location.pathname.match(/^\/([a-z0-9][a-z0-9-]{0,99})\/?(?:index\.html)?$/i) || [])[1]; if (!slug) return; slug = slug.toLowerCase();
  // Pick the GAME element: Cocos GameDiv / game-root container, else the LARGEST canvas (games may have hidden helper canvases like poster/minimap).
  var game = document.querySelector('#GameDiv') || document.querySelector('#Cocos2dGameContainer');
  if (!game) {
    var canvases = [...document.querySelectorAll('canvas')].filter(function (c) { return c !== document.getElementById('start') || true; });
    // prefer a canvas inside .game-root/.app/#game container; else largest by attribute size (intrinsic, independent of CSS)
    var root = document.querySelector('.game-root, #gameRoot, #app, #game, main');
    if (root && root.querySelector('canvas')) game = root.querySelector('canvas');
    else if (canvases.length) {
      // helper canvases (poster / result item / next-piece preview / icon) are NOT the game: silent-running's #posterCanvas is 900x1200 and outranked #gameCanvas.
      var isHelper = function (c) { var n = ((c.id || '') + ' ' + (c.className || '') + ' ' + (c.parentElement ? (c.parentElement.id + ' ' + c.parentElement.className) : '')).toLowerCase(); return /poster|result|preview|next-?(box|piece|canvas|block)|^next$|thumb|icon|splash|minimap|avatar|face|item-?canvas|items?-?(hero|box)|overlay|particle|fx-/.test(n); };
      var live = canvases.filter(function (c) { return !isHelper(c); });
      var pick = function (list) { return list.slice().sort(function (a, b) { var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); var sa = (ra.width * ra.height) || (a.width * a.height), sb = (rb.width * rb.height) || (b.width * b.height); return sb - sa; })[0]; };
      game = (live.length ? pick(live) : pick(canvases)) || canvases[0];
      // DOM apps built around a canvas (silent-running: .app-shell > .console-chassis > #arenaFrame > #gameCanvas, HUD/tabs/buttons as siblings):
      // wrapping the bare canvas stretches it and strands the game's own chrome above the wrap. If the canvas sits inside a body-level app shell
      // that carries real controls, move THAT (the game keeps its own layout); the shell is then treated like a .game-root.
      try { var shell = null, e = game.parentElement; while (e && e !== document.body) { shell = e; e = e.parentElement; }
        if (shell && shell !== game) { var r = shell.getBoundingClientRect(); var controls = shell.querySelectorAll('button, [role=button], .tab, [role=tab]'); if (controls.length >= 3 && r.width >= Math.min(innerWidth * 0.5, 400)) game = shell; } } catch (err) {}
    }
    // If the root wraps the canvas and is not the canvas itself, move the WHOLE root so the game keeps its CSS context.
    if (root && game && root !== game && root.contains(game) && root.tagName !== 'MAIN') game = root;
  }
  if (!game) return;
  body.classList.add('gz-pk-game');
  // Third-party Cocos packages ship their original publisher's exit links ("exitFromGame → shootballista.ir", "more games → game.udutou.com").
  // A player pressing exit/more-games must land on OUR home page, never be drained to another portal (and exitFromGame also wipes localStorage).
  // Runtime guard, no game source touched: any navigation to an off-site URL from inside a game page is rerouted to the home page.
  (function keepPlayersOnSite() {
    var HOME = '/';
    var offSite = function (url) { try { var u = new URL(String(url), location.href); return u.origin !== location.origin && !/(^|\.)gamezipper\.com$/i.test(u.hostname); } catch (e) { return false; } };
    var open = window.open; window.open = function (url) { if (offSite(url)) { try { if (window.__gzJourney) window.__gzJourney.blockedExit = String(url).slice(0, 80); } catch (e) {} return window.self === window.top ? open.call(window, HOME, '_self') : null; } return open.apply(window, arguments); };
    var guard = function (win) { try { if (!win || win.__gzExitGuard) return; win.__gzExitGuard = 1; win.addEventListener('beforeunload', function (e) { try { var to = window.__gzNavTo; if (to && offSite(to)) { window.__gzNavTo = null; e.stopImmediatePropagation(); } } catch (err) {} }, true); } catch (e) {} };
    guard(window);
  })();
  // runtime English layer for Cocos Labels (covers text inside packed resources the file-level pass can't reach)
  var cocos = !!document.querySelector('#GameCanvas, #Cocos2dGameContainer, #GameDiv');
  if (cocos && !document.querySelector('script[src^="/js/cocos-i18n.js"]')) {
    var i18n = document.createElement('script');
    i18n.src = '/js/cocos-i18n.js?v=20261220P3';
    document.head.appendChild(i18n);
  }
  // --- build structure around the game element (move, never modify) ---
  var stage = document.createElement('main'); stage.className = 'gz-pk-stage'; stage.setAttribute('role', 'main');
  var wrap = document.createElement('div'); wrap.className = 'gz-pk-canvas-wrap'; wrap.setAttribute('data-orient', 'landscape');
  var titlebar = document.createElement('div'); titlebar.className = 'gz-pk-titlebar';
  var below = document.createElement('section'); below.className = 'gz-pk-below'; below.setAttribute('aria-label', 'Recommended games');
  game.parentNode.insertBefore(stage, game);
  wrap.appendChild(game); stage.appendChild(wrap); stage.appendChild(titlebar); stage.appendChild(below);
  body.appendChild(stage);
  // Legacy ad/SEO blocks (injected earlier at body end) must come AFTER the stage (poki: canvas → title → recs → text/ads).
  ['gz-ad-below-game-wrap', 'gz-ad-bottom'].forEach(function (id) { var el = document.getElementById(id); if (el) body.appendChild(el); });
  // --- orientation: from the game's own canvas box once it has size; default by aspect of the wrap ---
  // Orientation: catalog metadata (games-data orient, from OpenGame game.json) is authoritative; else intrinsic canvas ratio.
  var LIST0 = ((typeof GAMES !== 'undefined' && GAMES) || window.GAMES || []).filter(function (g) { return g.status !== 'hidden'; });
  var meta0 = LIST0.filter(function (g) { return g.url.replace(/\//g, '') === slug; })[0];
  function setOrient() {
    var o = meta0 && meta0.orient;
    if (o !== 'portrait' && o !== 'landscape') {
      var c = game.tagName === 'CANVAS' ? game : game.querySelector('canvas');
      var ow = c && c.width && c.height ? c.width / c.height : (innerHeight > innerWidth ? 9 / 16 : 16 / 9);
      o = ow < 1 ? 'portrait' : 'landscape';
    }
    wrap.setAttribute('data-orient', o);
  }
  setOrient();
  // Full-screen games: titles whose client.js measures with innerWidth/innerHeight and reads e.clientX as the logical x (2048 / tetris / magic-sort).
  // Squeezing their canvas into the rail column breaks pointer mapping (clicks land off-target). Keep the canvas at viewport size; rail + titlebar
  // float above it. Detection: the game canvas has no explicit width/height and the page script references innerWidth + clientX.
  try {
    var fsGame = document.querySelector('.gz-pk-canvas-wrap > canvas');
    var inline = [...document.scripts].map(function (s) { return s.src; }).join(' ');
    var needsFs = /\/2048\/|\/tetris\/|\/magic-sort\/|\/neon-shanghai-vice\/|\/arcane-daily-drift-3d\//.test(location.pathname) || (/client\.js/.test(inline) && !document.querySelector('#GameDiv, #Cocos2dGameContainer'));
    if (needsFs && fsGame) { document.body.classList.add('gz-pk-fullscreen-game'); wrap.setAttribute('data-fullscreen', '1'); }
  } catch (e) {}
  // Cocos 2.x (#Cocos2dGameContainer): the engine sizes its canvas from the container at boot (resizeWithBrowserSize). After our layout
  // constrains the container to the game's aspect, nudge the engine so the canvas follows (otherwise a 750x1334 portrait game keeps a
  // landscape-sized canvas and gets cropped). Runs once the runtime is up, and again on resize.
  function fitCocos2() {
    var c2 = document.getElementById('Cocos2dGameContainer'); if (!c2 || !window.cc || !cc.view || !cc.view.getDesignResolutionSize) return false;
    var d = cc.view.getDesignResolutionSize(); if (!d || !d.width) return false;
    // The engine's design size can be a transient landscape default during boot; the catalog orientation (setOrient) is authoritative.
    var port = wrap.getAttribute('data-orient') === 'portrait'; var ar = port ? 9 / 16 : 16 / 9;
    var arDesign = d.width / d.height; if (Math.abs(arDesign - ar) > 0.05 && Math.abs(arDesign - ar) > Math.abs((1 / arDesign) - ar)) { /* keep catalog */ } else ar = arDesign;
    var fr = wrap.querySelector(':scope > .gz-c2-frame'); if (!fr) { fr = document.createElement('div'); fr.className = 'gz-c2-frame'; fr.style.cssText = 'position:relative;display:block;justify-self:center;align-self:center;overflow:hidden'; wrap.insertBefore(fr, c2); }
    if (c2.parentNode !== fr) fr.appendChild(c2);
    // repoint the engine's frame at our aspect box (it captured the wrap at boot) so _initFrameSize reads the game-sized box, not the wrap.
    try { if (cc.game && cc.game.frame !== fr) cc.game.frame = fr; } catch (e) {}
    // the engine may have written its frame size inline onto the wrap (it treats the container's parent as cc.game.frame at boot) — undo that.
    try { if (wrap.style.width || wrap.style.height) { wrap.style.width = ''; wrap.style.height = ''; } } catch (e) {}
    var wb = wrap.getBoundingClientRect(); if (wb.width < 50 || wb.height < 50) return false;
    var fw = Math.min(wb.width, wb.height * ar), fh = fw / ar;
    if (Math.abs(fr.offsetWidth - fw) > 1 || Math.abs(fr.offsetHeight - fh) > 1) { fr.style.width = Math.round(fw) + 'px'; fr.style.height = Math.round(fh) + 'px'; }
    try { if (cc.view._resizing) return true; cc.view.setFrameSize(Math.round(fw), Math.round(fh)); cc.view.setDesignResolutionSize(d.width, d.height, cc.ResolutionPolicy.SHOW_ALL); } catch (e) {}
    // SHOW_ALL pads the container to the frame; pin the container to the frame box so nothing spills past it.
    try { c2.style.width = Math.round(fw) + 'px'; c2.style.height = Math.round(fh) + 'px'; c2.style.margin = '0'; c2.style.padding = '0'; c2.style.transform = 'none'; } catch (e) {}
    return true;
  }
  // keep re-fitting while the engine boots (splash → design resolution → policy), then on resize. Idempotent.
  if (cocos) (function waitC2() { var tries = 0; var tick = function () { try { fitCocos2(); fitCocos3(); } catch (e) {} if (++tries < 40) setTimeout(tick, 300); }; tick(); })();
  if (cocos) window.addEventListener('resize', function () { setTimeout(fitCocos2, 120); setTimeout(fitCocos3, 120); });
  // Engine compatibility shim (no game source touched): Cocos 3.8 removed MeshRenderer.lightmapSettings (→ bakeSettings). Games built against
  // 3.7 still write `meshRenderer[i].lightmapSettings.bakeable = true` → "Cannot set properties of undefined (setting 'bakeable')" pageerror
  // storms on every model init (turbo-dino-merge-evolution et al.). Alias the removed property to its replacement.
  function shimCocos38() {
    try { var MR = cc.MeshRenderer || (cc.js && cc.js.getClassByName && cc.js.getClassByName('cc.MeshRenderer')); if (!MR || !MR.prototype) return false; var pr = MR.prototype; if (pr.lightmapSettings !== undefined) return true;
      Object.defineProperty(pr, 'lightmapSettings', { configurable: true, enumerable: false, get: function () { if (!this.bakeSettings) { try { var BS = cc.ModelBakeSettings || (cc.js && cc.js.getClassByName && cc.js.getClassByName('cc.ModelBakeSettings')); this.bakeSettings = BS ? new BS() : { bakeable: false }; } catch (e) { this.bakeSettings = { bakeable: false }; } } return this.bakeSettings; }, set: function (v) { this.bakeSettings = v; } });
      return true; } catch (e) { return false; }
  }
  if (document.getElementById('GameDiv')) (function waitShim() { var tries = 0; var tick = function () { try { if (!shimCocos38() && ++tries < 40) setTimeout(tick, 300); } catch (e) { if (++tries < 40) setTimeout(tick, 300); } }; tick(); })();
  // Cocos 3.x (#GameDiv > #Cocos3dGameContainer > #GameCanvas, cc_exact_fit_screen): the engine sizes its frame from #GameDiv at boot and
  // maps pointer events through that frame. Our CSS letterboxes the <canvas> to the catalog aspect (9:16), so on a landscape desktop the frame
  // stayed 1280x800 while the element was 450x800 → every tap landed at the wrong game coordinate (start button unpressable).
  // Fit #GameDiv to the same aspect box and tell the engine, so frame == element (same approach as fitCocos2).
  function fitCocos3() {
    var gd = wrap.querySelector(':scope > #GameDiv'); if (!gd || !window.cc || !cc.screen || typeof cc.screen.init !== 'function' || !cc.settings || !cc.settings._settings) return false;
    // Engine model: cc_exact_fit_screen="true" → the screen adapter's window type is BrowserWindow (frame = window.innerWidth/innerHeight, every frame)
    // and pointer events are mapped through that frame. Our layout letterboxes the canvas to the catalog aspect, so on desktop the frame (1280x800)
    // ≠ the element (450x800) → every tap landed at the wrong game coordinate (start button unpressable), and the portrait design was cut to 750x469.
    // Switch the adapter to SubFrame (frame = #GameDiv box) — the engine's own documented mode for embedded play — and let it re-read the frame.
    var scr = cc.settings._settings.screen; if (!scr) return false;
    var first = scr.exactFitScreen !== false;
    if (!first && gd.getAttribute('data-gz-subframe') === '1') { // already switched: only re-sync when the wrap box changed (resize / rail collapse)
      var key = Math.round(wrap.getBoundingClientRect().width) + 'x' + Math.round(wrap.getBoundingClientRect().height);
      if (gd.getAttribute('data-gz-subframe') === key) return true;
      try { cc.screen.init(); } catch (e) { return false; }
      gd.setAttribute('data-gz-subframe', key); return true;
    }
    try { scr.exactFitScreen = false; cc.screen.init(); } catch (e) { return false; }
    gd.setAttribute('data-gz-subframe', Math.round(wrap.getBoundingClientRect().width) + 'x' + Math.round(wrap.getBoundingClientRect().height));
    // the engine writes its own frame size onto #GameDiv / the canvas (the pre-switch 1280x800) — drop it so our aspect CSS wins
    try { gd.style.width = ''; gd.style.height = ''; gd.style.margin = ''; var cv = gd.querySelector('canvas'); if (cv && cv.getAttribute('style')) { cv.style.width = ''; cv.style.height = ''; } } catch (e) {}
    return true;
  }
  // Keep the current game controls and page level overlays in the same fullscreen root.
  var framed = window.self !== window.top;
  if (framed) document.documentElement.setAttribute('data-gz-embed', '1');
  var LIST = LIST0.filter(function (g) { return g.status === 'live'; });
  var meta = meta0 || { name: slug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }) };
  // Editions can have older category tags. Recommend by the actual game,
  // and give the player a direct way to identify its original entry.
  var primary = meta.editionOf && LIST.find(function (g) { return g.url === '/' + meta.editionOf + '/'; });
  var source = primary || meta;
  var category = { puzzle: 'Puzzle', arcade: 'Arcade', casual: 'Casual', card: 'Card', idle: 'Idle', simulation: 'Simulation' }[source.cat];
  var catHref = category ? '/' + source.cat + '-games.html' : '/';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(name) {
    var lines = {
      home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
      search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
      expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
      shrink: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
      restart: 'M4 4v6h6M4.5 10a8 8 0 1 1 1 7',
      next: 'M5 5v14l10-7zM19 5v14',
      arrow: 'M4 12h16m-7-7 7 7-7 7',
      grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
      close: 'M6 6l12 12M18 6 6 18',
      menu: 'M4 6h16M4 12h16M4 18h16'
    };
    return '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + lines[name] + '"/></svg>';
  }
  function action(id, label, image) {
    return '<button type="button" id="' + id + '" title="' + label + '" aria-label="' + label + '">' + icon(image) + '</button>';
  }
  var bySlug = {};
  LIST.forEach(function (g) { bySlug[g.url.replace(/\//g, '')] = g; });
  var others = Object.keys(bySlug).filter(function (s) { return s !== (meta.editionOf || slug) && !bySlug[s].editionOf; });
  var same = others.filter(function (s) { return bySlug[s].cat === source.cat; });
  var candidates = same.length ? same : others;
  var next = bySlug[candidates[Math.floor(Math.random() * candidates.length)]];
  var rail, picker, openPicker;
  if (!framed) {
    rail = document.createElement('aside');
    rail.className = 'gz-pk-side';
    rail.setAttribute('aria-label', 'Browse games');
    rail.innerHTML = '<a class="pk-logo" href="/" title="GameZipper home" aria-label="GameZipper home"><img src="/gz-mark.svg" width="48" height="48" alt="">Home</a>' +
      '<a class="pk-search" href="/#pk-search" title="Search games">' + icon('search') + 'Search</a>' +
      '<nav class="pk-rail" aria-label="Recommended games"></nav>';
    body.insertBefore(rail, body.firstChild);
    titlebar.setAttribute('role', 'group');
    titlebar.setAttribute('aria-label', 'Game controls');
    titlebar.innerHTML = '<a class="pk-back" href="/" title="Back to all games" aria-label="Back to all games">' + icon('home') + '</a>' +
      '<img class="pk-icon" alt="" src="/covers/' + (meta.editionOf || slug) + '.webp" width="44" height="44">' +
      '<div class="pk-details"><div class="pk-name" title="' + esc(meta.name) + '">' + esc(meta.name) + '</div>' +
      (primary ? '<a class="pk-cat" href="' + primary.url + '">Version of ' + esc(primary.name) + '</a>'
        : '<a class="pk-cat" href="' + catHref + '">' + (category ? category + ' games' : 'All games') + '</a>') + '</div>' +
      '<div class="pk-actions">' + action('pk-restart', 'Restart game', 'restart') +
      (document.fullscreenEnabled ? action('pk-fullscreen', 'Enter fullscreen', 'expand') : '') +
      (next ? '<a id="pk-next" href="' + next.url + '" title="Next game · ' + esc(next.name) + '" aria-label="Next game · ' + esc(next.name) + '">' + icon('next') + '<span>Next</span></a>' : '') + '</div>';
    titlebar.querySelector('#pk-restart').addEventListener('click', function () { location.reload(); });
    var fsButton = titlebar.querySelector('#pk-fullscreen');
    if (fsButton) {
      fsButton.addEventListener('click', function () {
        var request = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
        if (request) request.catch(function () { fsButton.hidden = true; });
      });
      document.addEventListener('fullscreenchange', function () {
        var active = !!document.fullscreenElement;
        var label = active ? 'Exit fullscreen' : 'Enter fullscreen';
        fsButton.title = label;
        fsButton.setAttribute('aria-label', label);
        fsButton.innerHTML = icon(active ? 'shrink' : 'expand');
      });
    }
    // Full-viewport games use raw screen coordinates. Retract floating controls while
    // playing without resizing the canvas. Restore the controls by touch or Escape.
    if (body.classList.contains('gz-pk-fullscreen-game')) {
      var handle = document.createElement('button');
      handle.type = 'button';
      handle.className = 'gz-restore-controls';
      handle.title = 'Show game controls';
      handle.setAttribute('aria-label', handle.title);
      handle.innerHTML = icon('menu');
      handle.hidden = true;
      body.insertBefore(handle, stage);
      // The page cannot scroll in this mode. Keep fallback links out of the tab
      // order and expose the recommendations through a native modal instead.
      below.setAttribute('inert', '');
      picker = document.createElement('dialog');
      if (typeof picker.showModal === 'function') {
        picker.id = 'gz-game-picker';
        picker.setAttribute('aria-labelledby', 'gz-picker-heading');
        picker.innerHTML = '<div class="gz-picker-head"><h2 id="gz-picker-heading">More games</h2>' +
          action('gz-close-picker', 'Close game list', 'close') + '</div>' +
          (primary ? '<a class="gz-base-game" href="' + primary.url + '">Original game · ' + esc(primary.name) + '</a>' : '') +
          '<div class="gz-picker-list"></div><div class="gz-picker-foot">' +
          '<a href="/">All games ' + icon('arrow') + '</a><a href="/blog.html">Game guides ' + icon('arrow') + '</a></div>';
        body.appendChild(picker);
        titlebar.querySelector('.pk-actions').insertAdjacentHTML('afterbegin', action('pk-more', 'More games', 'grid'));
        openPicker = titlebar.querySelector('#pk-more');
        openPicker.setAttribute('aria-haspopup', 'dialog');
        openPicker.setAttribute('aria-controls', picker.id);
        openPicker.addEventListener('click', function () {
          picker.showModal();
          picker.querySelector('.gz-picker-list').scrollTop = 0;
        });
        picker.querySelector('#gz-close-picker').addEventListener('click', function () { picker.close(); });
        picker.addEventListener('click', function (e) {
          if (e.target !== picker) return;
          var r = picker.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) picker.close();
        });
        picker.addEventListener('close', function () { openPicker.focus({ preventScroll: true }); });
        ['keydown', 'keyup', 'pointerdown', 'pointerup', 'click'].forEach(function (type) {
          picker.addEventListener(type, function (ev) { ev.stopPropagation(); });
        });
      } else { picker = null; }
      function compact(on) {
        body.classList.toggle('gz-playing-focus', on);
        handle.hidden = !on;
      }
      function restore() {
        compact(false);
        (openPicker || titlebar.querySelector('#pk-next') || titlebar.querySelector('.pk-back')).focus({ preventScroll: true });
      }
      handle.addEventListener('click', restore);
      document.addEventListener('pointerdown', function (ev) {
        if (wrap.contains(ev.target) ||
          (!document.documentElement.dataset.board && ev.target.closest('#card button, #start'))) compact(true);
      }, { passive: true, capture: true });
      // A disabled or cancelled press must leave navigation available.
      document.addEventListener('click', function (ev) {
        if (document.documentElement.dataset.board && ev.target.id === 'start' && !ev.target.disabled) compact(true);
      }, true);
      // On a slow connection the first move can precede this layout script.
      if (document.documentElement.dataset.board && document.querySelector('#card[hidden]')) compact(true);
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !handle.hidden) restore();
      });
    }
  }
  if (window.self === window.top && !document.prerendering) {
    try {
      var recent = JSON.parse(localStorage.getItem('gz_recent_games') || '[]') || [];
      recent = recent.filter(function (r) {
        return r !== slug && !(r && typeof r === 'object' && (r.slug === slug || (r.url || '').replace(/\//g, '') === slug));
      });
      recent.unshift(slug);
      localStorage.setItem('gz_recent_games', JSON.stringify(recent.slice(0, 12)));
    } catch (e) {}
  }
  // Keep the existing ad slot independent of rendered recommendation links.
  function cardHtml(s) {
    var g = bySlug[s];
    return '<a class="pk-card" href="' + g.url + '" title="' + esc(g.name) + '"><div class="pk-art"><img loading="lazy" decoding="async" src="/covers/' + s + '.webp" alt="" width="320" height="320"><div class="pk-play" aria-hidden="true"><span>Play</span></div></div><div class="pk-title">' + esc(g.name) + '</div></a>';
  }
  function recommend(T) {
    var ranked = (T.items || []).map(function (i) { return i.slug; }).concat(others).filter(function (s, i, all) {
      return others.indexOf(s) !== -1 && all.indexOf(s) === i;
    });
    var recs = ranked.filter(function (s) { return bySlug[s].cat === source.cat; })
      .concat(ranked.filter(function (s) { return bySlug[s].cat !== source.cat; })).slice(0, 12);
    if (rail) {
      rail.querySelector('.pk-rail').innerHTML = recs.slice(0, 5).map(function (s) {
        var g = bySlug[s];
        return '<a href="' + g.url + '" title="' + esc(g.name) + '"><img loading="lazy" src="/covers/' + s + '.webp" alt="" width="64" height="64"><span>' + esc(g.name) + '</span></a>';
      }).join('');
    }
    var links = framed || picker ? '' : '<div class="pk-recs"><div class="pk-shelf-h"><h2>More games to try</h2><a href="' + catHref + '">See all ' + icon('arrow') + '</a></div><div class="pk-track">' + recs.map(cardHtml).join('') + '</div></div>';
    below.innerHTML = links + '<div class="pk-ad-slot" aria-label="Advertisement"><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-8346383990981353" data-ad-slot="1099212472" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});<\/script></div>';
    if (!framed) {
      if (picker) {
        var list = picker.querySelector('.gz-picker-list');
        if (!picker.open) list.innerHTML = recs.map(cardHtml).join('');
      }
      below.dataset.recCount = String(recs.length);
      below.dataset.recs = recs.join(',');
    }
  }
  if (picker) picker.querySelector('.gz-picker-list').innerHTML = same.concat(others.filter(function (s) { return same.indexOf(s) < 0; })).slice(0, 12).map(cardHtml).join('');
  if (framed) recommend({});
  else fetch('/js/trending.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })
    .catch(function () { return {}; }).then(recommend);
})();
