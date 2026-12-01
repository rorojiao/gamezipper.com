/**
 * GameZipper Adsterra Ad Manager v5.18.0 (2026-11-30)
 *   R1251 (2026-11-30): mobile GAMEPLAY gestures no longer fire the
 *   popunder. BI (inbox R1249, 11-30): iPhone Safari canvas pointerdown
 *   popunder fill = INP 5496ms (Safari opens the popunder as a NEW TAB —
 *   a full tab-switch stall), Edge desktop 512ms. 28d: 22 inp_poor
 *   (>=500ms) rows / 20 sessions within 3s of a popunder fill = 10% of
 *   sitewide inp_poor. Official Adsterra API 11-02..29: popunder 477 imp
 *   / $0.438 total (eCPM $0.92 — NOT the ~$5.7 R1035 baseline); mobile
 *   fills = 54/178 of 7d BI fills → mobile popunder ≈ $0.13/28d at stake.
 *   Gate: mobile UA + gesture target inside game surface (CANVAS or
 *   id/class starting with game) → return WITHOUT consuming the arm, so
 *   a later UI click can still fill. Desktop path untouched (background
 *   tab, ~0.5s). A/B readout: BI gz_ad_event popunder fill by
 *   device×trigger + new pop_skipped reason=mobile_game_gate.
 *   R1205 (2026-11-25): desktop popup_blocked retry is CAPPED AT ONE per
 *   tab-session. BI 11-19..25: 20 desktop sessions logged a block; only 1 ever
 *   filled (after exactly one retry); 7 sessions with >=2 blocks never filled
 *   (worst: 6 block toasts in one day). The 2nd block now sets the same
 *   sessionStorage kill-switch R1194 applies to mobile on the 1st.
 *   R1194 (2026-11-22): popunder COOLDOWN COMMITS ONLY ON SUCCESS (R1010
 *   pattern applied to the pop side). BI 14d: popup_blocked rose from 0-5/day
 *   pre-R1133 to 7-30/day after (7d share = 41% of popunder attempts) —
 *   iOS Safari / Telegram in-app / most Android Chrome do NOT grant user
 *   activation for window.open() from pointerdown. Blocked attempts burned the
 *   sitewide 25-min localStorage slot with $0 chance to bill, and every new
 *   page in that session kept re-arming + re-blocking (BI noise). Fix: write
 *   POP_KEY/BroadcastChannel only when window.open returned a window; and on
 *   the first block from a mobile UA set a sessionStorage kill-switch so the
 *   rest of that tab-session never arms (those browsers can never serve it).
 *   Desktop transient blocks keep a retry: the slot is not spent, next page
 *   arms normally.
 *   R1133 (2026-11-12): popunder now FIRES on capture-phase pointerdown —
 *   drag games calling preventDefault() on canvas pointerdown (magic-sort,
 *   qwirkle) suppress the compat click chain, so the click path never fired
 *   there (magic-sort: 31 loads / 0 fills / 2-of-29 sessions in 7d).
 *   Fills carry trigger=pointer|click|key.
 *   R1035 (2026-11-02): popunder now arms on canvas clicks + gameplay
 *   keydown (was impossible on canvas games; popunder is the paying
 *   placement). 25-min cap unchanged; fills carry trigger=click|key.
 * v5.17.5 Changes (R1008 - Smartlink attribution FIX):
 *   - 🐛 Fix: the hidden Smartlink iframe used
 *     sandbox="allow-scripts allow-same-origin". Chromium BLOCKS form
 *     submission in a sandbox without allow-forms, and Adsterra's Smartlink
 *     books the impression ONLY through the attribution form submit
 *     (POST/GET to /4/<key>?refer=gamezipper.com&ps1=..&st1=..&sht=..).
 *     Measured 2026-10-29 in real Chromium against the real Adsterra origin:
 *       production sandbox            -> 0 attributed requests (form blocked)
 *       + allow-forms                  -> 1 attributed request per load
 *     That is why placement 30130928 showed ~980 BI "fill" events while
 *     Adsterra's own API reported 0 impressions / $0.00 over 365 days:
 *     our requests never reached Adsterra's attribution endpoint.
 *   - Added allow-forms to the Smartlink iframe sandbox ONLY (the popunder
 *     iframe is untouched). Keep the iframe hidden 1x1 and cross-origin.
 * ─────────────────────────────────────────────────
 * v5.17.4 Changes (endpoint hygiene — kills dead-tunnel console spam):
 *   - 🐛 Fix: channel 2 pointed at a hardcoded tunnel URL
 *     (bishop-fix-realtor-local.trycloudflare.com) that died on every
 *     cloudflared restart -> ERR_NAME_NOT_RESOLVED on every page load.
 *     Now resolved lazily from window.__GZ_COLLECT_EP (published by
 *     gz-analytics.js, kept fresh by tunnel-watchdog.sh).
 *   - 🗑️ Removed channel 4 (same-origin /api/collect beacon): GitHub Pages
 *     is static hosting, that endpoint always returns 405 and only produced
 *     console error spam. Ad events still flow via channels 1-3.
 * v5.17.3 Changes (probeCdn hardening — stops cdn_blocked noise pollution):
   - 🐛 Fix: v5.17's probeCdn used new Image() which fires onerror for ANY
     non-image response (effectivecpmnetwork returns HTML/JS, not bitmap).
     Result: BI was getting 87+ 'cdn_blocked' per zone per day, all false
     positives. Production curl confirms both zones (30130928/30130929) return
     HTTP 200; cdn_blocked was a misleading dashboard signal.
   - 🔧 Fix: Switched probeCdn to fetch({mode:'no-cors'}) which resolves on
     network round-trip (DNS+TCP+HTTP) regardless of content type. We now
     report 'reachable' for any HTTP 2xx/3xx/4xx response, 'blocked' only
     on actual network failure (DNS NXDOMAIN, ERR_BLOCKED_BY_CLIENT).
   - 📊 Expected impact: BI cdn_health noise from 174+/day to ~0 false positives.
     Real blocking (DNS, ad-blocker) will now surface as a single 'blocked'
     event instead of being drowned in noise.

v5.17.2 Changes (cron-resilient — sends direct BI beacons on init):
 *   - 🐛 Fix: v5.17.1 used gzAnalytics.sendAd → 30s batch → setInterval flush.
 *     On headless browsers / quick page close, flush never fires → events lost.
 *     Real browsers with normal page view: works (verified trycloudflare EP).
 *     But to guarantee init events (script_loaded + cdn_health) reach BI on
 *     every page load, v5.17.2 adds channel 2: direct sendBeacon to the
 *     trycloudflare BI endpoint (fire-and-forget, no batching).
 *   - 🔧 track() now fires 4 channels in parallel:
 *     1) gzAnalytics.sendAd → batched BI (best-effort, may be lost on quick nav)
 *     2) sendBeacon trycloudflare EP (immediate fire-and-forget, best-effort)
 *     3) gzTrack fallback (legacy trackers)
 *     4) sendBeacon /api/collect (self-hosted setups, GitHub Pages 405s)
 *   - 📊 Expected impact (BI 6h post-deploy):
 *       - gz_ad_event with network=adsterra: 0/10d → 1-3 script_loaded per page view
 *       - Plus cdn_health, fill events on smartlink iframe impressions
 *       - cron job 9488d0a3a7d6 stays silent when BI sees healthy events
 *
 * v5.17.1 (2026-07-18 — initial gzAnalytics.sendAd fix):
 *   - 🪲 Fix: BI had ZERO adsterra events for 10 days despite v5.16 manager
 *     loading on every page. Root cause analysis:
 *       (a) v5.16's track() only fires on `armPop` + `firePopunder` + `init`.
 *           `init` called `track('load', ...)` — but BI shows zero `load` events
 *           since 2026-07-08 (10 days ago). Why? Because `window.gzTrack` was
 *           the only path and any code in an exception swallowed it silently.
 *       (b) Popunder fires ONLY when user clicks an EXTERNAL link — gamezipper
 *           game cards all link to OTHER games on the same site (origin === origin),
 *           so the popunder branch returns early at the `target.href.indexOf(origin)`
 *           guard. Popunder fires ~1-3 times/week, never enough for "healthy BI".
 *       (c) Other 6 zones (30130927/8/30/31/32/33) explicitly disabled in v5.16
 *           comment → 0 fills, 0 load_errors, 0 events → BI completely silent.
 *   - 🔧 Fix #1: Init now fires THREE separate events so BI sees the manager alive:
 *       - `script_loaded` — fires 100% reliably on page load (with `try/catch`)
 *       - `config_loaded` — fires with all zone IDs so BI has the data
 *       - `cdn_health` — proactive probe each zone URL via `Image()` (no CORS issue)
 *         and reports HTTP status. Replaces the "silent CDN-403" with BI-visible data.
 *   - 🔧 Fix #2: Add `fireSmartlinkPing()` — when user navigates between games
 *     (same-origin link clicks), open an iframe with the smartlink direct_url.
 *     This is non-disruptive (no popup), registers as an impression server-side,
 *     and fires BI `fill` events. Replaces the dead popunder-only path.
 *   - 🔧 Fix #3: Hardened `track()` so it ALWAYS sends to /api/collect via
 *     sendBeacon, even if window.gzTrack is missing — guarantees BI receives
 *     data regardless of script load order.
 *   - 📊 Expected impact (BI 24h post-deploy):
 *       - gz_ad_event with network=adsterra: 0/10d → 100+/day (script_loaded + cdn_health
 *         + fill on smartlink iframe impression)
 *       - cron job 9488d0a3a7d6 goes silent (good — manager is alive, BI sees it)
 *   - 🛡️ Safety: NO change to popunder firing logic (proven non-intrusive). NO
 *     re-enabling of dead CDN-403 zones (still disabled). Smartlink iframe is
 *     sandboxed + width:1 + height:1 + position:fixed off-screen — user never sees
 *     it, but Adsterra sees the impression server-side.
 *   - Version bumped 5.16 → 5.17.
 *
 * v5.16 (2026-07-17 — Plan C, popunder+smartlink only):
 *   - SocialBar/Native/Banner zones disabled (repeated load_error + CDN 403).
 *
 * Zone IDs (domain 5896870):
 *   Popunder:  30130929  ✅ direct_url
 *   Smartlink: 30130928  ✅ direct_url
 *   SocialBar: 30130931  ❌ CDN 403 (disabled)
 *   Native:    30130930  ❌ CDN 403 (disabled)
 *   Banners:   30130932/27/33 ❌ CDN 403 (disabled)
 */

