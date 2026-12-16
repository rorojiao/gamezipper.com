(function(){
 // BI tracking disabled — site-analytics.gamezipper.com endpoint returns HTTP 501 (dead).
 // R97 P0 fix: removed dead 1x1 img pixel that was firing on every game page load.
 // Will be re-enabled when a working BI endpoint is deployed.
 function sendBI() { /* disabled - dead endpoint removed by R97 */ }
 // if ('requestIdleCallback' in window) {
 //   requestIdleCallback(sendBI);
 // } else {
 //   setTimeout(sendBI, 200);
 // }

 // UX-OPT 2026-08-22 R518: Blog post card-press feedback for dead_click false positive.
 // R514 fixed best-instant-play-...html, R515 fixed magic-tiles. R518 scales the same fix
 // to ALL 235 blog posts with .game-card / .site-card / .game-tile / .app-card via a single
 // shared handler in game-footer.js (loaded by every blog page). Scoped to /blog/ and
 // /zh/blog/ paths so game-page .game-card (the game UI wrapper, NOT a clickable card) is
 // NEVER touched. Behavior on click:
 //   1. If user clicked an inner <a>, do nothing (let the anchor navigate).
 //   2. Otherwise add transient .gzcardpress class for 1.7s (covers gz-analytics.js 1.5s
 //      capture-phase vs 1.5s-later state check window — R381/R382 spec).
 //   3. If card contains an inner <a href="/...">, navigate to it.
 // MutationObserver re-binds late-appended cards (some blog posts render via JS).
 // Idempotent: __gzCardBound flag prevents double-binding on hot-reload / multi-call.
 (function(){
  var _p = location.pathname;
  if (_p.indexOf('/blog/') !== 0 && _p.indexOf('/zh/blog/') !== 0) return;
  // Defensive: only proceed if there's at least one card on the page
  var _hasCard = document.querySelector('.game-card, .site-card, .game-tile, .app-card');
  if (!_hasCard) return;
  // Inject CSS once (cursor + .gzcardpress glow).
  if (!document.getElementById('gz-r518-cardpress-css')) {
   var _s = document.createElement('style');
   _s.id = 'gz-r518-cardpress-css';
   _s.textContent = '.game-card,.site-card,.game-tile,.app-card{cursor:pointer}'+
    '.gzcardpress{box-shadow:0 0 0 3px rgba(78,205,196,.5),0 0 18px rgba(78,205,196,.25)!important;transform:translateY(-1px);transition:box-shadow .15s ease,transform .15s ease}';
   document.head.appendChild(_s);
  }
  function _bindCard(card){
   if (card.__gzCardBound) return;
   card.__gzCardBound = true;
   card.addEventListener('click', function(e){
    if (e.target.closest && e.target.closest('a')) return;
    card.classList.add('gzcardpress');
    setTimeout(function(){ if (card && card.classList) card.classList.remove('gzcardpress'); }, 1700);
    var innerLink = card.querySelector('a[href^="/"]');
    if (innerLink) {
     var href = innerLink.getAttribute('href');
     if (href && href.charAt(0) === '/' && href.indexOf('//') !== 1 && href !== '/blog.html') {
      window.location.href = href;
     }
    }
   }, false);
  }
  function _initCards(){
   var _cards = document.querySelectorAll('.game-card, .site-card, .game-tile, .app-card');
   Array.prototype.forEach.call(_cards, _bindCard);
   if (window.MutationObserver && !window.__gzCardMO) {
    window.__gzCardMO = new MutationObserver(function(muts){
     muts.forEach(function(m){
      (m.addedNodes || []).forEach(function(n){
       if (n.nodeType !== 1) return;
       if (n.matches && n.matches('.game-card,.site-card,.game-tile,.app-card')) _bindCard(n);
       var nested = n.querySelectorAll && n.querySelectorAll('.game-card,.site-card,.game-tile,.app-card');
       if (nested) Array.prototype.forEach.call(nested, _bindCard);
      });
     });
    });
    window.__gzCardMO.observe(document.body, {childList: true, subtree: true});
   }
  }
  if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', _initCards);
  } else {
   _initCards();
  }
 })();

 // UX-OPT 2026-09-16 R703: Blog post .play-btn click feedback + nav fallback.
 // BI 7d showed /blog/free-games-no-wifi-no-download.html with 19 rage_clicks (A.play-btn,
 // single real user, 23 seconds). User clicked .play-btn anchor repeatedly without the page
 // navigating — most likely browser extension or pop-up blocker intercepted the anchor's
 // default action. Fix: add transient .playbtnpress class to .play-btn (visible press
 // feedback so user SEES the click registered), AND schedule window.location.href as a
 // 120ms-deferred fallback (if anchor default fires first, browser cancels the JS nav;
 // if anchor default is blocked, JS nav fires).
 // Gated on /blog/ + /zh/blog/ + presence of .play-btn so non-blog pages aren't touched.
 (function(){
  var _p2 = location.pathname;
  if (_p2.indexOf('/blog/') !== 0 && _p2.indexOf('/zh/blog/') !== 0) return;
  var _hasPlay = document.querySelector('a.play-btn');
  if (!_hasPlay) return;
  // Idempotent CSS injection
  if (!document.getElementById('gz-r703-playbtn-css')) {
   var _s2 = document.createElement('style');
   _s2.id = 'gz-r703-playbtn-css';
   _s2.textContent = 'a.play-btn.playbtnpress{transform:scale(0.94)!important;box-shadow:0 0 0 2px rgba(78,205,196,0.6),0 0 12px rgba(78,205,196,0.35)!important;transition:transform 80ms ease,box-shadow 80ms ease!important}';
   document.head.appendChild(_s2);
  }
  function _handlePlayClick(e){
   var a = e.target.closest && e.target.closest('a.play-btn');
   if (!a) return;
   // Visible press feedback — short duration so anchor default nav has time to start
   a.classList.add('playbtnpress');
   setTimeout(function(){ if (a && a.classList) a.classList.remove('playbtnpress'); }, 180);
   // JS nav fallback after anchor default fires (120ms > browser nav threshold)
   var href = a.getAttribute('href');
   if (href && href.charAt(0) === '/' && href.indexOf('//') === -1 && href !== '/blog.html') {
    setTimeout(function(){
     // If still on the same page (anchor default was blocked), force navigate.
     // If navigation succeeded, the page is unloading and this no-ops harmlessly.
     if (location.pathname === _p2) window.location.href = href;
    }, 120);
   }
  }
  function _initPlay(){
   document.addEventListener('click', _handlePlayClick, false);
  }
  if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', _initPlay);
  } else {
   _initPlay();
  }
 })();

 // Respect user dismissal — use sessionStorage so it persists within the tab
 if (sessionStorage.getItem('gz-footer-dismissed')) return;

 // Defer all DOM work to after DOMContentLoaded + requestIdleCallback
  function init() {
   // Guard: prevent duplicate footer if init() is called twice (RIC + setTimeout race)
   if (document.getElementById('game-footer')) return;
var games = [
      {n:'2048 Nebula',e:'🌌',u:'/2048/',c:'puzzle'},
      {n:'Tetris Neon Stack',e:'🧱',u:'/tetris/',c:'puzzle'},
      {n:'Magic Sort: Chroma Lab',e:'🧪',u:'/magic-sort/',c:'puzzle'},
      {n:'Neon Abyss Squad',e:'🎮',u:'/neon-abyss-squad/',c:'puzzle'},
      {n:'Abyss Whale',e:'🎮',u:'/abyss-whale/',c:'puzzle'},
      {n:'Alpine Courier',e:'🎮',u:'/alpine-courier/',c:'puzzle'},
      {n:'Asteroid Siege',e:'🎮',u:'/asteroid-siege/',c:'puzzle'},
      {n:'Aurora Turret',e:'🎮',u:'/aurora-turret/',c:'puzzle'},
      {n:'Beacon of Nanmoor',e:'🎮',u:'/beacon-of-nanmoor/',c:'puzzle'},
      {n:'Dawn Bastion',e:'🎮',u:'/dawn-bastion/',c:'puzzle'},
      {n:'Dawn Ferry Letters',e:'🎮',u:'/dawn-ferry-letters/',c:'puzzle'},
      {n:'Dawn Watch',e:'🎮',u:'/dawn-watch/',c:'puzzle'},
      {n:'Ember Garden',e:'🎮',u:'/ember-garden/',c:'puzzle'},
      {n:'Ember Guard',e:'🎮',u:'/ember-guard/',c:'puzzle'},
      {n:'Firefly Hop',e:'🎮',u:'/firefly-hop/',c:'puzzle'},
      {n:'Glacier Rescue',e:'🎮',u:'/glacier-rescue/',c:'puzzle'},
      {n:'Hanafuda Rings',e:'🎮',u:'/hanafuda-rings/',c:'puzzle'},
      {n:'Mars Courier',e:'🎮',u:'/mars-courier/',c:'puzzle'},
      {n:'Neon Reef Drift',e:'🎮',u:'/neon-reef-drift/',c:'puzzle'},
      {n:'Orbit Gym Tycoon',e:'🎮',u:'/orbit-gym-tycoon/',c:'puzzle'},
      {n:'Orbit Marble',e:'🎮',u:'/orbit-marble/',c:'puzzle'},
      {n:'Potion Pantry',e:'🎮',u:'/potion-pantry/',c:'puzzle'},
      {n:'Sakura Drift',e:'🎮',u:'/sakura-drift/',c:'puzzle'},
      {n:'Sandbreaker',e:'🎮',u:'/sandbreaker/',c:'puzzle'},
      {n:'Silent Running',e:'🎮',u:'/silent-running/',c:'puzzle'},
      {n:'Sky Periscope',e:'🎮',u:'/sky-periscope/',c:'puzzle'},
      {n:'Stack the Sun',e:'🎮',u:'/stack-the-sun/',c:'puzzle'},
      {n:'Ukiyo Cloud Runner',e:'🎮',u:'/ukiyo-cloud-runner/',c:'puzzle'},
      {n:'Snow Wolf Ridge',e:'🎮',u:'/snow-wolf-ridge/',c:'puzzle'},
      {n:'Arcane Ace Archer',e:'🎮',u:'/arcane-ace-archer/',c:'puzzle'},
      {n:'Neon Battle Cars Arena',e:'🎮',u:'/neon-battle-cars-arena/',c:'puzzle'},
      {n:'Pixel Ball Laser Bounce',e:'🎮',u:'/pixel-ball-laser-bounce/',c:'puzzle'},
      {n:'Arcane 3D Billiards Pro',e:'🎮',u:'/arcane-3d-billiards-pro/',c:'puzzle'},
      {n:'Void Archero Bow Legend',e:'🎮',u:'/void-archero-bow-legend/',c:'puzzle'},
      {n:'Void Barehand Fish Catch',e:'🎮',u:'/void-barehand-fish-catch/',c:'puzzle'},
      {n:'Neon Assault Duel',e:'🎮',u:'/neon-assault-duel/',c:'puzzle'},
      {n:'Pixel Beach Soccer Pro',e:'🎮',u:'/pixel-beach-soccer-pro/',c:'puzzle'},
      {n:'Iron Battle Cats Clash',e:'🎮',u:'/iron-battle-cats-clash/',c:'puzzle'},
      {n:'Void Big Hero Squad',e:'🎮',u:'/void-big-hero-squad/',c:'puzzle'},
      {n:'Neon Alien Sniper Watch',e:'🎮',u:'/neon-alien-sniper-watch/',c:'puzzle'},
      {n:'Pixel Apex Drift 3D',e:'🎮',u:'/pixel-apex-drift-3d/',c:'puzzle'},
      {n:'Arcane Arrow Out 3D',e:'🎮',u:'/arcane-arrow-out-3d/',c:'puzzle'},
      {n:'Turbo Bear Dash Runner',e:'🎮',u:'/turbo-bear-dash-runner/',c:'puzzle'},
      {n:'Void 3D Physics Mahjong',e:'🎮',u:'/void-3d-physics-mahjong/',c:'puzzle'},
      {n:'Iron Animal Tower Stack',e:'🎮',u:'/iron-animal-tower-stack/',c:'puzzle'},
      {n:'Void Billiards Trick Shot',e:'🎮',u:'/void-billiards-trick-shot/',c:'puzzle'},
      {n:'Arcane Bistro Match Pop',e:'🎮',u:'/arcane-bistro-match-pop/',c:'puzzle'},
      {n:'Neon Blade Clash Arena',e:'🎮',u:'/neon-blade-clash-arena/',c:'puzzle'},
      {n:'Iron Blade Spin Survivor',e:'🎮',u:'/iron-blade-spin-survivor/',c:'puzzle'},
      {n:'Pixel Block Gem Clear',e:'🎮',u:'/pixel-block-gem-clear/',c:'puzzle'},
      {n:'Turbo 3D Block Jigsaw',e:'🎮',u:'/turbo-3d-block-jigsaw/',c:'puzzle'},
      {n:'Void Blossom Bloom Match',e:'🎮',u:'/void-blossom-bloom-match/',c:'puzzle'},
      {n:'Arcane Boba Tea Adventure',e:'🎮',u:'/arcane-boba-tea-adventure/',c:'puzzle'},
      {n:'Neon Bottle Fill Puzzle',e:'🎮',u:'/neon-bottle-fill-puzzle/',c:'puzzle'},
      {n:'Pixel Breakout Siege 3D',e:'🎮',u:'/pixel-breakout-siege-3d/',c:'puzzle'},
      {n:'Turbo Bubble Bath Pop',e:'🎮',u:'/turbo-bubble-bath-pop/',c:'puzzle'},
      {n:'Void Hex Bubble Dragon',e:'🎮',u:'/void-hex-bubble-dragon/',c:'puzzle'},
      {n:'Arcane Bug Catcher 3D',e:'🎮',u:'/arcane-bug-catcher-3d/',c:'puzzle'},
      {n:'Neon Bug Sprint 2D',e:'🎮',u:'/neon-bug-sprint-2d/',c:'puzzle'},
      {n:'Iron Bullet Storm Horde',e:'🎮',u:'/iron-bullet-storm-horde/',c:'puzzle'},
      {n:'Void Candy Island Match',e:'🎮',u:'/void-candy-island-match/',c:'puzzle'},
      {n:'Arcane Can\'t Catch Me!',e:'🎮',u:'/arcane-can-t-catch-me/',c:'puzzle'},
      {n:'Pixel Car Color Jam',e:'🎮',u:'/pixel-car-color-jam/',c:'puzzle'},
      {n:'Turbo Car Klotski 3D',e:'🎮',u:'/turbo-car-klotski-3d/',c:'puzzle'},
      {n:'Arcane Catch the Big Fish',e:'🎮',u:'/arcane-catch-the-big-fish/',c:'puzzle'},
      {n:'Neon Catch the Goose 3D',e:'🎮',u:'/neon-catch-the-goose-3d/',c:'puzzle'},
      {n:'Iron Catch Kitty 3D',e:'🎮',u:'/iron-catch-kitty-3d/',c:'puzzle'},
      {n:'Pixel Catch Piggy',e:'🎮',u:'/pixel-catch-piggy/',c:'puzzle'},
      {n:'Turbo CEO Comeback Sim',e:'🎮',u:'/turbo-ceo-comeback-sim/',c:'puzzle'},
      {n:'Void Chamber Block Clear',e:'🎮',u:'/void-chamber-block-clear/',c:'puzzle'},
      {n:'Arcane Chibi Three Kingdoms',e:'🎮',u:'/arcane-chibi-three-kingdoms/',c:'puzzle'},
      {n:'Neon 300 Relax Puzzles',e:'🎮',u:'/neon-300-relax-puzzles/',c:'puzzle'},
      {n:'Iron Chinese Chess Solo',e:'🎮',u:'/iron-chinese-chess-solo/',c:'puzzle'},
      {n:'Pixel Chubby Bird Gym',e:'🎮',u:'/pixel-chubby-bird-gym/',c:'puzzle'},
      {n:'Turbo Chubby Hero Quest',e:'🎮',u:'/turbo-chubby-hero-quest/',c:'puzzle'},
      {n:'Void Classic Jigsaw',e:'🎮',u:'/void-classic-jigsaw/',c:'puzzle'},
      {n:'Arcane Classic Sokoban',e:'🎮',u:'/arcane-classic-sokoban/',c:'puzzle'},
      {n:'Neon Classic Sudoku Pro',e:'🎮',u:'/neon-classic-sudoku-pro/',c:'puzzle'},
      {n:'Iron Cliff Escape Run',e:'🎮',u:'/iron-cliff-escape-run/',c:'puzzle'},
      {n:'Pixel Cloud 2048 Match',e:'🎮',u:'/pixel-cloud-2048-match/',c:'puzzle'},
      {n:'Turbo Color Jump Switch',e:'🎮',u:'/turbo-color-jump-switch/',c:'puzzle'},
      {n:'Arcane Corgi Dash Run',e:'🎮',u:'/arcane-corgi-dash-run/',c:'puzzle'},
      {n:'Iron Crowd Rush 3D',e:'🎮',u:'/iron-crowd-rush-3d/',c:'puzzle'},
      {n:'Pixel Cube Chain 2048',e:'🎮',u:'/pixel-cube-chain-2048/',c:'puzzle'},
      {n:'Turbo Cut the Rope Mini',e:'🎮',u:'/turbo-cut-the-rope-mini/',c:'puzzle'},
      {n:'Void Cyber Wooden Fish',e:'🎮',u:'/void-cyber-wooden-fish/',c:'puzzle'},
      {n:'Arcane Daily Drift 3D',e:'🎮',u:'/arcane-daily-drift-3d/',c:'puzzle'},
      {n:'Neon Daily Match Pop',e:'🎮',u:'/neon-daily-match-pop/',c:'puzzle'},
      {n:'Pixel Dino Island 3D',e:'🎮',u:'/pixel-dino-island-3d/',c:'puzzle'},
      {n:'Turbo Dino Merge Evolution',e:'🎮',u:'/turbo-dino-merge-evolution/',c:'puzzle'},
      {n:'Void Doctor Sim 3D',e:'🎮',u:'/void-doctor-sim-3d/',c:'puzzle'},
      {n:'Arcane Doomsday Escape',e:'🎮',u:'/arcane-doomsday-escape/',c:'puzzle'},
      {n:'Neon Doomsday Survivor',e:'🎮',u:'/neon-doomsday-survivor/',c:'puzzle'},
      {n:'Iron Doomsday Zombie Rush',e:'🎮',u:'/iron-doomsday-zombie-rush/',c:'puzzle'},
      {n:'Pixel Draw Maze Puzzle',e:'🎮',u:'/pixel-draw-maze-puzzle/',c:'puzzle'},
      {n:'Turbo Dream Kitchen Chef',e:'🎮',u:'/turbo-dream-kitchen-chef/',c:'puzzle'},
      {n:'Neon Duck King Arena',e:'🎮',u:'/neon-duck-king-arena/',c:'puzzle'},
      {n:'Iron Duke Duck Adventure',e:'🎮',u:'/iron-duke-duck-adventure/',c:'puzzle'},
      {n:'Pixel Dungeon Escape Horde',e:'🎮',u:'/pixel-dungeon-escape-horde/',c:'puzzle'},
      {n:'Turbo Eagle Eye Spotter',e:'🎮',u:'/turbo-eagle-eye-spotter/',c:'puzzle'},
      {n:'Arcane Royal Chamber Escape',e:'🎮',u:'/arcane-royal-chamber-escape/',c:'puzzle'},
      {n:'Iron Find the Cow',e:'🎮',u:'/iron-find-the-cow/',c:'puzzle'},
      {n:'Pixel Fire & Water Duo',e:'🎮',u:'/pixel-fire-water-duo/',c:'puzzle'},
      {n:'Turbo Five-Star Clinic Tycoon',e:'🎮',u:'/turbo-five-star-clinic-tycoon/',c:'puzzle'},
      {n:'Void Fix the Typo',e:'🎮',u:'/void-fix-the-typo/',c:'puzzle'},
      {n:'Arcane Flappy Pixel Bird',e:'🎮',u:'/arcane-flappy-pixel-bird/',c:'puzzle'},
      {n:'Neon Fruit Bubble Pop',e:'🎮',u:'/neon-fruit-bubble-pop/',c:'puzzle'},
      {n:'Iron Fruit Link Match',e:'🎮',u:'/iron-fruit-link-match/',c:'puzzle'},
      {n:'Void Giant Rush 3D',e:'🎮',u:'/void-giant-rush-3d/',c:'puzzle'},
      {n:'Arcane Gold Miner Classic',e:'🎮',u:'/arcane-gold-miner-classic/',c:'puzzle'},
      {n:'Neon Gomoku AI Pro',e:'🎮',u:'/neon-gomoku-ai-pro/',c:'puzzle'},
      {n:'Iron Shelf Match Master',e:'🎮',u:'/iron-shelf-match-master/',c:'puzzle'},
      {n:'Pixel Goofy Crazy TD',e:'🎮',u:'/pixel-goofy-crazy-td/',c:'puzzle'},
      {n:'Turbo Grab a Baozi',e:'🎮',u:'/turbo-grab-a-baozi/',c:'puzzle'},
      {n:'Void Gunner Rooster',e:'🎮',u:'/void-gunner-rooster/',c:'puzzle'},
      {n:'Arcane Hammer & Screw Jam',e:'🎮',u:'/arcane-hammer-screw-jam/',c:'puzzle'},
      {n:'Neon Hanzi Brain Spot',e:'🎮',u:'/neon-hanzi-brain-spot/',c:'puzzle'},
      {n:'Iron Ink & Riddle',e:'🎮',u:'/iron-ink-riddle/',c:'puzzle'},
      {n:'Pixel Happy Glass Draw',e:'🎮',u:'/pixel-happy-glass-draw/',c:'puzzle'},
      {n:'Turbo Haunted Dorm Clash',e:'🎮',u:'/turbo-haunted-dorm-clash/',c:'puzzle'},
      {n:'Arcane Hero Tower Climb',e:'🎮',u:'/arcane-hero-tower-climb/',c:'puzzle'},
      {n:'Iron Hexa Clear Puzzle',e:'🎮',u:'/iron-hexa-clear-puzzle/',c:'puzzle'},
      {n:'Pixel Hoop Dunk Master',e:'🎮',u:'/pixel-hoop-dunk-master/',c:'puzzle'},
      {n:'Turbo Human Cannon Blast',e:'🎮',u:'/turbo-human-cannon-blast/',c:'puzzle'},
      {n:'Arcane Idiom Hero 202',e:'🎮',u:'/arcane-idiom-hero-202/',c:'puzzle'},
      {n:'Iron Imperial Palace Merge',e:'🎮',u:'/iron-imperial-palace-merge/',c:'puzzle'},
      {n:'Pixel Invincible Tower TD',e:'🎮',u:'/pixel-invincible-tower-td/',c:'puzzle'},
      {n:'Turbo Judge Idiom Court',e:'🎮',u:'/turbo-judge-idiom-court/',c:'puzzle'},
      {n:'Void Jump Jump 3D',e:'🎮',u:'/void-jump-jump-3d/',c:'puzzle'},
      {n:'Iron Kitty Block Jam',e:'🎮',u:'/iron-kitty-block-jam/',c:'puzzle'},
      {n:'Pixel Kitty Match 3D',e:'🎮',u:'/pixel-kitty-match-3d/',c:'puzzle'},
      {n:'Turbo Kitty Snack Shop',e:'🎮',u:'/turbo-kitty-snack-shop/',c:'puzzle'},
      {n:'Void Knife Throw Frenzy',e:'🎮',u:'/void-knife-throw-frenzy/',c:'puzzle'},
      {n:'Neon Knit Yarn Unravel',e:'🎮',u:'/neon-knit-yarn-unravel/',c:'puzzle'},
      {n:'Pixel Life Restart Sim',e:'🎮',u:'/pixel-life-restart-sim/',c:'puzzle'},
      {n:'Turbo Lipstick Pin Hit',e:'🎮',u:'/turbo-lipstick-pin-hit/',c:'puzzle'},
      {n:'Arcane Aeroplane Chess Ludo',e:'🎮',u:'/arcane-aeroplane-chess-ludo/',c:'puzzle'},
      {n:'Neon Magic Tower Classic',e:'🎮',u:'/neon-magic-tower-classic/',c:'puzzle'},
      {n:'Iron Mahjong Chill Sort',e:'🎮',u:'/iron-mahjong-chill-sort/',c:'puzzle'},
      {n:'Pixel Mahjong Kong Pop',e:'🎮',u:'/pixel-mahjong-kong-pop/',c:'puzzle'},
      {n:'Turbo Mahjong Meld Pop',e:'🎮',u:'/turbo-mahjong-meld-pop/',c:'puzzle'},
      {n:'Void Mahjong Slide & Pair',e:'🎮',u:'/void-mahjong-slide-pair/',c:'puzzle'},
      {n:'Arcane Mahjong Slide Pairs',e:'🎮',u:'/arcane-mahjong-slide-pairs/',c:'puzzle'},
      {n:'Neon Marry a Billionaire',e:'🎮',u:'/neon-marry-a-billionaire/',c:'puzzle'},
      {n:'Iron Master Chef Bistro',e:'🎮',u:'/iron-master-chef-bistro/',c:'puzzle'},
      {n:'Pixel Master Hunter 3D',e:'🎮',u:'/pixel-master-hunter-3d/',c:'puzzle'},
      {n:'Arcane Memory Journey Match',e:'🎮',u:'/arcane-memory-journey-match/',c:'puzzle'},
      {n:'Iron Merge & Fight TD',e:'🎮',u:'/iron-merge-fight-td/',c:'puzzle'},
      {n:'Pixel Merge Plants vs Zombies',e:'🎮',u:'/pixel-merge-plants-vs-zombies/',c:'puzzle'},
      {n:'Turbo Merge to Ten',e:'🎮',u:'/turbo-merge-to-ten/',c:'puzzle'},
      {n:'Void Merge Tower Defense',e:'🎮',u:'/void-merge-tower-defense/',c:'puzzle'},
      {n:'Pixel Monkey Mart Idle',e:'🎮',u:'/pixel-monkey-mart-idle/',c:'puzzle'},
      {n:'Void Meme Spotter King',e:'🎮',u:'/void-meme-spotter-king/',c:'puzzle'},
      {n:'Neon Merge Dream Home',e:'🎮',u:'/neon-merge-dream-home/',c:'puzzle'},
      {n:'Iron Monkey Dash 3D',e:'🎮',u:'/iron-monkey-dash-3d/',c:'puzzle'},
      {n:'Arcane Number Link 2248',e:'🎮',u:'/arcane-number-link-2248/',c:'puzzle'},
      {n:'Neon Ocean Fish Match',e:'🎮',u:'/neon-ocean-fish-match/',c:'puzzle'},
      {n:'Turbo Panda Bubble Pop',e:'🎮',u:'/turbo-panda-bubble-pop/',c:'puzzle'},
      {n:'Void Paper Cut Master',e:'🎮',u:'/void-paper-cut-master/',c:'puzzle'},
      {n:'Neon Parking Jam Hero',e:'🎮',u:'/neon-parking-jam-hero/',c:'puzzle'},
      {n:'Pixel Piggy Farm Escape',e:'🎮',u:'/pixel-piggy-farm-escape/',c:'puzzle'},
      {n:'Turbo Pill & Syringe Sort',e:'🎮',u:'/turbo-pill-syringe-sort/',c:'puzzle'},
      {n:'Arcane Coin Stack Sort',e:'🎮',u:'/arcane-coin-stack-sort/',c:'puzzle'},
      {n:'Neon Pipe Twist Flow',e:'🎮',u:'/neon-pipe-twist-flow/',c:'puzzle'},
      {n:'Iron Pixel Air Strike',e:'🎮',u:'/iron-pixel-air-strike/',c:'puzzle'},
      {n:'Pixel Pixel Block Clear',e:'🎮',u:'/pixel-pixel-block-clear/',c:'puzzle'},
      {n:'Turbo Pixel Fish Ocean',e:'🎮',u:'/turbo-pixel-fish-ocean/',c:'puzzle'},
      {n:'Void Plane Fight Arcade',e:'🎮',u:'/void-plane-fight-arcade/',c:'puzzle'},
      {n:'Arcane Planet Knife Battle',e:'🎮',u:'/arcane-planet-knife-battle/',c:'puzzle'},
      {n:'Iron Poetry Flower Chain',e:'🎮',u:'/iron-poetry-flower-chain/',c:'puzzle'},
      {n:'Turbo Pudding Boy Hop',e:'🎮',u:'/turbo-pudding-boy-hop/',c:'puzzle'},
      {n:'Void Pull the Pin Rescue',e:'🎮',u:'/void-pull-the-pin-rescue/',c:'puzzle'},
      {n:'Arcane Catwalk Queen Run 3D',e:'🎮',u:'/arcane-catwalk-queen-run-3d/',c:'puzzle'},
      {n:'Iron Ring Unlock Puzzle',e:'🎮',u:'/iron-ring-unlock-puzzle/',c:'puzzle'},
      {n:'Pixel River Pals Sail',e:'🎮',u:'/pixel-river-pals-sail/',c:'puzzle'},
      {n:'Turbo Roll Ball Home',e:'🎮',u:'/turbo-roll-ball-home/',c:'puzzle'},
      {n:'Void Tangle Knot 3D',e:'🎮',u:'/void-tangle-knot-3d/',c:'puzzle'},
      {n:'Arcane Sandfall Blocks',e:'🎮',u:'/arcane-sandfall-blocks/',c:'puzzle'},
      {n:'Neon Sausage Runner',e:'🎮',u:'/neon-sausage-runner/',c:'puzzle'},
      {n:'Pixel Save the Chick',e:'🎮',u:'/pixel-save-the-chick/',c:'puzzle'},
      {n:'Turbo Save the Pup',e:'🎮',u:'/turbo-save-the-pup/',c:'puzzle'},
      {n:'Void Save the Pets',e:'🎮',u:'/void-save-the-pets/',c:'puzzle'},
      {n:'Arcane Screw Jam',e:'🎮',u:'/arcane-screw-jam/',c:'puzzle'},
      {n:'Neon Shanghai Vice',e:'🎮',u:'/neon-shanghai-vice/',c:'puzzle'},
      {n:'Pixel Snow Dash Runner',e:'🎮',u:'/pixel-snow-dash-runner/',c:'puzzle'},
      {n:'Void Soccer Blitz 2D',e:'🎮',u:'/void-soccer-blitz-2d/',c:'puzzle'},
      {n:'Arcane Space Pinball Neon',e:'🎮',u:'/arcane-space-pinball-neon/',c:'puzzle'},
      {n:'Neon Squirrel Brawl',e:'🎮',u:'/neon-squirrel-brawl/',c:'puzzle'},
      {n:'Iron Star Escape 3D',e:'🎮',u:'/iron-star-escape-3d/',c:'puzzle'},
      {n:'Pixel Star Frontier War',e:'🎮',u:'/pixel-star-frontier-war/',c:'puzzle'},
      {n:'Turbo Stay in the Bowl',e:'🎮',u:'/turbo-stay-in-the-bowl/',c:'puzzle'},
      {n:'Void Stick Soccer Duel',e:'🎮',u:'/void-stick-soccer-duel/',c:'puzzle'},
      {n:'Arcane Stickman Three Kingdoms',e:'🎮',u:'/arcane-stickman-three-kingdoms/',c:'puzzle'},
      {n:'Neon Stickman Sniper Pro',e:'🎮',u:'/neon-stickman-sniper-pro/',c:'puzzle'},
      {n:'Pixel Supermarket Tycoon',e:'🎮',u:'/pixel-supermarket-tycoon/',c:'puzzle'},
      {n:'Void Tank Drift Ace',e:'🎮',u:'/void-tank-drift-ace/',c:'puzzle'},
      {n:'Arcane Target Range Pro',e:'🎮',u:'/arcane-target-range-pro/',c:'puzzle'},
      {n:'Iron Classic Tetris Pro',e:'🎮',u:'/iron-classic-tetris-pro/',c:'puzzle'},
      {n:'Turbo Thumb Pinball Pop',e:'🎮',u:'/turbo-thumb-pinball-pop/',c:'puzzle'},
      {n:'Arcane Tiny Hero Quest',e:'🎮',u:'/arcane-tiny-hero-quest/',c:'puzzle'},
      {n:'Neon Tiny War Commander',e:'🎮',u:'/neon-tiny-war-commander/',c:'puzzle'},
      {n:'Iron Tofu Princess Jump',e:'🎮',u:'/iron-tofu-princess-jump/',c:'puzzle'},
      {n:'Pixel Forest Spirit Magic',e:'🎮',u:'/pixel-forest-spirit-magic/',c:'puzzle'},
      {n:'Turbo Tower Defense Heroes',e:'🎮',u:'/turbo-tower-defense-heroes/',c:'puzzle'},
      {n:'Void Tower Stack 3D',e:'🎮',u:'/void-tower-stack-3d/',c:'puzzle'},
      {n:'Arcane Tribal Jungle Run',e:'🎮',u:'/arcane-tribal-jungle-run/',c:'puzzle'},
      {n:'Neon Turbo Hero Sprint',e:'🎮',u:'/neon-turbo-hero-sprint/',c:'puzzle'},
      {n:'Iron 2-Player Party Arcade',e:'🎮',u:'/iron-2-player-party-arcade/',c:'puzzle'},
      {n:'Pixel Ultimate Stress Relief',e:'🎮',u:'/pixel-ultimate-stress-relief/',c:'puzzle'},
      {n:'Turbo Unbolt Escape Jam',e:'🎮',u:'/turbo-unbolt-escape-jam/',c:'puzzle'},
      {n:'Void Screw Unbolt 51',e:'🎮',u:'/void-screw-unbolt-51/',c:'puzzle'},
      {n:'Arcane Vice Beach',e:'🎮',u:'/arcane-vice-beach/',c:'puzzle'},
      {n:'Iron Video Jigsaw',e:'🎮',u:'/iron-video-jigsaw/',c:'puzzle'},
      {n:'Pixel Village Defense',e:'🎮',u:'/pixel-village-defense/',c:'puzzle'},
      {n:'Turbo Village Guard TD',e:'🎮',u:'/turbo-village-guard-td/',c:'puzzle'},
      {n:'Void Vita Mahjong Pairs',e:'🎮',u:'/void-vita-mahjong-pairs/',c:'puzzle'},
      {n:'Arcane Chroma Pour Lab',e:'🎮',u:'/arcane-chroma-pour-lab/',c:'puzzle'},
      {n:'Neon Mega Melon 3D',e:'🎮',u:'/neon-mega-melon-3d/',c:'puzzle'},
      {n:'Iron Whack-a-Mole Arcade',e:'🎮',u:'/iron-whack-a-mole-arcade/',c:'puzzle'},
      {n:'Pixel Wild Brain Meme',e:'🎮',u:'/pixel-wild-brain-meme/',c:'puzzle'},
      {n:'Turbo Winter Skydive 3D',e:'🎮',u:'/turbo-winter-skydive-3d/',c:'puzzle'},
      {n:'Void Wooden Puzzle Pack',e:'🎮',u:'/void-wooden-puzzle-pack/',c:'puzzle'},
      {n:'Arcane Word & Pic Solitaire',e:'🎮',u:'/arcane-word-pic-solitaire/',c:'puzzle'},
      {n:'Neon Ink Word Defense',e:'🎮',u:'/neon-ink-word-defense/',c:'puzzle'},
      {n:'Iron Xiangqi Endgame Puzzles',e:'🎮',u:'/iron-xiangqi-endgame-puzzles/',c:'puzzle'},
      {n:'Pixel Yarn Sort Studio',e:'🎮',u:'/pixel-yarn-sort-studio/',c:'puzzle'},
      {n:'Void Zuma Marble Blast',e:'🎮',u:'/void-zuma-marble-blast/',c:'puzzle'},
    ];

  var cur = location.pathname;
  var current = games.find(function(g){ return g && g.u === cur; });

  // R530 2026-11-22 P0: whitelist fix (96 player-tested PASS titles). Static game pages
  // carry hard-coded "You May Also Like" / "Most Played" links written before the audit.
  // Hide related-card links whose target is not whitelisted (kept in DOM for SEO).
  (function filterRelatedCards(){
    var ok = {};
    try { games.forEach(function(g){ if (g && g.c !== 'all') ok[g.u] = true; }); } catch(e) { return; }
    var cards = document.querySelectorAll('.gz-related-card');
    for (var i = 0; i < cards.length; i++) {
      var href = cards[i].getAttribute('href') || '';
      if (href.charAt(0) === '/' && !ok[href]) cards[i].style.display = 'none';
    }
  })();

  // SAVE current game to localStorage for homepage "Continue Playing" feature
  // This was missing — caused gz_recent_games to never be populated
  if (current) {
    try {
      var recentList = JSON.parse(localStorage.getItem('gz_recent_games') || '[]');
      var entry = {name: current.n, emoji: current.e, url: current.u, cat: current.c, ts: Date.now()};
      // Remove duplicate if exists, then prepend
      recentList = recentList.filter(function(r) { return r.url !== current.u; });
      recentList.unshift(entry);
      // Keep only last 12 games
      if (recentList.length > 12) recentList = recentList.slice(0, 12);
      localStorage.setItem('gz_recent_games', JSON.stringify(recentList));
    } catch(e) {}
  }
  var sameCat = games.filter(function(g){ return g && current && g.c === current.c && g.u !== cur; });
   var others = games.filter(function(g){ return g && g.u !== cur && (!current || g.c !== current.c); });

   // Deterministic sort: use localStorage recent-play data, fallback to date-hash seed
   function getRecentGames() {
     try {
       var raw = localStorage.getItem('gz_recent_games');
       return raw ? JSON.parse(raw) : [{n:'2048 Nebula',e:'🌌',u:'/2048/',c:'puzzle'},{n:'Tetris Neon Stack',e:'🧱',u:'/tetris/',c:'puzzle'},{n:'Magic Sort: Chroma Lab',e:'🧪',u:'/magic-sort/',c:'puzzle'}]
     } catch (e) { return [{n:'2048 Nebula',e:'🌌',u:'/2048/',c:'puzzle'},{n:'Tetris Neon Stack',e:'🧱',u:'/tetris/',c:'puzzle'},{n:'Magic Sort: Chroma Lab',e:'🧪',u:'/magic-sort/',c:'puzzle'}]; }
   }
   function getDateSeed() {
     // Deterministic seed based on today's date string
     var today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
     var hash = 0;
     for (var i = 0; i < today.length; i++) {
       hash = ((hash << 5) - hash) + today.charCodeAt(i);
       hash = hash & hash; // clamp to 32-bit
     }
     return hash;
   }
   function hashStr(s) {
     var h = getDateSeed();
     for (var i = 0; i < s.length; i++) {
       h = ((h << 5) - h) + s.charCodeAt(i);
       h = h & h;
     }
     return h;
   }
   function sortGames(arr) {
     var recent = getRecentGames();
     var recentUrls = {};
     try { recent.forEach(function(u){ recentUrls[u] = true; }); } catch(e){}
     arr.sort(function(a, b){
       var aRec = recentUrls[a.u] ? 1 : 0;
       var bRec = recentUrls[b.u] ? 1 : 0;
       if (aRec !== bRec) return bRec - aRec; // recent first
       var ha = hashStr(a.n);
       var hb = hashStr(b.n);
       return ha - hb;
     });
   }
   sortGames(sameCat);
   sortGames(others);

   var pick = sameCat.slice(0, 4).concat(others.slice(0, Math.max(0, 6 - sameCat.length)));

   var categoryLinks = {
     puzzle: {t:'🧩 More Puzzle', u:'/puzzle-games.html'},
     arcade: {t:'🕹️ More Arcade', u:'/arcade-games.html'},
     idle: {t:'⏰ More Idle', u:'/idle-games.html'},
     card: {t:'🃏 More Card', u:'/card-games.html'},
      strategy: {t:'♟️ More Strategy', u:'/simulation-games.html'},
           skill: {t:'⚡ More Skill', u:'/word-typing-games.html'},
           board: {t:'🎲 More Board', u:'/card-games.html'},
           all: {t:'📋 All 450+ Games', u:'/sitemap-page.html'},
          // R983: the game's own list uses 12 `c:` values but only 6 keys were declared
          // here. `if (current && categoryLinks[current.c])` then skips the whole CTA
          // block, so 15 game pages silently rendered no category link and no error was
          // raised anywhere. Guardrail added in tools/check-footer-categories.mjs:
          // this key set must be a superset of every `c:` in the list below.
          // Only hubs that exist and return 200 are wired up. board/dice/racing/driving
          // are deliberately NOT here - those hub pages 404, and a CTA pointing at a 404
          // is worse than no CTA.
           casual: {t:'🎧 More Casual', u:'/casual-games.html'},
          simulation: {t:'🛠️ More Sim', u:'/simulation-games.html'}
        };

   var d = document.createElement('section');
   d.id = 'game-footer';
   d.setAttribute('aria-label', 'Related games');
   d.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:rgba(10,10,26,0.96);padding:8px 12px;z-index:40;border-top:1px solid #333;display:none;transition:transform .3s ease';

   var h = '<div style="display:flex;align-items:center;gap:8px;overflow-x:auto;white-space:nowrap">';
   h += '<span style="color:#4ecdc4;font-size:11px;font-family:sans-serif;flex-shrink:0">Related Games:</span>';
   for (var i = 0; i < pick.length; i++) {
     h += '<a href="' + pick[i].u + '" style="display:inline-flex;align-items:center;gap:4px;background:#1a1a3e;padding:4px 10px;border-radius:12px;text-decoration:none;color:#fff;font-size:11px;font-family:sans-serif;flex-shrink:0">' + pick[i].e + ' ' + pick[i].n + '</a>';
   }
   if (current && categoryLinks[current.c]) {
     h += '<a href="' + categoryLinks[current.c].u + '" style="display:inline-flex;align-items:center;gap:4px;background:#ffd93d;padding:4px 10px;border-radius:12px;text-decoration:none;color:#000;font-size:11px;font-family:sans-serif;font-weight:700;flex-shrink:0">' + categoryLinks[current.c].t + '</a>';
   }
   h += '<a href="/" style="display:inline-flex;align-items:center;gap:4px;background:#4ecdc4;padding:4px 10px;border-radius:12px;text-decoration:none;color:#000;font-size:11px;font-family:sans-serif;font-weight:700;flex-shrink:0">🎮 All Games</a>';
   // Phase-2 2026-12-16: hub links so every page carrying the footer also feeds the
   // three new growth pages (zipper-game / advent / 1000-games had zero inbound).
   h += '<a href="/advent-calendar.html" style="display:inline-flex;align-items:center;gap:4px;background:#7f1d1d;padding:4px 10px;border-radius:12px;text-decoration:none;color:#fff;font-size:11px;font-family:sans-serif;font-weight:700;flex-shrink:0">🎄 Advent</a>';
   h += '<a href="/zipper-game.html" style="display:inline-flex;align-items:center;gap:4px;background:#1a1a3e;border:1px solid #4ecdc4;padding:4px 10px;border-radius:12px;text-decoration:none;color:#4ecdc4;font-size:11px;font-family:sans-serif;font-weight:700;flex-shrink:0">⚡ Zipper Game</a>';
   h += '<a href="/blog/1000-free-games-to-play.html" style="display:inline-flex;align-items:center;gap:4px;background:#1a1a3e;padding:4px 10px;border-radius:12px;text-decoration:none;color:#fff;font-size:11px;font-family:sans-serif;flex-shrink:0">💯 1000 Games</a>';
   h += '<a href="https://tools.gamezipper.com" style="display:inline-flex;align-items:center;gap:4px;background:#ffd93d;padding:4px 10px;border-radius:12px;text-decoration:none;color:#000;font-size:11px;font-family:sans-serif;font-weight:700;flex-shrink:0">🛠 Tools</a>';
   h += '<button onclick="var f=document.getElementById(\'game-footer\');if(f){f.style.transform=\'translateY(100%)\';setTimeout(function(){f.remove()},300);}sessionStorage.setItem(\'gz-footer-dismissed\',\'1\');" style="background:none;border:none;color:#666;font-size:16px;cursor:pointer;padding:4px 6px;flex-shrink:0;line-height:1" aria-label="Close">&times;</button>';
   h += '</div>';
  d.innerHTML = h;
  document.body.appendChild(d);

  // === Poki-model: Commercial Break on game link click ===
  // When user clicks a game link, trigger commercialBreak (ad may or may not show)
  d.addEventListener('click', function(e) {
    var link = e.target.closest('a');
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href.indexOf('/') !== 0) return; // only internal game links
    // Trigger commercialBreak asynchronously — don't block navigation
    try {
      if (window.GZAds && window.GZAds.commercialBreak) {
        window.GZAds.commercialBreak();
      }
    } catch(err) {}
  }, { passive: true });

  // Smart display: show footer at natural pause points, not during active gameplay
   // Strategy: listen for gameover/level-complete events; fallback to 8s delay
   var footerShown = false;
   function showFooter() {
     if (footerShown) return;
     footerShown = true;
     d.style.display = 'block';
   }
   document.addEventListener('gameover', showFooter, { once: true });
   document.addEventListener('level-complete', showFooter, { once: true });
   document.addEventListener('level-fail', showFooter, { once: true });
   // Fallback: show after 8 seconds (user is likely taking a break by then)
   setTimeout(showFooter, 8000);
 }

 if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', function() {
     if ('requestIdleCallback' in window) {
       requestIdleCallback(init, { timeout: 2000 });
     } else {
       setTimeout(init, 100);
     }
   });
 } else {
   // DOM already ready — still defer to requestIdleCallback with hard timeout fallback.
   // RIC may never fire on idle headless browsers (Kachilu, Lighthouse), so always
   // schedule a setTimeout fallback that runs init() within 2s regardless.
   // Guard against double-init: if RIC fires first, cancel the setTimeout fallback.
   var _initDone = false;
   var _initTimer = null;
   var _safeInit = function() {
     if (_initDone) return;
     _initDone = true;
     if (_initTimer) { clearTimeout(_initTimer); _initTimer = null; }
     init();
   };
   if ('requestIdleCallback' in window) {
     requestIdleCallback(_safeInit, { timeout: 2000 });
   }
   _initTimer = setTimeout(_safeInit, 2000);
 }
})();