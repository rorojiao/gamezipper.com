/* gz-es-overlay.js — Spanish UI layer for the canvas boutique games (A0 slice, 2026-12-19)
 *
 * 2048 Nebula / Tetris Neon Stack / Magic Sort render their UI with Canvas fillText and
 * pick en|zh-CN from navigator.language. The game code is off-limits, so this overlay does
 * what cocos-i18n.js does for the Cocos titles: hook the text-drawing entry point and swap
 * known English strings for Spanish. Loaded only under /es/.
 * Idempotent, no-ops when the canvas API is missing, keeps numbers untouched.
 */
(function () {
  var ES = {
    // shared
    'Play': 'Jugar', 'Play again': 'Jugar otra vez', 'Score': 'Puntos', 'Best': 'Récord', 'Undo': 'Deshacer',
    'Paused too long': 'Pausa demasiado larga', 'Keep the pieces moving.': 'Mantén las piezas en movimiento.',
    'Keep the nebula moving.': 'No dejes de mover la nebulosa.', 'EN': 'ES',
    // 2048 Nebula
    '2048 Nebula': '2048 Nebula', 'Slide · Merge · Reach 2048': 'Desliza · Fusiona · Llega a 2048',
    'Nebula cleared!': '¡Nebula despejada!', 'You reached the winning milestone. 2048 awaits on your next run.': 'Has alcanzado la meta. El 2048 te espera en la próxima partida.',
    'No more moves': 'No hay más movimientos', 'Slide strategically and try again.': 'Desliza con estrategia y vuelve a intentarlo.',
    'Too slow': 'Demasiado lento', 'next goal ': 'siguiente meta ',
    // Tetris Neon Stack
    'Tetris Neon Stack': 'Tetris Neon Stack', 'Stack · Clear · Level up': 'Apila · Limpia · Sube de nivel',
    'Level 2 reached!': '¡Nivel 2 alcanzado!', 'Ten lines cleared. The stack keeps falling.': 'Diez líneas limpiadas. La pila sigue cayendo.',
    'Top out': 'Te has pasado', 'The stack reached the top. Try again.': 'La pila llegó arriba. Vuelve a intentarlo.',
    'Lines': 'Líneas', 'Level': 'Nivel', 'Next': 'Siguiente', 'Hold': 'Guardar', 'Paused': 'Pausa',
    // Magic Sort
    'Magic Sort: Chroma Lab': 'Magic Sort: Chroma Lab', 'Pour · Match · Clear the lab': 'Vierte · Combina · Limpia el laboratorio',
    'Level': 'Nivel', 'Hint': 'Pista', 'Restart': 'Reiniciar',
    'Lab cleared!': '¡Laboratorio despejado!', 'Three tiers sorted. The lab keeps going.': 'Tres niveles ordenados. El laboratorio sigue.',
    // score-suffixed subs: "<sentence> <label>: 123 · <label>: 456" → translate the labels in place
    'Moves': 'Movimientos', 'Tiers': 'Niveles', 'Siguiente level': 'Siguiente nivel', 'Next level': 'Siguiente nivel'
  };
  function tr(s) {
    if (typeof s !== 'string') return s;
    var hit = ES[s];
    if (hit !== undefined) return hit;
    // strings with a trailing/leading number or punctuation: try the trimmed core
    var core = s.replace(/\s+/g, ' ').trim();
    hit = ES[core];
    if (hit !== undefined) return hit;
    // "Score: 123" style — translate the label, keep the number
    var m = core.match(/^([A-Za-z][A-Za-z ]{1,30}):\s*(.+)$/);
    if (m && ES[m[1]] !== undefined) return ES[m[1]] + ': ' + m[2];
    // composite "<English sentence> <Label>: 123 · <Label>: 456" — translate sentence + labels, keep numbers
    var out = core, changed = false;
    for (var k in ES) { if (k.length > 2 && out.indexOf(k) >= 0) { out = out.split(k).join(ES[k]); changed = true; } }
    return changed ? out : s;
  }
  function hook() {
    try {
      var P = CanvasRenderingContext2D.prototype;
      if (!P || P.__gzEs) return !!P;
      var orig = P.fillText;
      P.fillText = function (text, x, y, mw) {
        try { text = tr(text); } catch (e) {}
        return orig.call(this, text, x, y, arguments.length > 3 ? mw : undefined);
      };
      P.__gzEs = true;
      // DOM text (end-card title/sub, button) — the games assign textContent directly.
      // A MutationObserver on the three known nodes, with a re-entrancy guard so our own
      // write does not loop, covers every assignment (title, sub with score suffix, button).
      var BUSY = false;
      function trNode(el) {
        if (!el || BUSY) return;
        var v = el.textContent; if (typeof v !== 'string' || !v) return;
        var t = tr(v);
        if (t !== v) { BUSY = true; try { el.textContent = t; } finally { BUSY = false; } }
      }
      function trAll() { trNode(document.getElementById('card-title')); trNode(document.getElementById('card-sub')); trNode(document.getElementById('start')); }
      document.addEventListener('DOMContentLoaded', function () {
        trAll();
        if (window.MutationObserver) { new MutationObserver(trAll).observe(document.body, { childList: true, subtree: true, characterData: true }); }
      });
      return true;
    } catch (e) { return false; }
  }
  if (!hook()) { try { hook(); } catch (e) {} }
})();
