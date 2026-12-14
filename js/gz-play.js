/* gz-play.js — Play tracking for the trending algorithm (layout goal 2026-12-02).
   Sends game_play {slug, session_id, ts} to the Cloudflare Worker POST /api/play:
     - on entering a game page (counts as 1 play)
     - on the player's FIRST interaction (first:true → only counts the session, no extra play)
   Slug = first path segment. session_id = sessionStorage (same tab) with localStorage fallback.
   Never sends from local/file origins (mirrors gz-analytics guard). Failures are silent (sendBeacon/keepalive). */
(function () {
  var h = location.hostname;
  if (!h || /^127\./.test(h) || /^(localhost|0\.0\.0\.0|\[::1\]|::1)$/i.test(h)) return;
  var m = location.pathname.match(/^\/([a-z0-9][a-z0-9-]{0,99})\/?(?:index\.html)?$/i);
  if (!m) return;
  var slug = m[1].toLowerCase();
  var SID_KEY = 'gz_sid';
  var sid = '';
  try { sid = sessionStorage.getItem(SID_KEY) || ''; } catch (e) {}
  if (!sid) { try { sid = localStorage.getItem(SID_KEY) || ''; } catch (e) {} }
  if (!sid) { sid = 's-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
  try { sessionStorage.setItem(SID_KEY, sid); } catch (e) {}
  try { localStorage.setItem(SID_KEY, sid); } catch (e) {}
  var API_BASE = (window.GAMEZIPPER_PLAY_API_URL || 'https://wishes.gamezipper.com');
  var EP = API_BASE + '/api/play';
  // Feature flag: only send once the Worker advertises the trending route (200 vs 404 before deploy).
  // This is a CROSS-ORIGIN request: no-cors always produced an opaque status-0 response, so `enabled` could never become true
  // even after the Worker was deployed. The Worker already allows https://gamezipper.com through CORS; use cors and r.ok.
  var enabled = false;
  try { fetch(API_BASE + '/api/trending', { method: 'GET', mode: 'cors', cache: 'no-store' }).then(function (r) { enabled = !!r.ok; if (enabled) send(false); }).catch(function () {}); } catch (e) {}
  function send(first) {
    if (!enabled) return;
    var body = JSON.stringify({ slug: slug, session_id: sid, ts: Date.now(), first: !!first });
    try { if (navigator.sendBeacon) { navigator.sendBeacon(EP, new Blob([body], { type: 'application/json' })); return; } } catch (e) {}
    try { fetch(EP, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: body }).catch(function () {}); } catch (e) {}
  }
  var done = false;
  function once() { if (done) return; done = true; send(true); }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    addEventListener(ev, once, { once: true, passive: true, capture: true });
  });
})();
