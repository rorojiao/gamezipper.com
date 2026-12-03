/* gz-category.js — Poki-aligned CATEGORY page layer (layout goal 2026-12-02). Vanilla JS.
   Reads the page's data-cat attribute on <main id="gz-cat-page" data-cat="puzzle"> and renders:
   top bar (logo + title + search + SORT dropdown: Recommended/Popular/New/A-Z) · grid 4/3/2 cols (1:1 cards) · category chips (below grid, poki order) · SEO text + FAQ (existing markup stays).
   Sorting: Recommended = trending order (score), Popular = plays_7d desc, New = isNew, A-Z = name. */
(function () {
  var page = document.getElementById('gz-cat-page'); if (!page || typeof GAMES === 'undefined') return;
  var CAT = (page.dataset.cat || 'puzzle').toLowerCase();
  var CAT_LABEL = { puzzle: 'Puzzle', arcade: 'Arcade', casual: 'Casual', card: 'Card', idle: 'Idle', racing: 'Racing', strategy: 'Strategy', shooter: 'Shooter', sports: 'Sports', word: 'Word', simulation: 'Simulation', action: 'Action', adventure: 'Adventure', all: 'All Games' };
  var CAT_RULES = [
    ['card', /\b(card|solitaire|poker|blackjack|mahjong|hanafuda|rummy|uno|klondike)\b/i],
    ['idle', /\b(idle|tycoon|clicker|incremental|bakery|bistro|farm|cafe|shop|restaurant|hospital|clinic|hotel|merger)\b/i],
    ['racing', /\b(racing|drift|racer|drive|car|speed|traffic|parking|motor|sprint|race)\b/i],
    ['strategy', /\b(strategy|tower|defense|td\b|kingdom|war|battle|siege|tactics|commander|empire|chess|go\b|ludo|garden vs zombies)\b/i],
    ['arcade', /\b(arcade|shooter|sniper|blast|breakout|pinball|jump|run|runner|dash|hop|flappy|snake|tetris|stack|bounce|slash|whack|bowling|billiards|pool|golf|soccer|basketball)\b/i],
    ['puzzle', /\b(puzzle|match|sort|link|pop|clear|jam|rescue|escape|fill|pour|tile|block|hex|ring|screw|pin\b|color|bubble|candy|fruit|merge|2048|sudoku|word|quiz|trivia|draw|dress|jigsaw|nonogram|logic)\b/i],
  ];
  var CAT_KEYS = ['puzzle', 'arcade', 'card', 'idle', 'racing', 'strategy'];
  function derivedCat(g) { var hay = (g.name + ' ' + (g.tags || []).join(' ') + ' ' + (g.desc || '')).toLowerCase(); for (var i = 0; i < CAT_RULES.length; i++) if (CAT_RULES[i][1].test(hay)) return CAT_RULES[i][0]; return 'casual'; }
  // Casual = everything not claimed by a specific category (poki's casual shelf is the broad bucket).
  // Casual overlaps puzzle: relaxing match/sort/pop/dress/cook/pet titles form the casual shelf (poki's casual is a mood, not a genre).
  var CASUAL_RE = /\b(match|sort|pop|bubble|candy|fruit|color|dress|cook|bakery|cafe|pet|cat\b|doge|merge|relax|zen|idle-click)\b/i;
  function isCasual(g) { return CASUAL_RE.test((g.name + ' ' + (g.tags || []).join(' ') + ' ' + (g.desc || '')).toLowerCase()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var list = GAMES.filter(function (g) { return CAT === 'casual' ? isCasual(g) : derivedCat(g) === CAT; });
  // Categories with fewer than 10 titles get padded with trending-ranked games (poki category pages mix popular titles in).
  var ranked = ((window.__gzT && window.__gzT.items) || []).map(function (i) { return i.slug; });
  if (list.length < 10) { var extra = ranked.filter(function (s) { return list.indexOf(bySlug[s]) < 0 && bySlug[s]; }).slice(0, 10 - list.length); list = list.concat(extra.map(function (s) { return bySlug[s]; })); }
  var bySlug = {}; GAMES.forEach(function (g) { bySlug[g.url.replace(/\//g, '')] = g; });
  var counts = {}; GAMES.forEach(function (g) { var c = derivedCat(g); counts[c] = (counts[c] || 0) + 1; if (isCasual(g)) counts.casual = (counts.casual || 0) + 1; });
  // ---- top bar (sticky, poki style: logo + title + search + sort) ----
  var nav = document.createElement('div'); nav.className = 'gz-pk-topnav';
  nav.innerHTML = '<a class="pk-logo" href="/">Game<span>Zipper</span></a><div class="pk-cat-title">' + (CAT_LABEL[CAT] || CAT) + ' Games</div><label class="pk-search"><span aria-hidden="true">🔍</span><input id="pk-search" type="search" placeholder="Search games" aria-label="Search games"></label><label class="pk-sort"><span>SORT</span><select id="pk-sort" aria-label="Sort games"><option value="recommended">Recommended</option><option value="popular">Popular</option><option value="new">New</option><option value="az">A-Z</option></select></label>';
  document.body.insertBefore(nav, document.body.firstChild);
  // ---- grid + chips ----
  var grid = document.createElement('div'); grid.className = 'gz-pk-catgrid'; grid.setAttribute('role', 'list');
  var chips = document.createElement('nav'); chips.className = 'gz-pk-cats gz-pk-cats-below'; chips.setAttribute('aria-label', 'Categories');
  var h = document.createElement('div'); h.className = 'gz-pk-cat-head'; h.innerHTML = '<h1>' + (CAT_LABEL[CAT] || CAT) + ' Games</h1><p>' + list.length + ' free games, play instantly in your browser.</p>';
  page.insertBefore(h, page.firstChild); page.insertBefore(grid, h.nextSibling); page.insertBefore(chips, grid.nextSibling);
  var CAT_PAGE = { puzzle: '/puzzle-games.html', arcade: '/arcade-games.html', casual: '/casual-games.html', card: '/card-games.html', idle: '/idle-games.html', all: '/sitemap-page.html' };
  chips.innerHTML = Object.keys(counts).filter(function (c) { return counts[c] >= 10; }).sort(function (a, b) { return counts[b] - counts[a]; }).map(function (c) { return '<a href="' + (CAT_PAGE[c] || ('/sitemap-page.html')) + '"' + (c === CAT ? ' aria-current="page" style="border-color:var(--pk-accent);color:var(--pk-accent)"' : '') + '>' + (CAT_LABEL[c] || c) + ' <small>' + counts[c] + '</small></a>'; }).join('');
  var sort = 'recommended';
  function render() {
    var items = list.slice(); var hot = {}, isNew = {}; if (window.__gzT) { (window.__gzT.hot || []).forEach(function (s) { hot[s] = 1; }); (window.__gzT.new || []).forEach(function (s) { isNew[s] = 1; }); }
    var rank = {}; if (window.__gzT) (window.__gzT.items || []).forEach(function (i, k) { rank[i.slug] = k; });
    var plays = {}; if (window.__gzT) (window.__gzT.items || []).forEach(function (i) { plays[i.slug] = i.plays_7d || 0; });
    if (sort === 'recommended') items.sort(function (a, b) { return (rank[a.url.replace(/\//g, '')] == null ? 1e9 : rank[a.url.replace(/\//g, '')]) - (rank[b.url.replace(/\//g, '')] == null ? 1e9 : rank[b.url.replace(/\//g, '')]); });
    else if (sort === 'popular') items.sort(function (a, b) { return (plays[b.url.replace(/\//g, '')] || 0) - (plays[a.url.replace(/\//g, '')] || 0); });
    else if (sort === 'new') items.sort(function (a, b) { return (isNew[b.url.replace(/\//g, '')] ? 1 : 0) - (isNew[a.url.replace(/\//g, '')] ? 1 : 0); });
    else items.sort(function (a, b) { return a.name.localeCompare(b.name); });
    grid.innerHTML = items.map(function (g, idx) { var s = g.url.replace(/\//g, ''); var badge = hot[s] ? '<span class="pk-badge hot">HOT</span>' : (isNew[s] ? '<span class="pk-badge new">NEW</span>' : ''); return '<a class="pk-card" role="listitem" href="' + g.url + '" title="' + esc(g.name) + ' — Click to play">' + badge + '<div class="pk-art"><span aria-hidden="true">' + (g.emoji || '🎮') + '</span><img ' + (idx < 8 ? '' : 'loading="lazy"') + ' decoding="async" src="/thumbs/' + s + '-sq.jpg" alt="" width="480" height="480" onerror="this.remove()"><div class="pk-play"><span>▶ PLAY</span></div></div><div class="pk-title">' + esc(g.name) + '</div></a>'; }).join('');
  }
  var baseList = list.slice();
  function padList() { list = baseList.slice(); var ranked = ((window.__gzT && window.__gzT.items) || []).map(function (i) { return i.slug; }); if (list.length < 10) { var extra = ranked.filter(function (s) { return !list.some(function (g) { return g.url.replace(/\//g, '') === s; }) && bySlug[s]; }).slice(0, 10 - list.length); list = list.concat(extra.map(function (s) { return bySlug[s]; })); } }
  fetch('/js/trending.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (T) { window.__gzT = T; padList(); render(); }).catch(function () { render(); });
  document.getElementById('pk-sort').addEventListener('change', function (e) { sort = e.target.value; render(); });
  var q = document.getElementById('pk-search'); if (q) q.addEventListener('keydown', function (e) { if (e.key === 'Enter') location.href = '/?q=' + encodeURIComponent(q.value.trim()) + '#games'; });
})();