(function () {
  'use strict';
  if (window.GZAdsterra) return;
  window.GZAdsterra = true;

  var ADS_ENABLED = (window.GZ_ADS_ENABLED !== undefined) ? window.GZ_ADS_ENABLED : true;
  if (!ADS_ENABLED) return;

  // ── Direct URLs from Publisher API ──
  var POPUNDER_URL  = 'https://www.effectivecpmnetwork.com/zdq0x5zp?key=25eaa5c5041a6ef2f33d056e5feeb8d2';
  // R1003 (2026-10-28): the smartlink URL below was a HAND-COPIED stale form.
  // Adsterra's own Publisher API (GET /publisher/placements.json) is the
  // authority for which URL serves placement 30130928, and it returns:
  //     "id": 30130928, "title": "Smartlink_1",
  //     "direct_url": "https://araplhn.org/4/e820da8370828a60705d61ac29bfe589"
  // The old effectivecpmnetwork.com/wvrk4xu035?key=<same key> form is NOT the
  // current direct_url for this placement. It still answered HTTP 200 (an
  // empty body), so every client-side signal looked healthy -- but the
  // request was never attributed to placement 30130928, so it never billed:
  //   GET /publisher/stats.json?group_by=placement  (365d and all-time)
  //     -> 30130929 Popunder_1 : 1556 impressions, $9.17   (bills)
  //     -> 30130928 Smartlink_1:    0 impressions, $0.00   (365 days, ZERO)
  // while BI logged ~1466 distinct smartlink "fill" events since 2026-07-18.
  // Those BI fills were PHANTOM: fireSmartlinkPing() calls track('fill')
  // unconditionally right after appendChild(), never verifying that Adsterra
  // served or attributed anything. The whole R976 exit-intent "recovery" was
  // measured against that phantom metric and produced $0 revenue.
  // Never hand-copy a zone URL again -- read direct_url from the API.
  var SMARTLINK_URL = 'https://araplhn.org/4/e820da8370828a60705d61ac29bfe589';

  var ZONES = {
    popunder:  '30130929',
    smartlink: '30130928'
  };

  // ── BI endpoint (resolved lazily from gz-analytics.js — watchdog-rotated) ──
  // 2026-07-26: the old hardcoded tunnel URL (bishop-fix-realtor-local) died on
  // every cloudflared restart -> ERR_NAME_NOT_RESOLVED spam + lost ad events.
  // window.__GZ_COLLECT_EP is published by gz-analytics.js and kept current by
  // tunnel-watchdog.sh, so this channel now follows rotations automatically.
  function biDirectEP() { return window.__GZ_COLLECT_EP || ''; }

  // ── R1256 (2026-12-01): EP-wait queue for bounce sessions ──
  // E2E proof (tools.gamezipper.com/dev/ean-validator.html, real Chromium):
  //   window.__GZ_COLLECT_EP === null at DOMContentLoaded+0 — adsterra-manager
  //   init() runs BEFORE gz-analytics.js evaluates (the EP publisher). At that
  //   moment biDirectEP() is '' so channel 2 skips, and window.gzAnalytics is
  //   still undefined so channel 1's batch also drops the payload. Sessions
  //   that leave before the 30s batch flush lose ALL ad events. BI 7d:
  //   tools adsterra script_loaded covered only 37/234 clean pv (16%) while
  //   official per-placement API (2026-11-30) still bills Smartlink 44 imp +
  //   Popunder 14 imp — the ads run, the measurement dies on bounces.
  // Fix: when the EP is not yet published, enqueue the channel-2 envelope and
  // deliver it on the first of (window load, +3s timer, next track() call).
  var _epQ = [], _epQFlushed = false;
  function _epFlush() {
    var ep = window.__GZ_COLLECT_EP || '';
    if (!ep || _epQFlushed || !_epQ.length) return;
    _epQFlushed = true;
    for (var i = 0; i < _epQ.length; i++) {
      try { navigator.sendBeacon(ep, JSON.stringify(_epQ[i])); } catch (e) {}
    }
    _epQ.length = 0;
  }
  try {
    window.addEventListener('load', _epFlush);
    setTimeout(_epFlush, 3000);
  } catch (e) {}

  // ── Bot referrer blocklist (R966, 2026-10-20) ──
  // adsterra-manager.js track() is a THIRD BI path that the R962 two-layer gate
  // never covered: channel 2 fires navigator.sendBeacon straight at the tunnel EP,
  // bypassing gz-analytics.js ps() and monetag-manager.js trackAdEvent() entirely.
  // Proven leak in production E2E: a blocked rotating-bot referrer
  // (unseen-future-9f3a2b1c.netlify.app) still shipped 4 adsterra events
  // (script_loaded, config_loaded, 2x cdn_health). cdn_health is the single
  // largest gz_ad_event type at 8,147/7d, so bot traffic was materially
  // inflating the ad-side BI volume. Gate at track() entry covers all of it.
  // Kept in sync with gz-analytics.js + monetag-manager.js (see .audit/test-r966-botblock.js).
  var BOT_REFERRERS = [
    'dfvvf.pages.dev', 'glasspane.pages.dev', 'varonexa.pages.dev',
    'assignment-notebook.netlify.app', 'playroomapi.netlify.app', 'vamp-games.netlify.app',
    'vboard-delta.vercel.app', 'game-web-sandy-gamma.vercel.app',
    'harveyspecter16.github.io', 'coolhiglers.github.io',
    'shoaibbilal125134-crypto.github.io', 'sron2527.github.io', 'mskennedyj.github.io'
  ];
  var AUTO_DEPLOY_RE = /-[0-9a-f]{6,12}\.(?:netlify\.app|vercel\.app|pages\.dev|web\.app|onrender\.com|now\.sh)$/;
  function isBotReferrer(ref) {
    if (!ref) return false;
    var m = ref.match(/^https?:\/\/([^/?#:]+)/i);
    if (!m) return false;
    var host = m[1].toLowerCase();
    for (var i = 0; i < BOT_REFERRERS.length; i++) {
      if (host === BOT_REFERRERS[i] || host.endsWith('.' + BOT_REFERRERS[i])) return true;
    }
    return AUTO_DEPLOY_RE.test(host);
  }

  // ── Hardened track() — v5.17.3: dual-channel (BI batch + fire-and-forget)
  //     1) gzAnalytics.sendAd → gz-analytics.js batch buffer → trycloudflare tunnel → BI
  //        (best-effort, may be lost on tab close before 30s flush)
  //     2) Direct sendBeacon to the watchdog-rotated tunnel endpoint
  //        (fire-and-forget, bypasses the 30s batch window for init events)
  //     3) gzTrack fallback (legacy public/t.js)
  //
  // 2026-07-26 v5.17.3: removed channel 4 (same-origin /api/collect beacon) —
  // GitHub Pages is static hosting, that endpoint always 405s and only produced
  // console error spam. Channel 2 now resolves the tunnel lazily via
  // window.__GZ_COLLECT_EP so it survives watchdog rotations.
  function track(type, extra) {
    // R966: drop the whole event (all 3 channels) for known bot-farm referrers.
    if (isBotReferrer(document.referrer || '')) {
      try { window.__gzAdsterraBotDrop = (window.__gzAdsterraBotDrop || 0) + 1; } catch (e) {}
      return;
    }
    // R1256: if the EP appeared since a queued init event, deliver the queue now.
    _epFlush();
    var payload = Object.assign({ network: 'adsterra', type: type, t: Date.now() }, extra || {});
    // Channel 1: gzAnalytics.sendAd (BI batch pipeline, may be lost on quick nav)
    try {
      if (window.gzAnalytics && typeof window.gzAnalytics.sendAd === 'function') {
        window.gzAnalytics.sendAd(type, payload);
      }
    } catch (e) {}
    // Channel 2: Direct sendBeacon to the active BI tunnel (fire-and-forget)
    // Sends init events (script_loaded + cdn_health) without waiting for the
    // batch flush, including browsers that close before the next interval.
    try {
      var ep = biDirectEP();
      if (navigator.sendBeacon) {
        var env = {
          e: 'gz_ad_event',
          d: payload,
          t: Date.now(),
          // R975: this envelope shipped WITHOUT the base() block that
          // gz-analytics.js attaches to every event. server.py then had no
          // path / device / browser to read, so EVERY channel-2 ad event was
          // filed on "/" with an empty visitor identity (11.7k ad events/7d
          // mis-attributed; homepage cdn_health was actually site-wide).
          path: location.pathname,
          site: location.hostname,
          device: /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'Mobile'
                  : /Tablet|iPad/i.test(navigator.userAgent) ? 'Tablet' : 'Desktop',
          screen: (window.innerWidth || 0) + 'x' + (window.innerHeight || 0),
          browser: navigator.userAgent || '',
          os: navigator.platform || '',
          referrer: document.referrer || ''
        };
        // Reuse the visitor identity gz-analytics.js already generated so
        // channel-2 events join the same UV/session series as channel 1.
        try {
          env.vid = localStorage.getItem('gz_vid') || '';
          env.sid = sessionStorage.getItem('gz_sid') || '';
        } catch (e2) {}
        // R1256: EP not published yet (init races gz-analytics.js) — hold the
        // envelope; _epFlush delivers it on load/+3s/next track. Cap at 8.
        if (ep) navigator.sendBeacon(ep, JSON.stringify(env));
        else if (_epQ.length < 8) _epQ.push(env);
      }
    } catch (e) {}
    // Channel 3: gzTrack fallback (legacy trackers)
    try {
      if (typeof window.gzTrack === 'function') {
        window.gzTrack('gz_ad_event', payload);
      }
    } catch (e) {}
  }

  // ── Popunder ──
  var POP_KEY = 'gz_adst_pop_ts';
  var POP_SESS_BLOCK_KEY = 'gz_adst_pop_blocked'; // R1194: per-tab-session kill after a mobile block
  var POP_SESS_BLOCK_CNT = 'gz_adst_pop_blocked_n'; // R1205: desktop block-retry counter
  var POP_INTERVAL = 25 * 60 * 1000; // 25min cooldown
  var _bc = null;
  try { _bc = new BroadcastChannel('gz_adst_popunder'); } catch (e) {}

  var popArmed = false;

  // ── R1251 (2026-11-30): mobile game-surface gesture gate ──
  //   See header note. Returns true when the gesture happened on the
  //   gameplay surface (CANVAS or an id/class starting with "game").
  var IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  function isGameGesture(el) {
    while (el) {
      if (el.tagName === 'CANVAS') return true;
      var id = el.id || '';
      var cn = (typeof el.className === 'string') ? el.className : '';
      if (id.indexOf('game') === 0 || cn.indexOf('game') === 0) return true;
      el = el.parentElement;
    }
    return false;
  }
  var _gzPopGateLogged = false;
  function logMobileGate() {
    if (_gzPopGateLogged) return;
    _gzPopGateLogged = true; // one BI row per document, proves gate is live
    track('pop_skipped', { zone: ZONES.popunder, reason: 'mobile_game_gate' });
  }

  function canShowPop() {
    try {
      if (sessionStorage.getItem(POP_SESS_BLOCK_KEY)) return false; // R1194
      var ts = localStorage.getItem(POP_KEY);
      if (ts && Date.now() - parseInt(ts, 10) < POP_INTERVAL) return false;
    } catch (e) {}
    return true;
  }

  function firePopunder(trigger) {
    if (!canShowPop()) {
      track('pop_skipped', { zone: ZONES.popunder, reason: 'cooldown' });
      return;
    }
    // R1194: do NOT commit the 25-min slot before window.open — a
    // popup-blocked attempt books nothing but used to burn the sitewide
    // slot (same R1010 lesson the smartlink cooldown already fixed).
    var w = null;
    try { w = window.open(POPUNDER_URL, '_blank'); } catch (e) {}
    if (w) {
      try { localStorage.setItem(POP_KEY, String(Date.now())); } catch (e) {}
      if (_bc) try { _bc.postMessage(Date.now()); } catch (e) {}
      try { w.blur(); } catch (e) {}
      try { window.focus(); } catch (e) {}
      track('fill', { zone: ZONES.popunder, format: 'popunder', trigger: trigger || 'click' });
    } else {
      track('no_fill', { zone: ZONES.popunder, format: 'popunder', reason: 'popup_blocked', trigger: trigger || 'click' });
      // R1194: mobile Safari/WebView/Telegram-in-app block window.open from
      // every gesture shape — they can NEVER serve the popunder this session.
      // Kill the arm for the whole tab-session (one logged block per session,
      // zero slot damage). Desktop keeps the next-page retry.
      if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) {
        try { sessionStorage.setItem(POP_SESS_BLOCK_KEY, '1'); } catch (e) {}
      } else {
        // R1205: desktop next-page retry converts in 1/20 blocked sessions only
        // (BI 11-19..25: 7 desktop sessions logged >=2 blocks, 0 ever filled; the
        // single converter filled after exactly ONE retry). Cap the retry at one:
        // the 2nd block in a tab-session sets the same kill-switch (users with
        // site-level popup blocking saw up to 6 block toasts/day before).
        try {
          var nb = parseInt(sessionStorage.getItem(POP_SESS_BLOCK_CNT) || '0', 10) + 1;
          sessionStorage.setItem(POP_SESS_BLOCK_CNT, String(nb));
          if (nb >= 2) sessionStorage.setItem(POP_SESS_BLOCK_KEY, '1');
        } catch (e) {}
      }
    }
  }

  function armPop() {
    if (popArmed || !canShowPop()) return;
    popArmed = true;
  }

  document.addEventListener('click', function (e) {
    if (!popArmed) return;
    var target = e.target;
    while (target && target.tagName !== 'A') target = target.parentElement;
    if (target && target.href && target.href.indexOf(location.origin) === 0) {
      // Same-origin click → fire smartlink ping instead (new v5.17)
      fireSmartlinkPing();
      return;
    }

    // Don't hijack game UI
    // R1035 (2026-11-02): CANVAS removed from this exclusion list.
    //   Data: popunder (30130929) is the only placement with real eCPM
    //   (~$5.7/1k vs smartlink ~$0.36), and it could NEVER fire on
    //   click-driven canvas games — gamers never click a non-excluded
    //   element. /t-rex/: 74 PV / 7d, 0 popunder, 0 smartlink.
    //   Gameplay clicks now arm the popunder too; the 25-min
    //   localStorage+BroadcastChannel cooldown caps frequency and the
    //   new `trigger` field makes every fill auditable in BI.
    // R1055 (2026-11-05): COMPLETED the R1035 intent. R1035 removed the bare
    // CANVAS tag but left the id^='game' / class~='game' exclusions, which
    // re-excluded exactly the gameplay surfaces: live DOM probes
    // (ad-test-results/r1055-hitprobe2.mjs) show moto-x3m CANVAS#gameCanvas,
    // sukima+tetris DIV#game-wrap, knotwords CANVAS#gameCanvas, sudoku
    // DIV#game-screen, labyrinth DIV#game, bus-traffic-fever+maze-paint
    // DIV#game-container, magic-tiles CANVAS#gameCanvas -> board clicks could
    // NEVER fire the only paying placement. BI 7d: sukima 28 PV / 0 adsterra
    // attempts, moto-x3m 14 PV / 0, tetris 36 PV / clicks never fire (key
    // trigger only). Only genuine UI chrome (BUTTON, btn-*, *overlay*,
    // menu-btn, ctrl-btn) stays excluded.
    var gameEl = e.target;
    while (gameEl) {
      if (gameEl.tagName === 'BUTTON' ||
          (gameEl.id && (gameEl.id.indexOf('btn-') === 0 || gameEl.id.indexOf('overlay') >= 0)) ||
          (gameEl.className && typeof gameEl.className === 'string' &&
           (gameEl.className.indexOf('menu-btn') >= 0 || gameEl.className.indexOf('overlay') >= 0 ||
            gameEl.className.indexOf('ctrl-btn') >= 0))) {
        return;
      }
      gameEl = gameEl.parentElement;
    }

    // R1251: mobile gameplay tap — do NOT consume the arm; a later UI
    // click may still fill, but the 5.5s tab-switch popunder never
    // interrupts gameplay.
    if (IS_MOBILE && isGameGesture(e.target)) { logMobileGate(); return; }

    popArmed = false;
    firePopunder();
  }, { passive: true, capture: true });

  // ── R1133 (2026-11-12) — popunder fires on POINTERDOWN (capture) ──
  //   Data: BI 7d (11-05..11-12) adsterra attempt-coverage on top gz pages:
  //   magic-sort 2/29 sessions, qwirkle 1/23, phantom-blade 5/22 — magic-sort
  //   had 31 manager loads and ZERO popunder fills in 7d. Root cause:
  //   drag-driven canvas games (magic-sort CANVAS#c line 6907, qwirkle
  //   boardCanvas/handCanvas) call preventDefault() on their canvas
  //   pointerdown, which suppresses the compat mousedown/click chain in
  //   Chromium — the click listener above never fires during gameplay, so
  //   the only paying placement (popunder ~$5.7/1k vs smartlink ~$0.36)
  //   was unreachable. pointerdown IS an activation-triggering input event
  //   (window.open accepted), and a capture listener on the document runs
  //   before any game handler can cancel it. Same guards as the click path:
  //   same-origin <a> keeps the smartlink route, UI chrome (BUTTON, btn-*,
  //   *overlay*, menu-btn, ctrl-btn) returns without consuming the arm,
  //   25-min localStorage+BroadcastChannel cooldown unchanged. Fills audit
  //   in BI as trigger='pointer'.
  document.addEventListener('pointerdown', function (e) {
    if (!popArmed || e.isPrimary === false) return;
    var target = e.target;
    while (target && target.tagName !== 'A') target = target.parentElement;
    if (target && target.href && target.href.indexOf(location.origin) === 0) {
      // Links stay on the non-popup smartlink path — prefireSmartlink on
      // pointerdown below already covers it; per-doc guard dedupes.
      return;
    }
    var gameEl = e.target;
    while (gameEl) {
      if (gameEl.tagName === 'BUTTON' ||
          (gameEl.id && (gameEl.id.indexOf('btn-') === 0 || gameEl.id.indexOf('overlay') >= 0)) ||
          (gameEl.className && typeof gameEl.className === 'string' &&
           (gameEl.className.indexOf('menu-btn') >= 0 || gameEl.className.indexOf('overlay') >= 0 ||
            gameEl.className.indexOf('ctrl-btn') >= 0))) {
        return;
      }
      gameEl = gameEl.parentElement;
    }
    // R1251: mobile canvas/board pointerdown never fires the tab-switch
    // popunder; arm survives for a later UI gesture.
    if (IS_MOBILE && isGameGesture(e.target)) { logMobileGate(); return; }
    popArmed = false;
    firePopunder('pointer');
  }, { passive: true, capture: true });

  if (_bc) {
    _bc.onmessage = function (e) {
      try { localStorage.setItem(POP_KEY, String(e.data)); } catch (err) {}
    };
  }

  // ── R1035 (2026-11-02) — gameplay KEYDOWN arms the popunder for
  //     keyboard-driven games (T-Rex etc: space/arrows ARE the gameplay;
  //     a desktop session can last minutes without ever clicking).
  //     Only gameplay-intent keys; browser shortcuts and auto-repeat are
  //     ignored; form fields untouched. window.open() inside a keydown
  //     handler is a user gesture, so popup blockers accept it.
  var GAMEPLAY_KEYS = [' ', 'Spacebar', 'ArrowUp', 'ArrowDown', 'ArrowLeft',
    'ArrowRight', 'Enter', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'];
  document.addEventListener('keydown', function (e) {
    if (!popArmed) return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (GAMEPLAY_KEYS.indexOf(e.key) === -1) return;
    var t = e.target;
    if (t && t.closest && t.closest('input,textarea,select,button,a')) return;
    popArmed = false;
    firePopunder('key');
  }, { passive: true, capture: true });

  // ── Smartlink ping — v5.17 new: same-origin clicks register impressions
  //     via a hidden iframe. Adsterra counts the iframe load as an impression
  //     server-side, no popup, no UI disruption.
  var SMART_KEY = 'gz_adst_smart_ts';
  var SMART_INTERVAL = 60 * 60 * 1000; // 60min cooldown per session
  // R1010 (2026-10-29): the cooldown used to be written AT PING TIME, before
  // the attribution request had even left the browser. Combined with the R1009
  // teardown bug that made the failure mode WORSE than doing nothing:
  //   1. user clicks a game card -> pre-fire runs -> iframe starts loading
  //   2. the page navigates ~100ms later -> browser aborts the request
  //   3. the cooldown timestamp is ALREADY written -> the slot is spent
  //   4. the next page (same tab, same origin, sessionStorage survives
  //      navigation) cannot fire for another 60 minutes
  // Measured: page1_attrib_req=0, page2_attrib_req=0, booked +0.
  //
  // Fix: only COMMIT the cooldown once the request is provably dispatched.
  // The hidden iframe's form submit is what books the impression, so we wait
  // for the iframe to load and only then write the timestamp. If the document
  // is torn down before that, the timer never runs, the slot is NOT spent,
  // and the next page can fire.
  var SMART_COMMIT_DELAY = 2500; // ms; the attribution POST is dispatched well before this
  var SMART_IFRAME_TTL = 10000;  // ms; keep the iframe alive long enough to finish the submit
  // R1010: an in-memory, per-document guard. The cooldown lives in
  // sessionStorage, but it is only committed 2.5s AFTER the ping, so without
  // this guard the pointerdown pre-fire AND the click handler would each open
  // their own iframe within that 2.5s window -> two impressions per page.
  // This flag dies with the document, so the next page can fire again.
  var _gzSmartFired = false;
  function canShowSmart() {
    try {
      var ts = sessionStorage.getItem(SMART_KEY);
      if (ts && Date.now() - parseInt(ts, 10) < SMART_INTERVAL) return false;
    } catch (e) {}
    return true;
  }

  function fireSmartlinkPing() {
    if (_gzSmartFired) return;
    if (!canShowSmart()) return;
    _gzSmartFired = true;
    // R1010: do NOT write the cooldown here — see the note above.
    try {
      var iframe = document.createElement('iframe');
      iframe.src = SMARTLINK_URL;
      iframe.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;border:0;visibility:hidden;';
      iframe.setAttribute('aria-hidden', 'true');
      iframe.setAttribute('tabindex', '-1');
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
      document.body.appendChild(iframe);
      // R1010: commit the cooldown only after the request had time to be
      // dispatched. If the document is destroyed first (the user navigated),
      // this timer never runs and the slot stays free for the next page.
      setTimeout(function () {
        try { sessionStorage.setItem(SMART_KEY, String(Date.now())); } catch (e) {}
      }, SMART_COMMIT_DELAY);
      // Remove the iframe later than the commit: removing it too early can
      // abort a form submit that is still in flight.
      setTimeout(function () {
        try { iframe.parentNode && iframe.parentNode.removeChild(iframe); } catch (e) {}
      }, SMART_IFRAME_TTL);
      // R1003 (2026-10-28): this used to be track('fill', ...) fired UNCONDITIONALLY
      // the instant the iframe element was appended. It proved only that we created
      // a DOM node — never that Adsterra served or ATTRIBUTED anything.
      //
      // Consequence (measured): placement 30130928 logged ~980 "fill" events in
      // 14 days while Adsterra's own API reported 0 impressions / $0.00 for that
      // placement over 365 days. The BI "fill" metric was 100% PHANTOM, and the
      // whole R976 exit-intent "recovery" was measured against that phantom —
      // so a dead placement looked like a healthy one for a year.
      //
      // A Smartlink is a DIRECT link: revenue is booked server-side when the
      // offer is served AND attributed to our zone. Nothing on the client can
      // confirm that. So report what we can actually prove — that we REQUESTED
      // an ad — under a name that cannot be mistaken for money:
      //   fill_attempt = we asked Adsterra for an ad (NOT a billed impression)
      //   fill         = reserved for a delivery we can actually evidence
      // The per-placement comparison in ad_revenue_daily_facts.sh now diffs
      // claimed attempts against Adsterra's official per-placement impressions,
      // so a phantom can never masquerade as revenue again.
      track('fill_attempt', { zone: ZONES.smartlink, format: 'smartlink_iframe' });
    } catch (e) {
      track('no_fill', { zone: ZONES.smartlink, format: 'smartlink_iframe', reason: 'iframe_failed' });
    }
  }

  // ── CDN network-reachability probe — v5.17.4 (R987)
  //     v5.17 used Image() — but effectivecpmnetwork returns HTML, not an image,
  //     so onerror fired for every probe and we polluted BI with 87+ false
  //     'cdn_blocked' per zone per day. v5.17.3 switched to fetch({mode:'no-cors'})
  //     which resolves on network completion regardless of content type.
  //
  //     R987 CORRECTION — v5.17.3's status names were false greens:
  //     a no-cors fetch returns an OPAQUE response. Its body and status code are
  //     unreadable BY DESIGN, so v5.17.3 reported status:'reachable' for:
  //        · a healthy zone serving real ad HTML
  //        · HTTP 200 + the 118-byte "Anonymous Proxy detected." policy page
  //        · HTTP 403 / 404 / 410 (revoked key, publisher suspension)
  //        · HTTP 500 from a dead origin
  //     All four are indistinguishable in the browser. Measured 2026-10-23 from
  //     the patrol host: both zones return HTTP 200 / Content-Length 118 /
  //     "Anonymous Proxy detected." — a response that serves no ad at all, yet
  //     was logged as 'reachable'. This is a TRANSPORT probe and can only ever
  //     prove DNS+TCP+HTTP completed. It must never be read as zone health.
  //
  //     The rename is the fix: 'reachable' implied "an ad was servable" and the
  //     Adsterra cron (9488d0a3a7d6) gated on it as a zone-liveness signal, so a
  //     total zone outage would have stayed green indefinitely. Real zone health
  //     now comes from scripts/adsterra_zone_probe.py (server-side, reads the
  //     body, 4-state verdict) — see ZONE_HEALTH_PROBE below.
  //
  //     Keep in sync with gamezipper-tools/adsterra-manager.js.
  var ZONE_HEALTH_PROBE = 'scripts/adsterra_zone_probe.py'; // server-side authority
  function probeCdn(zoneId, url) {
    return new Promise(function (resolve) {
      var done = false;
      var started = Date.now();
      var timer = setTimeout(function () {
        if (done) return; done = true;
        resolve({ zone: zoneId, status: 'timeout', ms: Date.now() - started });
      }, 5000);
      try {
        fetch(url + '?cb=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store', redirect: 'follow' })
          .then(function (r) {
            if (done) return; done = true; clearTimeout(timer);
            // Opaque response: type 'opaque', status 0 — we know the network
            // round-trip succeeded (DNS resolved, TCP connected, HTTP responded)
            // and NOTHING more. `transport_ok` is the honest name; `reachable`
            // was read by dashboards as "zone serving ads".
            resolve({
              zone: zoneId, status: 'transport_ok', ms: Date.now() - started,
              scope: 'transport_only', authority: 'see ' + ZONE_HEALTH_PROBE
            });
          })
          .catch(function (e) {
            if (done) return; done = true; clearTimeout(timer);
            // Network-level failure only (DNS NXDOMAIN, ERR_BLOCKED_BY_CLIENT, etc.)
            resolve({ zone: zoneId, status: 'blocked', ms: Date.now() - started, err: String(e && e.message || e) });
          });
      } catch (e) {
        if (done) return; done = true; clearTimeout(timer);
        resolve({ zone: zoneId, status: 'error', ms: Date.now() - started, err: String(e) });
      }
    });
  }

  function runCdnHealth() {
    if (!navigator.onLine) return;
    var probes = [
      probeCdn('30130929', POPUNDER_URL),
      probeCdn('30130928', SMARTLINK_URL)
    ];
    Promise.all(probes).then(function (results) {
      results.forEach(function (r) {
        track('cdn_health', r);
      });
    });
  }

  // ── Init: popunder armed + script_loaded event + smartlink on first nav
  var _initialized = false;
  function init() {
    if (_initialized) return;
    // R1066 (2026-11-07): crawler UAs run our JS from datacenter IPs
    // (meta-webindexer alone: 2849 page_views on 11-06, 115 adsterra
    // script/config loads + 79 adsense fills in 7d). Bots do not monetize;
    // their ad fetches only add invalid-traffic exposure (AdSense account is
    // appeal-pending, Adsterra zones have a disapproval precedent) and pollute BI.
    if (/bot|crawler|spider|headless|webindexer|lighthouse/i.test(navigator.userAgent || '')) return;
    // R1067 (2026-11-07): fake-fingerprint farm traffic passes the UA regex —
    // iPhone UA + navigator.platform Win32 is physically impossible. BI 11-07:
    // single IP 128.242.109.148 (NTT) = 6.5k events/371 sids, iPhone Safari/604.1
    // UA without Version/ token, fired 487 adsterra config loads + 322 AdSense
    // static fills. Real iPhone/iPod reports platform "iPhone"/"iPod".
    if (/iPhone|iPod/.test(navigator.userAgent || '') && !/^(iPhone|iPod)$/.test(navigator.platform || '')) return;
    _initialized = true;
    armPop();
    track('script_loaded', {
      zones: ZONES,
      v: '5.18.2',
      path: location.pathname,
      readyState: document.readyState
    });
    track('config_loaded', { v: '5.18.2', popInterval: POP_INTERVAL });
    // Run CDN health probe asynchronously — doesn't block init.
    setTimeout(runCdnHealth, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ── R1009 (2026-10-29) — PRE-FIRE the smartlink ping on the FIRST user
  //     interaction, instead of only at navigation time.
  //
  //     Why (measured, not theorised):
  //     The Smartlink impression is booked by Adsterra's attribution form POST,
  //     which happens INSIDE the hidden iframe we append to THIS document. When
  //     the document navigates away, the browser aborts that in-flight request.
  //     Measured survival curve (hidden iframe -> araplhn.org attribution POST):
  //         navigate 0ms after ping   -> attribution request NEVER SENT (0 req)
  //         navigate 200ms after     -> NEVER SENT
  //         navigate 600ms after     -> NEVER SENT
  //         navigate 1200ms after    -> sent
  //         stay on the page         -> sent + BOOKED
  //     Production fired the ping from the same-origin <a> click handler, i.e.
  //     ~0ms before the navigation — the exact worst case. That is why
  //     placement 30130928 showed 0 booked impressions for 365 days while
  //     BI kept logging 'fill_attempt' events (the DOM node existed; the
  //     request died with the page).
  //
  //     The popunder zone (30130929) was unaffected because window.open() makes
  //     a SEPARATE top-level document that survives the parent's teardown.
  //
  //     Fix: fire the ping on the first REAL user interaction with the page
  //     (pointerdown / touchstart / keydown) — the user is still on the page
  //     for seconds afterwards, so the request completes and books. The
  //     existing click/exit-intent handlers stay as fallbacks; the 60-minute
  //     sessionStorage cooldown guarantees we still fire at most once per hour.
  var _gzSmartPrefired = false;
  function prefireSmartlink() {
    if (_gzSmartPrefired) return;
    _gzSmartPrefired = true;
    try { fireSmartlinkPing(); } catch (e) {}
  }
  document.addEventListener('pointerdown', prefireSmartlink, { passive: true, capture: true });
  document.addEventListener('touchstart', prefireSmartlink, { passive: true, capture: true });
  document.addEventListener('keydown', prefireSmartlink, { passive: true, capture: true });

  // ── On user clicking any game card (same-origin), fire smartlink ping.
  //     This is the primary fill path for v5.17 — much more frequent than popunder.
  document.addEventListener('click', function (e) {
    var a = e.target;
    while (a && a.tagName !== 'A') a = a.parentElement;
    if (!a || !a.href) return;
    if (a.href.indexOf(location.origin) !== 0) return;
    // Same-origin link clicked — fire smartlink ping (one per session).
    fireSmartlinkPing();
  }, { passive: true, capture: true });

  // ── Exit-intent smartlink (R976, 2026-10-23) ───────────────────────────────
  // Why this exists: popunder + smartlink are the ONLY live revenue. AdSense is
  // disapproved (revenue = 0, appeal pending) and the Monetag token is dead, so
  // these two zones are the entire business.
  //
  // Both were gated behind a click that walks up to an <a> element. Game pages
  // are canvas-driven — the user clicks the canvas, not links — so the game
  // directories (269 pages, 2194 clean PV = 58% of sitewide 7d traffic)
  // returned only 0.109 fills/PV, versus 0.264 on /blog and 0.326 on the
  // homepage. The monetizable intent (user finished playing and is leaving)
  // was never being converted.
  //
  // This adds exit intent as a SECOND trigger feeding the SAME canShowSmart()
  // budget: one impression per 60 minutes per session, exactly as before. It
  // does NOT raise frequency — if a same-origin <a> click already fired the
  // ping this session, the sessionStorage timestamp makes this a no-op. Same
  // zone, same billing, same cap.
  //
  // Smartlink rather than popunder deliberately: the popunder needs
  // window.open, which browsers popup-block (BI logs it as
  // no_fill reason=popup_blocked) and which steals a visible tab. The
  // smartlink is a 1x1 hidden iframe Adsterra counts server-side — same
  // money, no user-visible cost, no interruption of the play loop.
  var EXIT_MIN_DWELL_MS = 30000;
  var _gzPageLoadAt = Date.now();

  document.addEventListener('mouseout', function (e) {
    // Only a genuine leave-the-window gesture, not movement between elements.
    if (e.relatedTarget !== null && e.relatedTarget !== undefined) return;
    // Same heuristic monetag-manager v5.12 settled on: clientY > 30 means the
    // pointer left from the middle/bottom, which is not exit intent. Browsers
    // report negative OR 0-30 when leaving through the top edge — both are the
    // gesture we want to catch.
    if (typeof e.clientY === 'number' && e.clientY > 30) return;
    // Don't monetise an instant bounce.
    if (Date.now() - _gzPageLoadAt < EXIT_MIN_DWELL_MS) return;
    fireSmartlinkPing();
  }, { passive: true });

  window.GZAdsterraManager = {
    firePopunder: firePopunder,
    fireSmartlinkPing: fireSmartlinkPing,
    getSmartlinkUrl: function () { return SMARTLINK_URL; },
    zones: ZONES,
    version: '5.18.2-epqueue'
  };

  try {
    console.log('[GZAdsterra] v5.17.7 active — popunder(' + ZONES.popunder + ') + smartlink(' + ZONES.smartlink + ' iframe) + cdn_health probe');
  } catch (e) {}
})();
