/* First successful player action and durable delivery for instrumented games. */
(function () {
  'use strict';

  const game = location.pathname.split('/').filter(Boolean).find(slug =>
    ['2048', 'tetris', 'magic-sort'].includes(slug));
  if (!game || window.gzGrowth) return;

  const endpoint = 'https://bi.gamezipper.com/api/collect';
  const prefix = 'gz_growth_outbox:';
  const maxAge = 7 * 86400000;
  const params = new URLSearchParams(location.search);
  const qa = params.get('gz_growth_qa') === '1';
  const pending = new Map();
  let timer;
  let sending = false;
  let delay = 5000;
  let gestureAt = -Infinity;
  let round = 0;
  let started = false;
  let ready = false;

  function identity(store, key) {
    try {
      const storage = window[store];
      const id = storage.getItem(key) || crypto.randomUUID();
      storage.setItem(key, id);
      return id;
    } catch {
      return crypto.randomUUID();
    }
  }

  const vid = identity('localStorage', 'gz_vid');
  const sid = identity('sessionStorage', 'gz_sid');
  const view = crypto.randomUUID();
  let referrer = '';
  try {
    const ref = new URL(document.referrer);
    referrer = ref.origin + ref.pathname;
  } catch {}
  let embed = window.self === window.top ? 'top' : 'external';
  if (embed !== 'top' && referrer.startsWith(location.origin + '/')) {
    embed = params.get('utm_source') === 'home-hero' ? 'home' : 'internal';
  }

  function queue(event, detail) {
    const entry = {
      site: location.hostname, path: location.pathname, vid, sid,
      device: /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
      screen: window.innerWidth + 'x' + window.innerHeight,
      browser: navigator.userAgent, os: navigator.platform, referrer,
      e: event, t: Date.now(), event_id: crypto.randomUUID(),
      d: { schema: 1, game, view, round, surface: embed, emb: Number(embed !== 'top'), qa: Number(qa), ...detail },
    };
    pending.set(entry.event_id, entry);
    try {
      localStorage.setItem(prefix + entry.event_id, JSON.stringify(entry));
    } catch {}
    flush();
  }

  function collect() {
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith(prefix)) continue;
        const entry = JSON.parse(localStorage.getItem(key));
        if (entry && entry.t >= Date.now() - maxAge) {
          pending.set(entry.event_id, entry);
        } else {
          localStorage.removeItem(key);
        }
      }
    } catch {}
    for (const [id, entry] of pending) {
      if (entry.t >= Date.now() - maxAge) continue;
      pending.delete(id);
    }
    return [...pending.values()].slice(0, 16);
  }

  async function flush() {
    if (sending) return;
    clearTimeout(timer);
    const entries = collect();
    if (!entries.length) return;
    sending = true;
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: entries }),
        keepalive: true,
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || result.status !== 'ok' ||
          result.inserted + result.deduped !== entries.length) {
        throw Error('unacknowledged events');
      }
      for (const entry of entries) {
        pending.delete(entry.event_id);
        try {
          localStorage.removeItem(prefix + entry.event_id);
        } catch {}
      }
      delay = 5000;
      if (pending.size || entries.length === 16) timer = setTimeout(flush, 0);
    } catch {
      timer = setTimeout(flush, delay);
      delay = Math.min(60000, delay * 2);
    } finally {
      clearTimeout(deadline);
      sending = false;
    }
  }

  function recordGesture(event) {
    if (!event.isTrusted || document.hidden || document.prerendering) return;
    gestureAt = performance.now();
  }
  for (const event of ['keydown', 'pointerdown', 'pointerup', 'click']) {
    window.addEventListener(event, recordGesture, { capture: true, passive: true });
  }
  window.addEventListener('online', flush);
  window.addEventListener('pagehide', flush);
  window.addEventListener('pageshow', flush);

  function checkReady() {
    if (ready || document.hidden || document.prerendering || !window.__omGame?.getState) return;
    ready = true;
    queue('game_ready', { ready_ms: Math.round(performance.now()) });
  }

  function finish(result) {
    if (!started) return;
    queue('game_end', { result });
    started = false;
  }

  window.gzGrowth = {
    action(type, changed) {
      if (performance.now() - gestureAt > 200 || document.hidden || document.prerendering) return;
      checkReady();
      if (type === 'restart') {
        finish('restart');
        round += 1;
      } else if (changed && !started) {
        started = true;
        queue('game_start', { action: type });
        if (embed === 'home') window.dispatchEvent(new Event('gz:game-start'));
      }
    },
  };

  const watcher = setInterval(() => {
    checkReady();
    if (!started) return;
    const phase = window.__omGame.getState().phase;
    if (phase === 'win' || phase === 'loss') {
      finish(phase);
      round += 1;
    }
  }, 300);
  window.addEventListener('pagehide', event => {
    if (!event.persisted) clearInterval(watcher);
  });
  const gameDirectory = new URL('./', location.href).href;
  const gameClient = gameDirectory + 'client.js';

  function reportGameError(event) {
    const target = event.target;
    const clientLoad = target instanceof HTMLScriptElement &&
      target.src.split(/[?#]/, 1)[0] === gameClient;
    const runtime = event instanceof ErrorEvent &&
      (started || event.filename?.startsWith(gameDirectory));
    if (!clientLoad && !runtime) return;
    window.removeEventListener('error', reportGameError, true);
    const error = clientLoad ? 'client_load' : 'runtime';
    if (document.prerendering) {
      document.addEventListener('prerenderingchange', () => queue('game_error', { error }), { once: true });
    } else {
      queue('game_error', { error });
    }
  }

  window.addEventListener('error', reportGameError, true);
  checkReady();
  flush();
})();
