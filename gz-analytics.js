/* gz-analytics.js — bi.gamezipper.com stable endpoint (R415 2026-08-14)
   R450 2026-08-22 23:30 CST: cron + watchdog fix (sort -u removed). EP -> ancient-mpegs-symposium-kiss (2026-10-05)
   EP = https://earl-specification-writing-phase.trycloudflare.com/api/collect (PRODUCTION-PROMOTED)
   Path: browser → DNS (Porkbun → 43.172.69.197) → CapRover nginx → wash-editorials trycloudflare tunnel → gamezipper-bi server (10.10.29.67:8090)
   /api/ proxy added 2026-08-14 in captain.conf → upstream https://wash-editorials-opening-specific.trycloudflare.com
   See kanban R415. Replaces R413 trycloudflare random tunnel pattern.
   Was-failing tunnels (kept for history only):
     - bi.gamezipper.com 2026-07-15 22:30 CST (HTTP 204 but no DB insert — REVERTED)
     - sail-surrounding-icon-bathrooms trycloudflare (re-applied 2026-07-15 22:35 CST)
   2026-06-05 fix: connected to Vercel /api/collect.js → BI server pipeline
   2026-06-08 fix: attach vid/sid/device/screen/browser/os/referrer/site/path
                   on every event so BI Server can compute UV/session/device split.
   2026-06-09 fix: tunnel URL updated (accepted-thumbnails-... was dead, reissued
                   by cloudflared systemd as cursor-encourages-...) + emit
                   `page_view` event on load so /api/overview can compute PV/UV
                   (overview query filters on event='page_view', not 'u_enter').
   2026-06-09 20:25 fix: tunnel URL rotated again (cursor-encourages-... also dead
                   after 1h, retry pattern with cloudflared QUIC timeouts). Now
                   pointing at nearest-region-beside-locks.... Watchdog pending
                   (see kanban t_a62e9485).
                   pointing at dead knew-futures-... while live working tree
                   already had sustainable-spies-... (the current live URL).
                   cache v=202606159ZR bumps to never-before-seen value to
                   force GitHub Pages + Cloudflare to serve the corrected JS.
                   see kanban t_1b9df8de.
   Previous events flow: gz-analytics → Cloudflare Tunnel → BI server (10.10.29.67:8090)
*/
(function() {
  // R1064 2026-11-07 (patrol-fix R1064): never send analytics when the PAGE ITSELF is
  // served from a local origin (dev/QA probes). Incident: an emulated-iPhone probe page
  // served off http://127.0.0.1:6502 posted fake vitals_rating CLS 0.671/1.851 on
  // /train-tracks/ into production BI; the UX cron re-reported them as real-user POOR
  // days later. Probes pointed at https://gamezipper.com are unaffected (hostname not local).
  // Also covers file:// (empty hostname).
  var _h = location.hostname;
  if (!_h || /^127\./.test(_h) || /^(localhost|0\.0\.0\.0|\[::1\]|::1)$/i.test(_h)) return;
  var SITE = location.hostname;   // use real hostname so tools.gamezipper.com works too
  // Stable public endpoint backed by the persistent GameZipper BI SQLite store.
  // Presence heartbeats and public homepage aggregates use this same service.
  var EP = 'https://bi.gamezipper.com/api/collect';
  // 2026-07-26: expose the watchdog-rotated endpoint so inline RUM scripts
  // (index.html Web-Vitals beacons) and adsterra-manager.js can resolve it
  // lazily instead of hardcoding tunnel URLs that die every few hours.
  try { window.__GZ_COLLECT_EP = EP; } catch (e) {}
  var BK = 'gz_ab';   // batch buffer (cleared on flush)
  var AR = 'gz_aa';   // long-term archive (capped at 500 events)
  var T = 30000;
  var P = location.pathname;
  var N = navigator;

  /* R1043 — background-tab-open hygiene for paint metrics.
     Chrome does not render background tabs: 'first-contentful-paint' and
     'largest-contentful-paint' entries fire only when the tab is FIRST
     SHOWN. For a page opened in a background tab the entry startTime is
     wall-clock time-until-looked-at, not paint latency — BI 7d showed
     fcp outliers of 61,651,392ms and 2,059,256ms while the same pages had
     healthy p50s (star-loom p50=356ms max=34min; homepage vitals_rating
     fcp avg 13.6s). Flag such samples with meta.bt=1 so BI filters them
     without discarding the value (R988: re-home, never drop).
     Detection is exact: a background-tab open has NO paint entry yet while
     visibilityState is already hidden. A foreground open that was later
     backgrounded HAS a paint entry already (it painted while visible). */
  var _gzHiddenOpen = (function(){
    try {
      if (document.prerendering) return true;
      if (document.visibilityState !== 'hidden') return false;
      var paints = (performance.getEntriesByType && performance.getEntriesByType('paint')) || [];
      return paints.length === 0;
    } catch (e) { return false; }
  })();
  function _btFlag(o){ if (_gzHiddenOpen) o.bt = 1; return o; }

  // Visitor/session/device metadata — generated once per page load, attached to every event
  // (BI Server /api/collect reads these as top-level fields for UV/session/device split)
  var VID_KEY = 'gz_vid';
  var SID_KEY = 'gz_sid';
  function uuidV4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  var VID = '';
  try { VID = localStorage.getItem(VID_KEY) || ''; } catch(e) {}
  if (!VID) { VID = uuidV4(); try { localStorage.setItem(VID_KEY, VID); } catch(e) {} }
  var SID = '';
  try { SID = sessionStorage.getItem(SID_KEY) || ''; } catch(e) {}
  if (!SID) { SID = Math.random().toString(36).slice(2, 12); try { sessionStorage.setItem(SID_KEY, SID); } catch(e) {} }
  var UA = (N && N.userAgent) || '';
  var DEVICE = /Mobi|Android|iPhone|iPad|iPod/i.test(UA) ? 'Mobile'
              : /Tablet|iPad/i.test(UA) ? 'Tablet' : 'Desktop';
  var SCREEN = (window.innerWidth || 0) + 'x' + (window.innerHeight || 0);
  var BROWSER = UA;
  var OS = (N && N.platform) || '';
  var REFERRER = document.referrer || '';

  // ==================== BOT REFERRER BLOCKLIST (R962, 2026-10-20) ====================
  // dfvvf.pages.dev referral bot farm (30d ramp → 10-19 burst: 431 PV + 641 static_banner_fill
  // on /embed-games.html in 24h). Real AdSense fill still happens in real Chrome+residential-IP
  // browser, but BI fill_rate/UV/PV pollution + AdSense invalid-activity risk both rise with
  // sustained bot flow. Silent drop at ps() entry — covers page_view + u_enter + u_click +
  // gz_ad_event + all event types in a single chokepoint. Real users with non-matching referrer
  // (incl. blank/internal/bing/google/ddg) are unaffected.
  // NOTE: do NOT blanket-block *.pages.dev — legit users may have legitimate pages.dev sites
  // that link to gamezipper.com (Cloudflare Pages = general purpose hosting). Add new bot farms
  // as explicit entries only after a single-domain attack pattern is observed in BI.
  var BOT_REFERRERS = [
    'dfvvf.pages.dev',      // R962 primary — 30d sustained, 91% on 10-19
    'glasspane.pages.dev',  // R962 sibling domain (2 visits 7d)
    'varonexa.pages.dev',   // R962 sibling domain (11 visits 7d)
    // R966 explicit entries whose hostname does NOT match AUTO_DEPLOY_RE below.
    // BI 30d: every one of these shows the farm signature (0 dead_click, 1-2 vids
    // emitting 150-270 events each) — see rotation evidence in the skill.
    'assignment-notebook.netlify.app',
    'playroomapi.netlify.app',
    'vamp-games.netlify.app',
    'vboard-delta.vercel.app',
    'game-web-sandy-gamma.vercel.app',
    'harveyspecter16.github.io',
    'coolhiglers.github.io',
    'shoaibbilal125134-crypto.github.io',
    'sron2527.github.io',
    'mskennedyj.github.io'
  ];
  // R966 durable layer: auto-generated ephemeral DEPLOY-PREVIEW hostnames.
  // The R962 denylist lost to rotation — by 10-20 the same farm had moved off the 3
  // blocked pages.dev hosts onto a fresh domain every ~24h (14 distinct free-hosting
  // domains in 30d). Matching the machine-issued SHAPE blocks the whole rotating
  // class in one rule instead of chasing each new domain:
  //   Netlify deploy  -> <random-adjective-noun>-<6-8 hex>.netlify.app
  //   Vercel preview  -> <project>-<6-12 hex>.vercel.app
  //   Cloudflare Page -> <project>-<hex>.pages.dev
  // Deliberately NOT a blanket *.netlify.app / *.pages.dev block: a real site on those
  // platforms is addressed by a human-readable project name with no hex suffix, so the
  // shape rule cannot match it. Anchored with $ so a suffix-attack host
  // ('x-8446ca.netlify.app.evil.com') does not match either.
  var AUTO_DEPLOY_RE = /-[0-9a-f]{6,12}\.(?:netlify\.app|vercel\.app|pages\.dev|web\.app|onrender\.com|now\.sh)$/;
  function isBotReferrer(ref) {
    if (!ref) return false;
    // Extract hostname from URL: 'https://dfvvf.pages.dev:443/path?q=1' -> 'dfvvf.pages.dev'
    var m = ref.match(/^https?:\/\/([^/?#:]+)/i);
    if (!m) return false;
    var host = m[1].toLowerCase();
    // Exact match OR any subdomain (foo.dfvvf.pages.dev). Suffix check requires
    // leading dot to avoid suffix-attack ('dfvvf.pages.dev.evil.com' is NOT matched).
    for (var i = 0; i < BOT_REFERRERS.length; i++) {
      if (host === BOT_REFERRERS[i] || host.endsWith('.' + BOT_REFERRERS[i])) return true;
    }
    return AUTO_DEPLOY_RE.test(host);
  }
  var BOT_REF_DROPPED = 0;
  try { window.__gzBotRefDropped = function() { return BOT_REF_DROPPED; }; } catch(e) {}

  function gB() {
    try { return JSON.parse(localStorage.getItem(BK) || '[]'); } catch(e) { return []; }
  }
  function sB(b) {
    try { localStorage.setItem(BK, JSON.stringify(b)); } catch(e) {}
  }
  function archive(p) {
    // Long-term archive: keep last 500 events across all sessions
    try {
      var a = JSON.parse(localStorage.getItem(AR) || '[]');
      a = a.concat(p);
      if (a.length > 500) a = a.slice(a.length - 500);
      localStorage.setItem(AR, JSON.stringify(a));
    } catch(e) {}
  }
  // Strip undefined values so JSON.stringify on the batch doesn't bloat with nulls
  function base() {
    return {
      site: SITE, path: P,
      vid: VID, sid: SID,
      device: DEVICE, screen: SCREEN, browser: BROWSER, os: OS, referrer: REFERRER
    };
  }
  // R1117b (2026-11-09): mirror the R1067 fingerprint-farm predicate into the
  // BI chokepoint. Ad managers have guarded it since 11-07 but page_view/
  // u_enter still flowed from impossible fingerprints (iPhone/iPod UA +
  // non-iPhone platform) — BI /magic-sort/ 7d had such rows as the page's
  // only "mobile" visits.
  var _fakeFP = /iPhone|iPod/.test(UA) && !/^(iPhone|iPod)$/.test(OS);
  // R1193 (2026-11-22): desktop x86_64 UA claiming an ARM platform = fingerprint farm.
  // BI 7d: os='Linux armv81' + UA 'X11; Linux x86_64' pool (2 UA variants, 650 events,
  // 28/3667 PV, referrers utm_source=deveam / playhoponline.com) emitted 89 vitals_rating
  // rows that fabricated CLS POOR on / (1.017), /t-rex/ (0.972), /cloud-sheep/ (0.978),
  // /2048/, /chess/, /cookie-clicker/ (0.501 — R1185 watchlist false lead) plus INP
  // worst 3344ms /checkers/. Sessions browse 9-10 paths in <10min with 240-412 events.
  // Native Raspberry-Pi Chrome is NOT hit: its UA carries 'X11; Linux armv7l/armv81',
  // not 'x86_64'. Android WebView (UA 'Linux; Android', platform 'Linux armv7l/8l') is
  // consistent and stays. Only the X11-x86_64-UA + ARM-platform contradiction drops.
  var _x11ArmFP = /X11; Linux x86_64/.test(UA) && /^Linux arm/i.test(OS);

  // R1213 (2026-11-26): social/search CRAWLER UAs execute page JS and post real
  // vitals/page_view events that look human. BI 7d: meta-webindexer +
  // meta-externalagent (Facebook) = 42% of page_view (1731/4151) and 28% of
  // vitals_rating (1650/5862), incl 23 fake CLS POOR rows (0.438 on the
  // /helix-jump/ watchlist). Crawlers are not users — drop their sessions at
  // the ps() chokepoint (same pattern as R962/R1117b/R1193). Explicit tokens
  // only; real-browser UAs never carry these names. HeadlessChrome is NOT
  // listed: test-library synthetic monitoring posts it on purpose.
  // R1249 (2026-11-30): post-gate residual audit — 11-26 14:35Z deploy 后 7d 窗口内
  // 仍有 43 条 crawler vitals_rating 行（meta-*/yandex 等已归零），100% 来自列表外
  // 且执行 JS 的搜索爬虫 UA：Sogou web spider (24, 含首页 fcp 3996ms poor 行)、
  // Baiduspider-render (13, render 抓取跑页面 JS)、bingbot (6, 与 bingpreview 不同
  // UA). Explicit tokens only — real browsers never carry these substrings.
  var _crawlerUA = /(meta-webindexer|meta-externalagent|googleother|bingpreview|bingbot|yandexbot|bytespider|petalbot|ahrefsbot|semrushbot|dotbot|barkruptbot|sogou|baiduspider)/i.test(UA);

  // R1193: tag genuine iframe-embed sessions (R1129 embed-farm contention: vitals measured
  // under host-page multi-iframe contention skew CLS/INP; triage must be able to isolate
  // them without guessing from referrers). window.self!==window.top works cross-origin.
  var _inFrame = false;
  try { _inFrame = window.self !== window.top; } catch (e) { _inFrame = true; }

  function ps(n, d) {
    // R962 bot referrer gate: silently drop all events from known bot farms.
    // Single chokepoint — covers page_view + u_enter + u_click + gz_ad_event.
    if (isBotReferrer(document.referrer || '')) {
      BOT_REF_DROPPED++;
      return;
    }
    if (_fakeFP || _x11ArmFP || _crawlerUA) return;  // R1117b + R1193 farm + R1213 crawler drop
    var b = gB();
    var ev = base();
    ev.e = n; ev.d = d || {}; ev.t = Date.now();
    if (n === 'page_view') ev.event_id = uuidV4();
    if (document.prerendering) ev.d.pr = 1;  // R1117: tag prerender-doc events
    if (_inFrame) ev.d.emb = 1;  // R1193: iframe-embed session tag
    b.push(ev);
    sB(b);
  }
  function snd(p) {
    // Send to Vercel serverless endpoint; archive locally as backup
    if (!p || !p.length) return;
    archive(p);  // always archive locally as fallback
    var d = JSON.stringify(p);
    // Use fetch with keepalive for reliable delivery on page unload
    fS(d);
  }
  // gz-analytics — network enabled (2026-06-06: /api/collect.js now forwards to BI server at 95.40.105.27:8090)
  var EP_AVAILABLE = true;
  // 2026-12-04: dead-tunnel guard. The collect endpoint lives on a rotating trycloudflare tunnel; when it is down
  // sendBeacon silently drops every event (g_start / g_end / engaged_time / ad clicks). Buffer failed sends in
  // localStorage (bounded) and retry while the page is open or on the next load.
  var BUF_KEY = 'gz_evt_buf', BUF_MAX = 50, bufTimer = null, bufSending = false;
  function bufRead() {
    try {
      var b = JSON.parse(localStorage.getItem(BUF_KEY) || '[]');
      return Array.isArray(b) ? b : [];
    } catch (e) { return []; }
  }
  function bufPush(d) {
    try {
      var b = bufRead();
      b.push(d);
      localStorage.setItem(BUF_KEY, JSON.stringify(b.slice(-BUF_MAX)));
    } catch (e) {}
  }
  function scheduleBufDrain(delay) {
    if (bufTimer !== null) return;
    bufTimer = setTimeout(function () {
      bufTimer = null;
      bufDrain();
    }, delay);
  }
  function bufDrain() {
    if (bufSending || document.prerendering || navigator.onLine === false) return;
    var pending = bufRead();
    if (!pending.length) return;
    bufSending = true;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var deadline = controller && setTimeout(function () { controller.abort(); }, 10000);
    function finish(delay) {
      clearTimeout(deadline);
      bufSending = false;
      if (bufRead().length) scheduleBufDrain(delay);
    }
    // Keep queued batches in storage until the collector acknowledges them.
    fetch(EP + '?v=' + Date.now() + '&drain=1', {
      method: 'POST', body: JSON.stringify({ batch: pending }), signal: controller ? controller.signal : undefined,
      headers: { 'Content-Type': 'application/json' }
    }).then(function (r) {
      if (!r.ok) throw new Error('Analytics retry failed');
      var remaining = bufRead();
      pending.forEach(function (sent) {
        var i = remaining.indexOf(sent);
        if (i !== -1) remaining.splice(i, 1);
      });
      localStorage.setItem(BUF_KEY, JSON.stringify(remaining));
      finish(0);
    }).catch(function () { finish(15000); });
  }
  scheduleBufDrain(4000);
  window.addEventListener('online', function () { scheduleBufDrain(0); });
  document.addEventListener('prerenderingchange', function () { scheduleBufDrain(0); });
  function fS(d) {
    if (!EP_AVAILABLE) return;  // localStorage-only fallback
    var url = EP + '?v=' + Date.now();
    // keepalive fetch (not sendBeacon) so a dead endpoint is observable; queue on failure and retry later
    fetch(url, { method: 'POST', body: d, keepalive: true, headers: { 'Content-Type': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('Analytics send failed'); })
      .catch(function () {
        bufPush(d);
        scheduleBufDrain(15000);
      });
  }

  // R1117 (2026-11-09): speculation-rules prerender ghosts. Homepage hover
  // rules (eagerness moderate on .game-card) + dynamic recent-game prerender
  // run this whole script in a HIDDEN prerender document that the user may
  // never activate: u_enter queues immediately, game ms_* piggyback
  // writes queue too, and pagehide-on-discard flushed them to BI.
  // BI 7d /magic-sort/: 13/24 "visits" were page_view+u_enter rows timestamped
  // while the same sid was visibly on another page (carousel sweep hovers).
  // Gate: never network-flush while document.prerendering; on activation
  // (prerenderingchange) flush as normal (the visit becomes real); on
  // discard (pagehide while still prerendering) drop only this document's
  // own rows (pr tag, or same-path since this doc booted), leave other
  // tabs' buffered events untouched.
  var _prBoot = Date.now() - 500;
  function _flushTick() {
    if (document.prerendering) return;
    var b = gB();
    if (b.length) { snd(b); sB([]); }
  }
  setInterval(_flushTick, T);

  window.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') _flushTick();
  });
  window.addEventListener('pagehide', function() {
    if (document.prerendering) {
      try {
        var a = gB();
        var keep = a.filter(function(e){
          return !(e && (e.pr === 1 || (e.d && e.d.pr === 1) ||
                         (e.path === P && (e.t || 0) >= _prBoot)));
        });
        if (keep.length !== a.length) sB(keep);
      } catch(e) {}
      return;
    }
    var b = gB();
    if (b.length) { snd(b); sB([]); }
  });
  document.addEventListener('prerenderingchange', function() {
    setTimeout(_flushTick, 0);
  });

  var st = { fC: 0, mS: 0, en: 0, gL: false, gS: false, gE: false };
  var milestones = { m25: false, m50: false, m75: false, m100: false };
  var timeMilestones = { t30: false, t60: false };

  document.addEventListener('click', function() {
    if (!st.fC) {
      st.fC = Date.now() - t0;
      ps('u_click', { u: P, ev: 'first_click', ms: st.fC });
    }
  }, { passive: true });

  // rec_click (P2-9, 2026-12-14): recommendation-slot CTR attribution.
  // Fires only for clicks on recommendation surfaces (home shelves, game-page
  // related rail, pk-next button, hero cards) so BI can compute per-slot CTR
  // as rec_click/page_view without tracking every click on the page.
  document.addEventListener('click', function(ev) {
    try {
      var t = ev.target;
      if (!t || !t.closest) return;
      var next = t.closest('#pk-next');
      if (next) { ps('rec_click', { u: P, slot: 'pk-next', target: '' }); return; }
      var a = t.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '/') return;               // internal game links only
      var slot = a.closest('.gz-pk-shelf,.pk-shelf,.gz-related-games,.gz-pk-hero,.gz-pk-cats');
      if (!slot) return;
      var sid = slot.id || (slot.className || '').split(' ')[0] || 'shelf';
      ps('rec_click', { u: P, slot: sid, target: href.slice(0, 80) });
    } catch (e) {}
  }, { passive: true });

  var tk = false;
  function updS() {
    if (tk) return;
    tk = true;
    requestAnimationFrame(function() {
      var sM = Math.max(document.body.scrollHeight - window.innerHeight, 0);
      var dp = sM > 0 ? Math.round((window.scrollY / sM) * 100) : 0;
      if (dp > st.mS) { st.mS = dp; ps('u_scroll', { u: P, d: dp }); }
      // Scroll depth milestone tracking (25/50/75/100%)
      if (dp >= 25 && !milestones.m25) { milestones.m25 = true; ps('scroll_milestone', { u: P, m: 25 }); }
      if (dp >= 50 && !milestones.m50) { milestones.m50 = true; ps('scroll_milestone', { u: P, m: 50 }); }
      if (dp >= 75 && !milestones.m75) { milestones.m75 = true; ps('scroll_milestone', { u: P, m: 75 }); }
      if (dp >= 95 && !milestones.m100) { milestones.m100 = true; ps('scroll_milestone', { u: P, m: 100 }); }
      tk = false;
    });
  }
  window.addEventListener('scroll', updS, { passive: true });

  var t0 = Date.now();

  // Start the landing clock when the tab first becomes visible.
  var pageViewRecorded = false;
  function recordPageView() {
    if (pageViewRecorded || document.prerendering || document.visibilityState !== 'visible') return;
    pageViewRecorded = true;
    ps('page_view', { u: P, ref: REFERRER });
    document.removeEventListener('visibilitychange', recordPageView);
    document.removeEventListener('prerenderingchange', recordPageView);
  }
  document.addEventListener('visibilitychange', recordPageView);
  document.addEventListener('prerenderingchange', recordPageView);
  recordPageView();

  // Real active-session signal: initial visible view + one heartbeat per minute.
  // No presence event is generated while hidden or in an unactivated prerender.
  function presence() {
    if (document.visibilityState === 'visible' && !document.prerendering) {
      ps('presence', { u: P });
    }
  }
  presence();
  setInterval(presence, 60000);
  document.addEventListener('visibilitychange', presence);

  // Time-based engagement milestones (30s and 60s)
  setTimeout(function() {
    if (!timeMilestones.t30) { timeMilestones.t30 = true; ps('engaged_time', { u: P, s: 30 }); }
  }, 30000);
  setTimeout(function() {
    if (!timeMilestones.t60) { timeMilestones.t60 = true; ps('engaged_time', { u: P, s: 60 }); }
  }, 60000);
  ps('u_enter', { u: P });

  window.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') {
      st.en = Date.now() - t0;
      ps('u_stay', { u: P, ms: st.en });
    }
  });

  document.addEventListener('visibilitychange', function() {
    ps('v_chg', { u: P, st: document.visibilityState });
  });

  // 2026-06-30: enrich exit_mouse meta with clientY/dwellMs so monetag-manager.js
  // initExitIntent() can validate "exit_mouse toward top edge" without re-binding
  // mouseout. Previously only {u: P} was sent, making it impossible to debug why
  // exit_intent_detected events were 0 (gz.com v5.11 loosened guard 10px→30px).
  document.addEventListener('mouseout', function(e) {
    var f = e ? e.relatedTarget || e.toElement : null;
    if (!f) {
      var dwell = Date.now() - t0;
      // Some browsers fire mouseout with clientY=undefined; coerce to -1 to make
      // it explicit (handlers should treat -1 as "left viewport, too late").
      var cy = (e && typeof e.clientY === 'number') ? e.clientY : -1;
      ps('exit_mouse', { u: P, cy: cy, dwell: dwell });
    }
  });

  var pObs = window.PerformanceObserver || window.MozPerformanceObserver || window.webkitPerformanceObserver;
  if (pObs) {
    (function() {
      var pd = {};
      var fcpDone = false;   // R989: guard so FCP is published exactly once
      function obsH(list) {
        for (var i = 0; i < list.getEntries().length; i++) {
          var e = list.getEntries()[i];
          if (e.entryType === 'navigation') {
            pd.tf = e.responseStart - e.requestStart;
            pd.dn = e.domainLookupEnd - e.domainLookupStart;
            pd.tc = e.connectEnd - e.connectStart;
            pd.fb = e.responseEnd - e.requestStart;
            pd.dl = e.domContentLoadedEventEnd - e.startTime;
            pd.lo = e.loadEventEnd - e.startTime;
            ps('perf', { u: P, ttfb: pd.tf, dns: pd.dn, tcp: pd.tc, fb: pd.fb, dl: pd.dl, lo: pd.lo });
          } else if (e.entryType === 'paint' && e.name === 'first-contentful-paint') {
            if (fcpDone) continue;   // R989: never publish FCP twice
            fcpDone = true;
            pd.fc = e.startTime;
            ps('perf', _btFlag({ u: P, fcp: pd.fc }));
          } else if (e.entryType === 'largest-contentful-paint') {
            pd.lc = e.startTime;
            ps('perf', _btFlag({ u: P, lcp: pd.lc }));
          } else if (e.entryType === 'layout-shift' && !e.hadRecentInput) {
            pd.cls = (pd.cls || 0) + e.value;
          }
        }
      }
      /* R989 — the paint observer MUST be buffered.
         gz-analytics.js is loaded with `defer`, so it executes AFTER HTML
         parsing. The 'first-contentful-paint' paint entry is queued the moment
         the page paints — which is BEFORE this deferred script runs (FCP=984ms
         vs DOMContentLoaded=1525ms measured on production). A non-buffered
         observer only receives entries queued AFTER observe() was called, so
         the real FCP entry was NEVER delivered and the site published the
         load-time fallback instead (see chkFS below).
         Verified against production: a non-buffered 'paint' observer created
         after load receives [] while a buffered one immediately returns the
         true first-contentful-paint with its original startTime.

         Uses a SEPARATE PerformanceObserver for 'paint': the spec forbids
         mixing `type` and `entryTypes` on one observer, and the other three
         entry types keep their existing non-buffered behaviour so
         navigation/LCP/layout-shift reporting is unchanged. */
      var oPaint = new pObs(obsH);
      try {
        oPaint.observe({ type: 'paint', buffered: true });
      } catch (e) {
        try { oPaint.observe({ type: 'paint' }); } catch (e2) {}
      }
      var o = new pObs(obsH);
      o.observe({ entryTypes: ['navigation', 'largest-contentful-paint', 'layout-shift'] });
      window.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'hidden' && pd.cls) {
          ps('perf', { u: P, cls: pd.cls });
        }
      });
      /* R989 — the load-time fallback.
         This used to publish under the key `fcp`, which made BI's `meta.fcp`
         mean "time from script start to window.load" on pages where the real
         paint entry was never delivered. Because `gz-analytics.js` is deferred,
         that was the COMMON case, so BI's FCP column was measuring load time
         (inflated by late ad/third-party resources) rather than paint time.
         It is now published as `loadReady`, which is what it actually is.
         The genuine FCP is published by the buffered paint observer above.
         Nothing is discarded: load readiness stays visible under an honest key. */
      function chkFS() {
        if (document.readyState === 'complete') {
          ps('perf', { u: P, loadReady: Date.now() - t0 });
        } else {
          window.addEventListener('load', function() {
            ps('perf', { u: P, loadReady: Date.now() - t0 });
          }, { once: true });
        }
      }
      if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', chkFS, { once: true });
      } else {
        chkFS();
      }
    })();
  }

  /* R988 — INP must only consider real interactions.
     Event Timing reports hover (mouseover/pointerover/pointerenter/mouseout/...) and
     scroll with interactionId === 0. Per the INP spec those are NOT
     interactions and must not feed INP. Taking the max over every entry made
     homepage "INP POOR" a measurement of mouse-hover churn across 466 cards:
     BI showed 1-3 POOR UV/day at avg 843ms while a throttled trace of real
     clicks showed no entry over 16ms. Hover cost is retained separately as
     inp_hover so the main-thread congestion is still observable.

     R990 — completes R988. R988's predicate was:
         if (interactionId is a number && > 0) -> interaction
         else -> match the event NAME against a discrete-input list
     The else-branch also fires when interactionId IS a number and equals 0,
     which is the modern-Chrome case for "not an interaction". And that name
     list contained pointerdown|pointerup|mousedown|mouseup|touchstart|touchend
     — exactly the events a SCROLL GESTURE emits with interactionId === 0.
     Measured consequence: a touch-scroll with the main thread busy for 920ms
     produced touchstart/pointerdown entries with interactionId === 0 that the
     old predicate scored as INP=920ms, while the spec-scored value was 0ms
     (no interaction happened at all). That is a real user scrolling, and it
     was published to BI as a slow interaction. BI: 5 of 22 homepage INP POOR
     rows (10d) came from sessions with ZERO clicks — INP is defined over
     interactions, so those rows were provably false.
     Fix: when the engine reports interactionId as a number, that number is
     authoritative (spec: only interactionId > 0 is an interaction). The
     name-based fallback now applies ONLY to engines with no interactionId
     property at all, and only to unambiguous discrete-input names.
     The excluded cost is NOT discarded: scroll-gesture pointer/touch entries
     are re-homed to a new inp_scroll channel, and hover stays in inp_hover. */
  var _gzIsInteraction = function(e){
    // Modern engines (Chrome/Edge/Safari) always expose interactionId as a
    // number. 0 means "not part of a discrete interaction" (hover, scroll, or
    // a pointer/touch event that never became a click) — must NOT feed INP.
    if (typeof e.interactionId === 'number') return e.interactionId > 0;
    // Legacy engines with no interactionId property at all: fall back to the
    // unambiguous discrete-input names only. pointerdown/pointerup/mousedown/
    // mouseup/touchstart/touchend are AMBIGUOUS — a scroll gesture emits them
    // too — so counting them here would re-introduce the false positive.
    return /^(click|dblclick|auxclick|contextmenu|keydown|keyup|keypress)$/.test(e.name || '');
  };

  /* INP Observer: Core Web Vitals 2025 */
  (function(){
    try {
      var _po2 = window.PerformanceObserver || window.webkitPerformanceObserver;
      if (_po2) {
        var _inpWorst = 0;
        var _hoverWorst = 0;
        // R990: scroll-gesture pointer/touch entries (interactionId === 0) are
        // no longer INP, but their duration IS real main-thread congestion.
        // Re-homed to its own channel so nothing is discarded.
        var _scrollWorst = 0;
        var _inpObs = new _po2(function(list) {
          var entries = list.getEntries();
          for (var i = 0; i < entries.length; i++) {
            var e = entries[i];
            if (_gzIsInteraction(e)) {
              if (e.duration > _inpWorst) _inpWorst = Math.round(e.duration);
            } else {
              if (e.duration > _hoverWorst) _hoverWorst = Math.round(e.duration);
              if (/^(pointerdown|pointerup|mousedown|mouseup|touchstart|touchend)$/.test(e.name || '')) {
                if (e.duration > _scrollWorst) _scrollWorst = Math.round(e.duration);
              }
            }
          }
        });
        _inpObs.observe({ type: 'event', buffered: true, durationThreshold: 16 });
        document.addEventListener('visibilitychange', function() {
          if (document.visibilityState === 'hidden' && _inpWorst > 0) {
            ps('inp_worst', { u: P, dur: _inpWorst });
          }
          // R988: hover/scroll cost is no longer folded into INP — report it on its
          // own so main-thread congestion stays visible instead of being discarded.
          if (document.visibilityState === 'hidden' && _hoverWorst >= 200) {
            ps('inp_hover', { u: P, dur: _hoverWorst });
          }
          // R990: scroll-gesture congestion, split out from hover.
          if (document.visibilityState === 'hidden' && _scrollWorst >= 200) {
            ps('inp_scroll', { u: P, dur: _scrollWorst });
          }
        });
      }
    } catch(e) {}
  })();

  /* Active engagement time: measure real user focus time */
  (function(){
    var _aeStart = Date.now();
    var _aeTotal = 0;
    var _aeVisible = !document.hidden;
    document.addEventListener('visibilitychange', function() {
      if (document.visibilityState === 'hidden') {
        if (_aeVisible) { _aeTotal += Date.now() - _aeStart; }
        _aeVisible = false;
      } else {
        _aeStart = Date.now();
        _aeVisible = true;
      }
    });
    window.addEventListener('beforeunload', function() {
      if (_aeVisible) { _aeTotal += Date.now() - _aeStart; }
      if (_aeTotal > 0) { ps('active_time', { u: P, ms: _aeTotal }); }
    });
  })();

  /* Web Vitals Rating: classify LCP/CLS/INP as good/needs-improvement/poor
     Thresholds (Google official 2024-2026):
     LCP:  good <=2500ms, poor >4000ms
     CLS:  good <=0.1,   poor >0.25
     INP:  good <=200ms,  poor >500ms                                       */
  (function(){
    function rate(metric, value) {
      if (value == null) return null;
      if (metric === 'lcp') return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
      if (metric === 'cls') return value <= 0.1  ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
      if (metric === 'inp') return value <= 200  ? 'good' : value <= 500  ? 'needs-improvement' : 'poor';
      if (metric === 'fcp') return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
      if (metric === 'ttfb')return value <= 800  ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
      return null;
    }
    var reported = { lcp: false, cls: false, inp: false, fcp: false };
    var pObs2 = window.PerformanceObserver || window.webkitPerformanceObserver;
    if (!pObs2) return;
    try {
      // LCP
      // R988: report on the same terms as CLS/INP below — finalize when the page
      // hides. Reporting from the first buffered batch captured an LCP candidate
      // that kept growing while an idle tab stayed open (BI homepage showed avg
      // 66s / max 457s "LCP" — 61-minute sessions, not paint times). LCP candidates
      // are also finalized at first user input, per the LCP spec.
      var lcpW = 0;
      new pObs2(function(list){
        var entries = list.getEntries();
        for (var i = 0; i < entries.length; i++) {
          var s = entries[i].startTime;
          if (s > lcpW) lcpW = s;
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      var _lcpFinalize = function(){
        if (reported.lcp || !lcpW) return;
        reported.lcp = true;
        ps('vitals_rating', _btFlag({ u: P, metric: 'lcp', v: Math.round(lcpW), r: rate('lcp', lcpW) }));
      };
      ['pointerdown', 'keydown', 'click'].forEach(function(ev){
        document.addEventListener(ev, _lcpFinalize, { capture: true, once: true, passive: true });
      });
      document.addEventListener('visibilitychange', function(){
        if (document.visibilityState === 'hidden') _lcpFinalize();
      });
      /* R989 — FCP as a rated vital.
         The paint entry must be observed with buffered:true, otherwise a
         deferred analytics script never receives it and the site has no true
         FCP at all. rate('fcp') already existed but was unreachable.
         FCP is final once painted, so it is reported as soon as it is known
         (no need to wait for hide like LCP/CLS/INP). */
      var fcpV = 0;
      new pObs2(function(list){
        for (var i = 0; i < list.getEntries().length; i++) {
          var e = list.getEntries()[i];
          if (e.name === 'first-contentful-paint' && e.startTime > fcpV) fcpV = e.startTime;
        }
      }).observe({ type: 'paint', buffered: true });
      var _fcpReport = function(){
        if (reported.fcp || !fcpV) return;
        reported.fcp = true;
        ps('vitals_rating', _btFlag({ u: P, metric: 'fcp', v: Math.round(fcpV), r: rate('fcp', fcpV) }));
      };
      // The buffered observer callback is async; flush on the next tick too.
      setTimeout(_fcpReport, 0);
      document.addEventListener('visibilitychange', function(){
        if (document.visibilityState === 'hidden') _fcpReport();
      });
      window.addEventListener('pagehide', _fcpReport);
      // CLS — R1123: session-window metric (CWV spec since 2021), NOT the
      // pre-2021 cumulative sum this used. A cumulative sum over a long engaged
      // session inflates past the 0.25 POOR threshold from micro-shifts spread
      // minutes apart (BI: /hexxagon/ cls=1.509 over a 147s session while no
      // 5s window exceeded ~0.03). Spec rules (web-vitals v3): a shift opens a
      // NEW window if gap since previous shift > 20s or window span >= 5s;
      // metric = max window sum. perf 'cls' line (L371) stays cumulative for
      // continuity.
      /* CLS source attribution (2027-01-01): production mobile CLS was 0.3–1.2 on the
         home page and the three boutique games, yet every lab reproduction (ads, fonts,
         overlays, viewport resize) measured 0.000. Record WHICH elements moved in the
         worst window so the next day of real traffic names the culprit instead of us
         guessing. Compact: up to 3 "id|tag.class" strings, 48 chars each. */
      var _clsWin = 0, _clsWinStart = 0, _clsLast = 0, _clsBest = 0, _clsWinSrc = {}, _clsBestSrc = [];
      function _clsNodeKey(n){
        if (!n) return '?';
        var id = n.id ? '#' + n.id : '';
        var cls = n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).slice(0,2).join('.') : '';
        return (n.nodeName || '?').toLowerCase() + id + cls;
      }
      new pObs2(function(list){
        var es = list.getEntries();
        for (var i = 0; i < es.length; i++) {
          var e = es[i];
          if (e.hadRecentInput) continue;
          if (!_clsWin || e.startTime - _clsLast > 20000 || e.startTime - _clsWinStart >= 5000) {
            if (_clsWin > _clsBest) { _clsBest = _clsWin; _clsBestSrc = Object.keys(_clsWinSrc).sort(function(a,b){return _clsWinSrc[b]-_clsWinSrc[a]}).slice(0,3); }
            _clsWin = 0; _clsWinStart = e.startTime; _clsWinSrc = {};
          }
          _clsWin += e.value;
          _clsLast = e.startTime;
          var srcs = e.sources || [];
          for (var k = 0; k < srcs.length && k < 5; k++) {
            var key = _clsNodeKey(srcs[k].node).slice(0, 48);
            _clsWinSrc[key] = (_clsWinSrc[key] || 0) + e.value;
          }
          if (_clsWin > _clsBest) { _clsBest = _clsWin; _clsBestSrc = Object.keys(_clsWinSrc).sort(function(a,b){return _clsWinSrc[b]-_clsWinSrc[a]}).slice(0,3); }
        }
      }).observe({ type: 'layout-shift', buffered: true });
      var _clsReport = function(){
        if (!reported.cls && _clsBest) {
          reported.cls = true;
          ps('vitals_rating', { u: P, metric: 'cls', v: Math.round(_clsBest * 1000) / 1000, r: rate('cls', _clsBest), src: _clsBestSrc.join('|').slice(0, 150) });
        }
      };
      document.addEventListener('visibilitychange', function(){
        if (document.visibilityState === 'hidden') _clsReport();
      });
      window.addEventListener('pagehide', _clsReport);
      // INP — use existing _inpWorst logic
      var inpW = 0;
      new pObs2(function(list){
        for (var i = 0; i < list.getEntries().length; i++) {
          // R988: only real interactions feed INP (see _gzIsInteraction above).
          // This is the path that produced daily homepage INP POOR rows at
          // avg 843ms from hover churn alone.
          if (!_gzIsInteraction(list.getEntries()[i])) continue;
          if (list.getEntries()[i].duration > inpW) inpW = Math.round(list.getEntries()[i].duration);
        }
      }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
      document.addEventListener('visibilitychange', function(){
        if (document.visibilityState === 'hidden' && !reported.inp && inpW > 0) {
          reported.inp = true;
          ps('vitals_rating', { u: P, metric: 'inp', v: inpW, r: rate('inp', inpW) });
        }
      });
    } catch(e) {}
  })();

  /* Rage Click Detection: user rapidly clicks same spot 3+ times in 1s
     — strong signal of broken UI / dead buttons / no feedback
     R1034 (2026-11-02): CANVAS/SVG exempt — the game rendering surface.
     Rapid repeated clicks on a canvas ARE the gameplay in clicker-genre
     games (2026-10-27 /cookie-clicker/: 598 rage_click from 1 uv, all
     CANVAS targets with full feedback: gz-r893-ring/float-text/particle).
     "Dead UI" cannot be judged from outside a canvas (feedback lives in
     game state), so rage_click on a gameplay surface is a systematic
     false positive. dead_click keeps covering real clickable DOM.        */
  (function(){
    var _rcLastTarget = null;
    var _rcLastTime = 0;
    var _rcCount = 0;
    var _rcLastX = 0, _rcLastY = 0;
    document.addEventListener('click', function(e){
      // R1155: keyboard-synthesised clicks (Enter/Space on a focused button)
      // fire with clientX/Y=0 and detail=0. Rapid key-repeat (cribbage deal,
      // tetravex restart) chained into rage bursts at x=0,y=0 (2026-11-13/14:
      // cribbage 51, zen-garden 20, tetravex 13 — all detail=0 artifacts).
      // Only real mouse clicks (detail>=1) may feed the rage detector.
      if (!e.detail) return;
      var now = Date.now();
      var x = e.clientX || 0, y = e.clientY || 0;
      var tg = e.target;
      var tn = (tg && tg.tagName) ? tg.tagName.toUpperCase() : '';
      if (tn === 'CANVAS' || tn === 'SVG' || (tg && tg.ownerSVGElement)) {
        // gameplay surface: break any rage chain, do not count
        _rcCount = 0; _rcLastTarget = null;
        _rcLastTime = now; _rcLastX = x; _rcLastY = y;
        return;
      }
      var sameArea = Math.abs(x - _rcLastX) < 30 && Math.abs(y - _rcLastY) < 30;
      if (e.target === _rcLastTarget && now - _rcLastTime < 1000 && sameArea) {
        _rcCount++;
        if (_rcCount >= 3) {
          ps('rage_click', { u: P, tag: e.target.tagName, cls: (e.target.className||'').toString().slice(0,50), x: x, y: y, n: _rcCount });
          _rcCount = 0; // reset, report once per burst
        }
      } else {
        _rcCount = 1;
      }
      _rcLastTarget = e.target;
      _rcLastTime = now;
      _rcLastX = x; _rcLastY = y;
    }, true);
  })();

  /* Dead Click Detection: user clicks but no visual feedback / state change within 1s
     — signals non-interactive element that LOOKS clickable (UX confusion)     */
  (function(){
    // Snapshot of element state before click; if no state change after 1.5s → dead
    document.addEventListener('click', function(e){
      var t = e.target;
      var tag = t.tagName;
      // Only flag suspicious elements: divs/spans/labels that aren't links
      if (tag === 'DIV' || tag === 'SPAN' || tag === 'LABEL' || tag === 'LI' || tag === 'IMG' || tag === 'SVG' || tag === 'P') {
        var lookClickable = t.getAttribute('role') === 'button'
          || t.onclick
          || (t.style && t.style.cursor === 'pointer')
          || (t.className && /click|card|btn|tile|thumb|seg/i.test(t.className.toString()));
        if (lookClickable) {
          var clickedAt = Date.now();
          var sel = (t.tagName || '?') + '.' + (t.className||'').toString().slice(0,40);
          // Snapshot element class/aria-expanded/style to detect any visual change
          var snapClass = t.className.toString();
          var snapAria = t.getAttribute('aria-expanded') || '';
          var snapInline = t.getAttribute('style') || '';
          // R1173: was the element actually visible at click time? (A click can
          // only land on something the user could see; keep the fact explicit so
          // the hidden-at-check exemption below can never mask a click that
          // landed on an already-hidden element.)
          var snapVisible = t.getClientRects().length !== 0;
          // After 1.5s, check if any state changed (= onclick worked = NOT dead)
          setTimeout(function(){
            if (location.pathname === P && Date.now() - clickedAt >= 1400) {
              var nowClass = t.className.toString();
              var nowAria = t.getAttribute('aria-expanded') || '';
              var nowInline = t.getAttribute('style') || '';
              var stateChanged = (snapClass !== nowClass) || (snapAria !== nowAria) || (snapInline !== nowInline);
              /* R1056 (2026-11-05): rapid re-click ack-overlap false positive.
                 When a re-click lands while a PREVIOUS click's transient ack class
                 is still on the element, the capture-phase snapshot already contains
                 that ack. classList.add is idempotent + hold timers re-arm, so the
                 same class is present at the 1.5s check → snap==now → reported dead
                 although the user watched the element visibly react <1.7s ago.
                 Observed sel strings carrying a live ack: kakuro DIV.ctrl-btn
                 gz-pressed (4, 11-05), 8-ball DIV.tutorial-card tut-press (8,
                 11-05, local repro reproduces 1/5 rapid clicks), kakuro
                 DIV.tier-btn tier-clicked0 (7, 11-04), word-conn gz-dead-btn.
                 Fix lives HERE (not per-page ack rotation) because every R381-family
                 page is exposed. Guard is token-scoped to the transient-feedback
                 class family shipped by rounds R381-R1053; persistent state classes
                 (active/selected/open) are NOT exempted. */
              var _gzAckLive = /(?:^|\s)[\w-]*(?:pressed|press|tapped|clicked|ack|rej|shake|bump)[\w-]*(?:\s|$)/i;
              /* R1173: homepage how-to-play steps ack with flash0/flash1
                 (alternating so back-to-back clicks re-trigger the CSS anim).
                 Token not in the R1056 family → BI 11-17 19:59 / DIV.gz-step
                 flash0 + DIV.gz-step-i flash0 dead_click pair while the user
                 had just watched both cards light up. Exact-token match so
                 any control permanently NAMED flash* is unaffected mid-word. */
              var _gzAckFlash = /(?:^|\s)flash\d*(?:\s|$)/;
              /* R1062 (2026-11-07): rebuild-detachment false positive.
                 Games whose handler rebuilds the DOM on every interaction
                 (tetravex updateTray()/showLevels() innerHTML=''; zen-garden
                 level grid; 8-ball tutorial) DESTROY the clicked node as the
                 direct result of a SUCCESSFUL interaction — level select,
                 tile pick-up, tutorial Next all navigate away and replace
                 the subtree. The 1.5s callback then compares the detached
                 node's frozen className (never changes) → stateChanged=false
                 → false dead_click on exactly the pages' most-used controls
                 (BI 2026-11-06: /tetravex/ 5 dead in one unload burst:
                 level-card + 4×tray-tile at 19:27:13; /zen-garden/ 1
                 level-card). isConnected=false ⇒ the click handler ran and
                 deliberately removed this element ⇒ the interaction was
                 processed; a genuinely dead control always stays attached.
              if (!stateChanged && !t.isConnected) {
                return; // node was rebuilt away by a working handler — alive
              } */
              /* R1173 (2026-11-18): generalized the R1062 exemption to
                 hidden-not-detached. The R1172 dismiss-by-card-click pattern
                 (overlay/dialog closes via PARENT classList.remove('show') →
                 display:none): the clicked card node stays CONNECTED with an
                 unchanged className, yet the user watched the whole dialog
                 vanish — a genuinely visible outcome the className diff can
                 never see. BI proof of the underlying demand: /nuritwin/
                 DIV.overlay-card dead_click ×14 (11-17 19:39 + 11-18 03:18 +
                 11-18 07:26 arrival batches, ALL pre-R1172 deploy 13:24 GMT).
                 getClientRects()==0 at check time while visible at click time
                 ⇒ the handler hid the subtree ⇒ interaction processed. A
                 genuinely dead control stays visible. Covers win/settings/
                 level/title overlays on nuritwin + the gz-ob-card family +
                 every future dismiss-by-class-toggle page, one file, no
                 per-page ack needed. */
              /* R1218 (2026-11-27): generalize R1173 to opacity-hidden screens.
                 14 live games hide screens with .hidden{opacity:0;pointer-events:none}
                 + opacity transition (color-cascade, code-robot family). Such nodes
                 keep layout boxes → getClientRects() stays non-empty → R1173
                 exemption never fires → false dead_click on the most-used control
                 (level-btn) of every fade-transition game. BI: /color-cascade/
                 DIV.level-btn.unlocked ×11 across 7 sessions (11-22..11-26), users
                 stayed 100s+ after the "dead" click; live repro shows the click
                 works (game-screen hidden:false, canvas 193k px).
                 Effective invisibility = self or any ancestor opacity:0 /
                 visibility:hidden. snapVisible still gates the click itself. */
              function _gzEffInvisible(n){
                for(;n&&n!==document.documentElement;n=n.parentElement){
                  var s=getComputedStyle(n);
                  if(s.opacity==='0'||s.visibility==='hidden'||s.display==='none')return true;
                }
                return false;
              }
              if (!stateChanged && (!t.isConnected || (snapVisible && (t.getClientRects().length === 0 || _gzEffInvisible(t))))) {
                return; // rebuilt away OR hidden by a working handler — alive
              }
              /* R1121 (2026-11-09): decorative card-face exemption. BI /blackjack/
                 11-07 20:37 + 02:14: DIV.card-front dead_click ×3 — the .card /
                 .card-front elements are pure CSS-flip visuals; every Blackjack
                 control is a <button>. Users instinctively tap the cards they were
                 just dealt; the tap is harmless, not a broken affordance.
                 Sibling family (tetravex/zen-garden level cards) is NOT exempt —
                 those ARE the controls; the exemption word pair (card + face/
                 front/back) keeps any real card-tap game (slap games) covered. */
              var _gzDecorCard = /(?:^|[\s.\-])card[\s\-]?(?:front|back|face)(?:$|[\s.\-])/i;
              if (_gzDecorCard.test(sel)) return;
              if (!stateChanged && !_gzAckLive.test(snapClass) && !_gzAckFlash.test(snapClass)) {
                ps('dead_click', { u: P, sel: sel });
              }
            }
          }, 1500);
        }
      }
    }, true);
  })();

  window.gzAnalytics = {
    gameLoaded: function() { if (st.gL) return; st.gL = true; ps('g_loaded', { u: P }); },
    gameStart:  function() { if (st.gS) return; st.gS = true; ps('g_start',  { u: P }); },
    gameEnd:    function(sc) { if (st.gE) return; st.gE = true; ps('g_end', { u: P, sc: sc || null }); },
    // 2026-12-19: generic event sink for product features (daily_done, end-card rec_click …)
    track: function(name, data) { try { if (name && /^[a-z_]{2,40}$/.test(name)) ps(name, Object.assign({ u: P }, data || {})); } catch (e) {} },
    // 2026-06-10: exposed for monetag-manager.js to push ad events to BI server.
    // Each event becomes row with event='gz_ad_event' in BI; meta JSON includes type/network/zoneId/ab_variant.
    sendAd: function(type, data) {
      try { ps('gz_ad_event', Object.assign({ t: type }, data || {})); } catch(e) {}
    }
  };

  if (requestIdleCallback) {
    requestIdleCallback(function() {
      if (document.prerendering) return;  // R1117: idle flush fires even in
      // hidden prerender docs (Chrome runs idle callbacks there) — was the real
      // ghost leak: u_enter/ms_* batch sent seconds after prerender
      // start, before any pagehide gate could purge. Activation's
      // prerenderingchange flush covers activated docs instead.
      var b = gB();
      if (b.length) { snd(b); sB([]); }
    }, { timeout: 5000 });
  }
})();
