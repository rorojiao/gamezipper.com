/* gz-layout.js — Poki-aligned homepage layer (layout goal 2026-12-02). Vanilla JS, no framework.
   Reads js/trending.json (score order) + window.VISIBLE (games-data.js). Injects:
   - sticky top nav (logo / search / category links) at body start
   - Hero collage (Top7 from trending → 1 big + 6 small; padded to 13 with next Top games)
   - "Trending" shelf (Top20), per-category shelves (>= 10 cards each), "New" shelf (isNew)
   Badges: Hot = trending.hot, New = trending.new. All cards link to real game URLs (HTTP 200 via existing site). */
(function () {
  var HOME = document.getElementById('gz-pk-home');
  if (!HOME || typeof GAMES === 'undefined') return;
  // 2026-12-17: 60 template clones are status:'hidden' (noindexed, kept reachable) — exclude from every home shelf.
  // VISIBLE is a const from games-data.js: never reassign/redeclare it; use VISIBLE instead.
  var VISIBLE = GAMES.filter(function (g) { return g.status !== 'hidden'; });
  var CAT_LABEL = { puzzle: '🧩 Puzzle', arcade: '🕹️ Arcade', casual: '🎲 Casual', card: '🃏 Card', idle: '⏰ Idle', racing: '🏁 Racing', strategy: '♟️ Strategy', shooter: '🎯 Shooter', sports: '⚽ Sports', word: '🔤 Word', simulation: '🏙️ Simulation', action: '⚡ Action', adventure: '🗺️ Adventure' };
  var CAT_PAGE = { puzzle: '/puzzle-games.html', arcade: '/arcade-games.html', casual: '/casual-games.html', card: '/card-games.html', idle: '/idle-games.html' };
  var ROW_STRIPE = ['rgba(255,79,109,.10)', 'rgba(78,205,196,.10)', 'rgba(255,176,32,.10)', 'rgba(167,139,250,.10)', 'rgba(74,222,128,.10)', 'rgba(56,189,248,.10)'];
  var bySlug = {};
  VISIBLE.forEach(function (g) { bySlug[g.url.replace(/\//g, '')] = g; });
  // Derived category from name/tags/desc (catalog cat is uniformly "puzzle" after the reskin import).
  var CAT_RULES = [
    ['card', /\b(card|solitaire|poker|blackjack|mahjong|hanafuda|rummy|uno|klondike)\b/i],
    ['idle', /\b(idle|tycoon|clicker|incremental|bakery|bistro|farm|cafe|shop|restaurant|hospital|clinic|hotel|merger)\b/i],
    ['racing', /\b(racing|drift|racer|drive|car|speed|traffic|parking|motor|sprint|race)\b/i],
    ['strategy', /\b(strategy|tower|defense|td\b|kingdom|war|battle|siege|tactics|commander|empire|chess|go\b|ludo|garden vs zombies)\b/i],
    ['arcade', /\b(arcade|shooter|sniper|blast|breakout|pinball|jump|run|runner|dash|hop|flappy|snake|tetris|stack|bounce|slash|whack|bowling|billiards|pool|golf|soccer|basketball)\b/i],
    ['puzzle', /\b(puzzle|match|sort|link|pop|clear|jam|rescue|escape|fill|pour|tile|block|hex|ring|screw|pin\b|color|bubble|candy|fruit|merge|2048|sudoku|word|quiz|trivia|draw|dress|jigsaw|nonogram|logic)\b/i],
  ];
  var CAT_KEYS = ['puzzle', 'arcade', 'card', 'idle', 'racing', 'strategy'];
  function derivedCat(g) {
    var hay = (g.name + ' ' + (g.tags || []).join(' ') + ' ' + (g.desc || '')).toLowerCase();
    for (var i = 0; i < CAT_RULES.length; i++) { var r = CAT_RULES[i]; if (r[1].test(hay)) return r[0]; }
    return 'casual';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function card(slug, opts) {
    var g = bySlug[slug]; if (!g) return '';
    opts = opts || {};
    var badge = opts.hot ? '<span class="pk-badge hot">HOT</span>' : (opts.isNew ? '<span class="pk-badge new">NEW</span>' : '');
    // 1:1 square thumb. <img loading=lazy> (background-image cannot lazy-load): hero = eager/high priority, first 10 in a shelf = eager, rest lazy.
    var thumb = '/thumbs/' + slug + (opts.big ? '-sq800.jpg' : '-sq.jpg');
    var eager = !!opts.big; var imgIdx = opts.imgIndex == null ? 99 : opts.imgIndex;
    var imgAttrs = eager ? 'fetchpriority="high"' : (imgIdx < 10 ? '' : 'loading="lazy"');
    return '<a class="pk-card" href="' + g.url + '" title="' + esc(g.name) + ' — Click to play" aria-label="' + esc(g.name) + '">' + badge +
      '<div class="pk-art"><span aria-hidden="true">' + (g.emoji || '🎮') + '</span><img ' + imgAttrs + ' decoding="async" src="' + thumb + '" alt="" width="480" height="480" onerror="this.remove()"><div class="pk-play"><span>▶ PLAY</span></div></div>' +
      '<div class="pk-title">' + esc(g.name) + '</div></a>';
  }
  function uniq(list) { var seen = {}; return list.filter(function (s) { if (seen[s] || !bySlug[s]) return false; seen[s] = 1; return true; }); }
  function shelf(id, title, sub, slugs, opts) {
    opts = opts || {};
    var items = uniq(slugs).slice(0, opts.limit || 30).map(function (s, i) { return card(s, { hot: opts.hotSet && opts.hotSet[s], isNew: opts.newSet && opts.newSet[s], imgIndex: i }); }).join('');
    if (!items) return '';
    var more = opts.more ? '<a class="pk-more" href="' + opts.more + '">See all →</a>' : '';
    return '<section class="gz-pk-row" id="' + id + '"' + (opts.stripe ? ' data-accent style="--pk-stripe:' + opts.stripe + '"' : '') + '><div class="gz-pk-row-head"><h2>' + title + (sub ? ' <em>' + sub + '</em>' : '') + '</h2>' + more + '</div><div class="gz-pk-shelf"><div class="pk-track">' + items + '</div></div></section>';
  }
  fetch('/js/trending.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (T) {
    var hot = {}; (T.hot || []).forEach(function (s) { hot[s] = 1; });
    var isNew = {}; (T.new || []).forEach(function (s) { isNew[s] = 1; });
    // Hero: top7 → first is big, rest small; pad to 13 with next ranked games
    var hero = uniq(T.hero || []);
    var rest = uniq((T.top || []).concat((T.items || []).map(function (i) { return i.slug; }))).filter(function (s) { return hero.indexOf(s) < 0; });
    var heroList = hero.concat(rest).slice(0, 15);
    // 2026-12-20 funnel: 56% of home visitors never click anything and leave in ~16s (choice overload
    // across 142 cards). Make the hero big card a GAME YOU CAN PLAY RIGHT THERE — 2048 Nebula in an
    // iframe, sized to the 2x2 hero cell; the card title bar links to the full page for full screen.
    var HERO_PLAY = '/2048/';
    var heroPlay = bySlug[HERO_PLAY.replace(/\//g, '')] ? card(HERO_PLAY.replace(/\//g, ''), { big: true, hot: true }) : '';
    if (heroPlay) {
      heroPlay = heroPlay.replace('<div class="pk-art">', '<div class="pk-art pk-art-play"><iframe data-gz-hero-play src="' + HERO_PLAY + '?utm_source=home-hero&utm_medium=embed" loading="lazy" allow="autoplay; fullscreen" title="2048 Nebula — playable on the home page" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b0d1c"></iframe><div class="pk-play" style="pointer-events:none"><span>▶ PLAY NOW</span></div>', 1)
        .replace('<img loading="lazy"', '<img loading="lazy" style="display:none"');
      heroList = heroList.filter(function (s) { return s !== HERO_PLAY.replace(/\//g, ''); });
    }
    var heroHtml = heroPlay + heroList.map(function (s, i) { return card(s, { hot: hot[s], isNew: !hot[s] && isNew[s] }); }).join('');
    // Categories present in catalog
    var cats = {}; VISIBLE.forEach(function (g) { var c = (g.cat !== 'puzzle' && g.cat) ? g.cat : derivedCat(g); (cats[c] = cats[c] || []).push(g.url.replace(/\//g, '')); });
    var rank = {}; (T.items || []).forEach(function (i, k) { rank[i.slug] = k; });
    var byRank = function (a, b) { return (rank[a] == null ? 1e9 : rank[a]) - (rank[b] == null ? 1e9 : rank[b]); };
    var trending = uniq(T.top || []).slice(0, 20);
    var newGames = VISIBLE.filter(function (g) { return isNew[g.url.replace(/\//g, '')]; }).sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0); }).map(function (g) { return g.url.replace(/\//g, ''); }).slice(0, 20);
    var catOrder = ['puzzle', 'arcade', 'casual', 'card', 'idle', 'racing', 'strategy'];
    var catShelves = catOrder.filter(function (c) { return cats[c] && cats[c].length >= 10; }).map(function (c, i) {
      return shelf('pk-cat-' + c, CAT_LABEL[c] || c, cats[c].length + ' games', cats[c].slice().sort(byRank), { stripe: ROW_STRIPE[i % ROW_STRIPE.length], limit: 24, hotSet: hot, newSet: isNew, more: CAT_PAGE[c] });
    }).join('');
    var catChips = catOrder.filter(function (c) { return cats[c] && cats[c].length >= 10; }).map(function (c) { return '<a href="#pk-cat-' + c + '">' + (CAT_LABEL[c] || c) + '</a>'; }).join('');
    // Continue playing: last 6 games this browser opened (written by gz-game-layout.js). Hidden when empty — no dead shelf.
    var recent = []; try { recent = (JSON.parse(localStorage.getItem('gz_recent_games') || '[]') || []).map(function (r) { return typeof r === 'string' ? r : (r && (r.slug || (r.url || '').replace(/\//g, ''))); }).filter(function (s) { return bySlug[s]; }).slice(0, 6); } catch (e) {}
    var recentHtml = recent.length ? shelf('pk-recent', '▶ Continue playing', 'pick up where you left off', recent, { stripe: 'linear-gradient(90deg,#1b2540,#121a2c)', limit: 6 }) : '';
    HOME.innerHTML =
      '<h1 class="gz-pk-h1" role="link" tabindex="0" title="Browse the games" style="cursor:pointer" onclick="var t=document.getElementById(\'pk-trending\')||document.getElementById(\'games\');if(t)t.scrollIntoView({behavior:\'smooth\'})" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click()}">' + VISIBLE.length + ' free online games — play instantly, no download</h1>' +
      recentHtml +
      '<div class="gz-pk-hero" aria-label="Featured games">' + heroHtml + '</div>' +
      shelf('pk-trending', '🔥 Trending', 'most played this week', trending, { stripe: ROW_STRIPE[0], limit: 20, hotSet: hot, newSet: isNew }) +
      '<div class="gz-pk-cats" aria-label="Categories">' + catChips + '</div>' +
      catShelves +
      shelf('pk-new', '✨ New', 'freshly added', newGames, { stripe: ROW_STRIPE[1], limit: 20, newSet: isNew }) +
      '<div class="gz-pk-all"><a class="pk-more" href="/sitemap-page.html" style="display:inline-block;margin:18px 0 6px;font-weight:700">Browse all ' + VISIBLE.length + ' games →</a></div>';
    HOME.hidden = false;
  }).catch(function () { /* trending unavailable: home falls back to the existing grid */ });
  // Sticky nav: injected at body start; search wires to the existing search input if present
  var nav = document.createElement('div'); nav.className = 'gz-pk-topnav';
  nav.innerHTML = '<a class="pk-logo" href="/">Game<span>Zipper</span></a><label class="pk-search"><span aria-hidden="true">🔍</span><input id="pk-search" type="search" placeholder="Search games" aria-label="Search games"></label><nav class="pk-links"><a href="/puzzle-games.html">Puzzle</a><a href="/arcade-games.html">Arcade</a><a href="/casual-games.html">Casual</a><a href="/card-games.html">Card</a><a class="pk-more" href="/sitemap-page.html">All games</a></nav>';
  document.body.insertBefore(nav, document.body.firstChild);
  var pkSearch = document.getElementById('pk-search');
  var hint = document.createElement('div'); hint.className = 'pk-filter-hint'; hint.hidden = true; nav.appendChild(hint);
  function applyFilter(q) {
    q = (q || '').trim().toLowerCase(); var shown = 0;
    document.querySelectorAll('#gz-pk-home .pk-card').forEach(function (a) { var name = (a.getAttribute('title') || '').toLowerCase(); var hit = !q || name.indexOf(q) >= 0; a.style.display = hit ? '' : 'none'; if (hit && q) shown++; });
    document.querySelectorAll('#gz-pk-home .gz-pk-row, #gz-pk-home .gz-pk-hero').forEach(function (sec) { var any = !!sec.querySelector('.pk-card:not([style*="display: none"])'); sec.hidden = !!q && !any; });
    if (q) { hint.hidden = false; hint.textContent = '🔍 ' + shown + ' games match “' + q + '” — press Esc to clear'; } else { hint.hidden = true; }
  }
  if (pkSearch) {
    var q0 = new URLSearchParams(location.search).get('q'); if (q0) { pkSearch.value = q0; }
    pkSearch.addEventListener('input', function () { applyFilter(pkSearch.value); });
    pkSearch.addEventListener('keydown', function (e) { if (e.key === 'Escape') { pkSearch.value = ''; applyFilter(''); } if (e.key === 'Enter') { e.preventDefault(); } });
    setTimeout(function () { if (pkSearch.value) applyFilter(pkSearch.value); }, 1500);
  }
})();
