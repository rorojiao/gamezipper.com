/* gz-es-overlay.js — Spanish UI layer for /es/ pages (A0 2026-12-19, A1 extended 2026-12-19)
 *
 * Canvas boutique games (2048 Nebula / Tetris Neon Stack / Magic Sort) render with
 * Canvas fillText; the 170 OpenGame-rebuilt titles render through Cocos Labels that
 * cocos-i18n.js already turns zh→en. This overlay adds en→es on top of BOTH paths,
 * so game code stays untouched:
 *   - fillText hook (canvas games)
 *   - cocos-i18n: wraps window.__gzI18n.tr so every translated Label also gets es
 *   - DOM MutationObserver (end cards, buttons)
 * Dictionary: inline core (boutique strings) + /js/i18n-es-core.json (cross-game UI).
 * Long-tail game-specific sentences stay English (no machine translation on live pages).
 */
(function () {
  var LANG = (document.documentElement.getAttribute('lang') || 'es').toLowerCase();
  var DICT_FILE = { es: '/js/i18n-es-core.json?v=20261219A1d', pt: '/js/i18n-pt-core.json?v=20261219A2b' }[LANG] || '/js/i18n-es-core.json?v=20261219A1c';
  // boutique inline strings are Spanish-only; Portuguese pages rely on the core dict + composites
  var ES = LANG === 'es' ? {
    'Play': 'Jugar', 'Play again': 'Jugar otra vez', 'Score': 'Puntos', 'Best': 'Récord', 'Undo': 'Deshacer',
    'Paused too long': 'Pausa demasiado larga', 'Keep the pieces moving.': 'Mantén las piezas en movimiento.',
    'Keep the nebula moving.': 'No dejes de mover la nebulosa.', 'EN': 'ES',
    '2048 Nebula': '2048 Nebula', 'Slide · Merge · Reach 2048': 'Desliza · Fusiona · Llega a 2048',
    'Nebula cleared!': '¡Nebula despejada!', 'You reached the winning milestone. 2048 awaits on your next run.': 'Has alcanzado la meta. El 2048 te espera en la próxima partida.',
    'No more moves': 'No hay más movimientos', 'Slide strategically and try again.': 'Desliza con estrategia y vuelve a intentarlo.',
    'Too slow': 'Demasiado lento', 'next goal ': 'siguiente meta ',
    'Tetris Neon Stack': 'Tetris Neon Stack', 'Stack · Clear · Level up': 'Apila · Limpia · Sube de nivel',
    'Level 2 reached!': '¡Nivel 2 alcanzado!', 'Ten lines cleared. The stack keeps falling.': 'Diez líneas limpiadas. La pila sigue cayendo.',
    'Top out': 'Te has pasado', 'The stack reached the top. Try again.': 'La pila llegó arriba. Vuelve a intentarlo.',
    'Lines': 'Líneas', 'Level': 'Nivel', 'Next': 'Siguiente', 'Hold': 'Guardar', 'Paused': 'Pausa',
    'Magic Sort: Chroma Lab': 'Magic Sort: Chroma Lab', 'Pour · Match · Clear the lab': 'Vierte · Combina · Limpia el laboratorio',
    'Hint': 'Pista', 'Restart': 'Reiniciar', 'Lab cleared!': '¡Laboratorio despejado!', 'Three tiers sorted. The lab keeps going.': 'Tres niveles ordenados. El laboratorio sigue.',
    'Moves': 'Movimientos', 'Tiers': 'Niveles', 'Siguiente level': 'Siguiente nivel', 'Next level': 'Siguiente nivel'
  } : {};
  var READY = false, LISTENERS = [];
  function onReady(fn) { if (READY) fn(); else LISTENERS.push(fn); }
  // load the cross-game core dictionary (same origin, tiny)
  try {
    var x = new XMLHttpRequest(); x.open('GET', DICT_FILE, true);
    x.onload = function () { try { var j = JSON.parse(x.responseText); for (var k in j) { if (k.charAt(0) !== '_') ES[k] = j[k]; } } catch (e) {} READY = true; LISTENERS.forEach(function (f) { try { f(); } catch (e) {} }); };
    x.onerror = function () { READY = true; LISTENERS.forEach(function (f) { try { f(); } catch (e) {} }); };
    x.send();
  } catch (e) { READY = true; }

  function tr(s) {
    if (typeof s !== 'string' || !s) return s;
    var hit = ES[s];
    if (hit !== undefined) return hit;
    var core = s.replace(/\s+/g, ' ').trim();
    hit = ES[core];
    if (hit !== undefined) return hit;
    var m = core.match(/^([A-Za-z][A-Za-z ]{1,30}):\s*(.+)$/);
    if (m && ES[m[1]] !== undefined) return ES[m[1]] + ': ' + m[2];
    // "Level 12" / "Day 3" — translate the word, keep the number
    m = core.match(/^([A-Za-z]+) (\d{1,4})$/);
    if (m && ES[m[1]] !== undefined) return ES[m[1]] + ' ' + m[2];
    // composite: sentence + labels — longest keys first so "Play again" beats "Play"
    var out = core, changed = false;
    var keys = Object.keys(ES).filter(function (k) { return k.length > 2; }).sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      // whole-word only: "Play" must not rewrite "Play more free games" into "Jugar more free games"
      var rx = new RegExp('(^|[^A-Za-z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^A-Za-z])');
      if (rx.test(out)) { out = out.replace(new RegExp(rx.source, 'g'), function (m, pre) { return pre + ES[k]; }); changed = true; }
    }
    return changed ? out : s;
  }

  function hookCanvas() {
    try {
      var P = CanvasRenderingContext2D.prototype; if (!P || P.__gzEs) return;
      var orig = P.fillText;
      P.fillText = function (text, x, y, mw) { try { text = tr(text); } catch (e) {} return orig.call(this, text, x, y, arguments.length > 3 ? mw : undefined); };
      P.__gzEs = true;
    } catch (e) {}
  }
  function hookCocosI18n() {
    // cocos-i18n.js exposes window.__gzI18n.tr(s) → English. Wrap so its output goes en→es.
    try {
      var I = window.__gzI18n;
      if (I && typeof I.tr === 'function' && !I.__gzEsWrapped) {
        var orig = I.tr;
        I.tr = function (s) { return tr(orig(s)); };
        I.__gzEsWrapped = true;
      }
    } catch (e) {}
    // cocos-i18n may also be loaded AFTER this overlay: poll briefly
    if (!(window.__gzI18n && window.__gzI18n.__gzEsWrapped)) { var n = 0; var t = setInterval(function () { hookCocosI18n(); if ((window.__gzI18n && window.__gzI18n.__gzEsWrapped) || ++n > 40) clearInterval(t); }, 250); }
  }
  var BUSY = false;
  function trNode(el) { if (!el || BUSY) return; var v = el.textContent; if (typeof v !== 'string' || !v) return; var t = tr(v); if (t !== v) { BUSY = true; try { el.textContent = t; } finally { BUSY = false; } } }
  // DOM text: boutique games write #card-title/#card-sub/#start; DOM-rendered titles
  // (iron-ink-riddle …) write arbitrary <button>/<p>/<h2>/<a>/<span> text. Walk text nodes
  // whose parent is a leaf-ish element and swap whole-string dictionary hits only.
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, OPTION: 1 };
  function walk(root) {
    if (!root) return;
    var el = root.nodeType === 1 ? root : root.parentElement; if (!el || SKIP[el.tagName] || el.isContentEditable) return;
    if (root.nodeType === 3) { var v = root.nodeValue; if (typeof v === 'string' && v.length < 80) { var t = tr(v); if (t !== v) { BUSY = true; try { root.nodeValue = t; } finally { BUSY = false; } } } return; }
    var stack = [root];
    while (stack.length) { var n = stack.pop(); if (n.nodeType === 3) { walk(n); continue; } if (n.nodeType !== 1) continue; if (SKIP[n.tagName] || n.id === 'gz-es-overlay') continue; for (var c = n.firstChild; c; c = c.nextSibling) stack.push(c); }
  }
  function hookDom() {
    function trAll() { walk(document.body); }
    function go() { trAll(); if (window.MutationObserver) new MutationObserver(function () { if (!BUSY) trAll(); }).observe(document.body, { childList: true, subtree: true, characterData: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
  hookCanvas(); onReady(hookCocosI18n); onReady(hookDom);
})();
