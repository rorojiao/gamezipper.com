/* Shared game finder. The static catalog stays available when scripts are unavailable. */
(() => {
  const home = document.querySelector('#gz-pk-home');
  const root = home || document.querySelector('#gz-cat-page');
  if (!root || typeof GAMES === 'undefined') return;
  const cat = root.dataset.cat || '';
  const live = GAMES.filter(g => g.status === 'live').map(g => ({...g, slug:g.url.slice(1,-1)}));
  const byId = new Map(live.map(g => [g.slug,g]));
  const resolve = slugs => Array.from(new Set(slugs)).map(id=>byId.get(id)).filter(Boolean);
  const read = key => {
    try {
      const rows = JSON.parse(localStorage.getItem(key));
      return Array.isArray(rows) ? resolve(rows.map(r=>typeof r === 'string' ? r : r.slug || r.url?.split('/')[1])) : [];
    } catch { return []; }
  };
  const saved = new Set(read('gz_saved_v1').map(g=>g.slug));
  const recent = read('gz_recent_games').slice(0,6);
  const esc = str => String(str).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const icons = {
    heart:'M20.8 5.9a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.3a5.5 5.5 0 0 0 0-7.8Z',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    random:'M3 6h3C12 6 12 18 18 18h3m-4-4 4 4-4 4M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-4-4 4 4-4 4',
    book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
    play:'M6 4v16l14-8Z', grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    flash:'M14 2 4 14h7l-1 8 10-12h-7Z'
  };
  const icon = key => '<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
  // Assign genres by actual play. Legacy names are not reliable.
  const groups = [
    ["puzzle", "Puzzle", "magic-sort", "2048 tetris magic-sort glacier-rescue hanafuda-rings orbit-marble potion-pantry pixel-ball-laser-bounce arcane-arrow-out-3d turbo-car-klotski-3d pixel-cube-chain-2048 neon-gomoku-ai-pro iron-ink-riddle arcane-idiom-hero-202 pixel-kitty-match-3d void-mahjong-slide-pair arcane-mahjong-slide-pairs iron-poetry-flower-chain void-tangle-knot-3d"],
    ["arcade", "Arcade", "tetris", "tetris abyss-whale alpine-courier neon-abyss-squad asteroid-siege aurora-turret neon-reef-drift orbit-marble stack-the-sun pixel-ball-laser-bounce pixel-hoop-dunk-master iron-monkey-dash-3d arcane-catwalk-queen-run-3d turbo-stay-in-the-bowl iron-whack-a-mole-arcade saltline turbo-tails starship-dogfight pelican-on-a-bike turbo-pals-grand-prix"],
    ["casual", "Casual", "pixel-kitty-match-3d", "magic-sort abyss-whale dawn-watch glacier-rescue potion-pantry stack-the-sun pixel-kitty-match-3d what-the-water-keeps pelican-on-a-bike turbo-stay-in-the-bowl arcane-catwalk-queen-run-3d iron-poetry-flower-chain iron-whack-a-mole-arcade"],
    ["card", "Cards & board", "neon-gomoku-ai-pro", "neon-gomoku-ai-pro hanafuda-rings arcane-mahjong-slide-pairs void-mahjong-slide-pair 2048"],
    ["idle", "Tap & manage", "potion-pantry", "potion-pantry stack-the-sun iron-whack-a-mole-arcade pixel-hoop-dunk-master glacier-rescue"],
    ["racing", "Racing", "turbo-pals-grand-prix", "turbo-pals-grand-prix turbo-tails neon-reef-drift arcane-catwalk-queen-run-3d"],
    ["strategy", "Strategy", "aurora-turret", "aurora-turret neon-gomoku-ai-pro asteroid-siege turbo-car-klotski-3d"]
  ];
  const primary = live.filter(g => !g.editionOf);
  const groupList = group => resolve(group[3].split(" ")).filter(g=>!g.editionOf);
  const top = resolve(['tetris','abyss-whale','magic-sort','starship-dogfight','turbo-pals-grand-prix','stack-the-sun','pixel-kitty-match-3d','neon-gomoku-ai-pro']);
  const picks = resolve(['alpine-courier','hanafuda-rings','pixel-ball-laser-bounce','void-mahjong-slide-pair','glacier-rescue','orbit-marble','void-tangle-knot-3d','saltline','turbo-tails','arcane-idiom-hero-202','potion-pantry','aurora-turret']).filter(g=>!g.editionOf);
  const priority = resolve([...top,...picks,...primary,...live].map(g=>g.slug));
  // Start with functional native links and the final grid dimensions, even on slow connections.
  const nav=document.querySelector('header.gz-pk-topnav') || document.createElement('header');
  root.querySelectorAll('[data-zip-initial]').forEach(el=>el.remove());
  nav.className='gz-pk-topnav';
  if(!nav.isConnected)nav.innerHTML='<div class="zip-bar"><a class="pk-logo" href="/" aria-label="GameZipper home"><img src="/gz-mark.svg" width="42" height="42" alt="">Game<span>Zipper</span></a>'+
    '<label class="pk-search">'+icon('search')+'<input id="pk-search" placeholder="Search games" type="search" aria-label="Search all games" autocomplete="off" maxlength="80"><kbd>/</kbd></label>'+
    '<nav aria-label="Shortcuts"><a href="/blog.html" title="Game guides" aria-label="Game guides">'+icon('book')+'<span>Guides</span></a><button id="zip-saved" aria-label="Saved games" aria-pressed="false" title="Saved games">'+icon('heart')+'<span>Saved</span></button><button id="zip-random" title="Play a random game" aria-label="Play a random game">'+icon('random')+'<span>Surprise me</span></button></nav></div>';
  if(!nav.isConnected)document.body.prepend(nav);
  const find=id=>document.getElementById(id);
  const q=find('pk-search');
  const chips=document.createElement('nav');
  chips.className='zip-tabs'; chips.setAttribute('aria-label','Browse by category');
  chips.innerHTML='<a href="/" data-group="">'+icon('grid')+'All games</a>'+groups.map(([id,label,thumb],i)=>
    '<a data-group="'+id+'" href="'+(i<5?'/'+id+'-games.html':'/?genre='+id)+'"><img width="26" height="26" alt="" src="/covers/s80/'+thumb+'.webp">'+label+'</a>').join('');
  const buttons = Array.from(chips.children);
  const heading = home?.querySelector('h1');
  if(heading){heading.removeAttribute('role');heading.removeAttribute('tabindex');heading.removeAttribute('style');heading.removeAttribute('title');heading.removeAttribute('onclick');heading.removeAttribute('onkeydown');heading.textContent='Free online games';}
  const discover = home?.querySelector('.zip-discover') || document.createElement('div'); discover.className='zip-discover';
  const results = document.createElement('section'); results.className='zip-results'; results.hidden=true;
  results.innerHTML='<div class="zip-row"><h2 aria-live="polite"></h2><select id="pk-sort" aria-label="Sort games"><option value="recommended">Recommended</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select></div><div class="zip-grid"></div><p class="zip-empty" hidden></p><button class="zip-reset">Browse all games</button>';
  // Match the static picture choices so hydration reuses the first request.
  const tileSizes='(max-width:360px) calc(50vw - 19px), (max-width:620px) calc(31vw - 6px), (max-width:800px) calc(23.3vw - 9px), (max-width:1080px) calc(18.64vw - 10px), min(14.52vw, 220px)';
  const coverSet=slug=>`/covers/s144/${slug}.webp 144w, /covers/s240/${slug}.webp 240w, /covers/s352/${slug}.webp 352w, /covers/${slug}.webp 408w`;
  const pending=typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const img=entry.target, slug=img.dataset.cover;
      pending.unobserve(img);
      img.sizes=tileSizes;
      img.srcset=coverSet(slug);
      img.src='/covers/'+slug+'.webp';
      delete img.dataset.cover;
    }
  },{rootMargin:'360px 0px'}) : null;
  const art=(slug,pos,section)=>{
    const attrs=pending && (section==='pk-new'||section==='pk-editions')
      ? 'data-cover="'+slug+'"'
      : 'sizes="'+(section==='pk-recent'?'58px':tileSizes)+'" srcset="'+coverSet(slug)+'" src="/covers/'+slug+'.webp"';
    return '<img width="408" height="408" '+(pos<8?'':'loading="lazy" ')+'decoding="async" '+attrs+' alt="">';
  };
  /* Card markup depends only on (game, pos<8, section) and the saved set. Memoise the string so a
     search keystroke that narrows 173 -> 19 -> 12 games re-serialises only the new entries instead
     of all 173 every time. Keyed by the saved-pressed state so the heart stays correct. */
  const cardCache=new Map();
  const card=(g,pos=100,section)=>{
    const key=g.url+'|'+(pos<8?'1':'0')+'|'+(section||'')+'|'+(saved.has(g.slug)?'1':'0');
    let html=cardCache.get(key);
    if(html)return html;
    html='<div class="zip-item"><a class="pk-card" href="'+g.url+'" aria-label="'+esc(g.name+(g.editionLabel?' · '+g.editionLabel:''))+'" title="'+esc(g.name)+'">'+(g.editionLabel?'<span class="edition-tag">'+esc(g.editionLabel)+'</span>':'')+'<div class="pk-art">'+art(g.editionOf||g.slug,pos,section)+'</div><span class="pk-title">'+esc(g.name)+'</span></a><button class="zip-save" type="button" data-save="'+g.slug+'" aria-label="Save '+esc(g.name)+'" aria-pressed="'+saved.has(g.slug)+'">'+icon('heart')+'</button></div>';
    if(cardCache.size>2000)cardCache.clear();
    cardCache.set(key,html);
    return html;
  };
  const row=(id,title,list,c='')=>'<section id="'+id+'" class="gz-pk-row '+c+'"><h2>'+title+'</h2><div class="zip-grid">'+list.map(g=>card(g,100,id)).join('')+'</div></section>';
  const view=history.state?.gzCatalog;
  const hero=find('gz-pk-hero');
  if(home){
    if(recent.length)hero.insertAdjacentHTML('beforebegin',row('pk-recent','Recently played',recent));
    hero.insertAdjacentHTML('beforeend',top.map(card).join(''));
    discover.append(heading,...(find('pk-recent')?[find('pk-recent')]:[]));
    // Do not reparent the iframe. Detaching it discards a player's in-progress board.
    root.insertBefore(discover,hero);
    const editions=priority.filter(g=>g.editionOf);
    hero.insertAdjacentHTML('afterend',row('pk-trending','More to play',picks.slice(0,6))+row('pk-new','Explore more games',priority.filter(g=>!top.includes(g)&&!picks.slice(0,6).includes(g)&&g.slug!=='2048'&&!g.editionOf))+
      '<details id="pk-editions" class="gz-pk-row"><summary>Other editions <span>'+live.filter(g=>g.editionOf).length+'</span></summary><p class="edition-note">Looking for an older title? These links use the same gameplay as the games above. Check the label on a card to see what you’ll play.</p><div class="zip-grid">'+editions.map(g=>'<a href="'+g.url+'">'+esc(g.name)+'</a>').join('')+'</div></details>');
    const watch=el=>el.querySelectorAll('img[data-cover]').forEach(img=>pending.observe(img));
    watch(find('pk-new'));
    const drawer=find('pk-editions');
    const hydrate=()=>{
      const grid=drawer.querySelector('.zip-grid');
      if(grid.querySelector('.zip-item'))return;
      grid.innerHTML=editions.map(g=>card(g,100,'pk-editions')).join('');
      watch(grid);
    };
    drawer.querySelector('summary').addEventListener('click',hydrate,{once:true});
    drawer.addEventListener('toggle',()=>{if(drawer.open)hydrate()});
    if(view?.editions)drawer.open=true;
    if(drawer.open)hydrate();
    find('gz-static-index')?.remove();
    const compact=matchMedia('(min-width:361px) and (max-width:620px), (min-width:801px) and (max-width:1080px)');
    const tail=Array.from(hero.querySelectorAll('.zip-item')).slice(-2);
    function balanceHero(){
      if(compact.matches)find('pk-trending').querySelector('.zip-grid').prepend(...tail);
      else hero.append(...tail);
    }
    balanceHero();
    compact.addEventListener?.('change', balanceHero);
    find('gz-home-static-links')?.remove();
  }
  // Keep native links and horizontal swipe. A separate control reveals every genre at once.
  const strip=document.createElement('div');
  strip.className='zip-tabstrip';
  chips.id='zip-categories';
  const expand=document.createElement('button');
  expand.className='zip-expand';
  expand.hidden=true;
  expand.type='button';
  expand.setAttribute('aria-controls',chips.id);
  expand.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  strip.append(chips,expand);
  root.prepend(strip);
  strip.after(results);
  let filter = groups.find(([id])=>id===(cat||new URLSearchParams(location.search).get('genre'))), savedOnly=false;
  const sort=find('pk-sort');
  // Use the same set and order as the genre links. Index titles once, including editions.
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/[&+]/g,' and ')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const genres = new Map(groups.flatMap(group =>
    [group[0],clean(group[1])].map(key=>[key,group])));
  for (const [key,id] of Object.entries({
    puzzles:'puzzle',cards:'card',board:'card','cards board':'card','card and board':'card',
    tap:'idle',management:'idle','tap and management':'idle',race:'racing'
  })) genres.set(key,genres.get(id));
  // The collection also has three narrower categories not shown in the rail.
  const collections = new Map([
    ['action', 'neon-abyss-squad abyss-whale alpine-courier asteroid-siege dawn-watch pixel-ball-laser-bounce iron-monkey-dash-3d saltline starship-dogfight'],
    ['sports', 'pixel-hoop-dunk-master pelican-on-a-bike'],
    ['words', 'iron-ink-riddle arcane-idiom-hero-202 iron-poetry-flower-chain']
  ]);
  collections.set('word', collections.get('words'));
  collections.set('sport', collections.get('sports'));
  const catalog = priority.map(game=>{
    const name=clean(game.name), slug=clean(game.slug);
    const tags=game.editionOf ? '' : clean((game.tags||[]).join(' '));
    return {game,name,slug,text:name+' '+slug+' '+tags};
  });
  function search(query) {
    const raw=clean(query);
    if(!raw)return [];
    const term=raw.replace(/^(?:(?:free|online|browser) )+/,'')
      .replace(/(?:^| )(?:(?:online|browser|free) )?games?(?: online)?$/,'').trim();
    if(!term || term==='all')return primary;
    if(genres.has(term))return groupList(genres.get(term));
    if(collections.has(term))return resolve(collections.get(term).split(' '));
    const words=term.split(' ');
    const exact=[],titles=[],matches=[];
    for(const {game,name,slug,text} of catalog){
      if(name===raw||name===term||slug===term)exact.push(game);
      else if(name.startsWith(term+' ')||slug.startsWith(term+' '))titles.push(game);
      else if(words.every(word=>text.includes(word)))matches.push(game);
    }
    return [...exact,...titles,...matches];
  }
  // These are links to other categories, never hits for an unmatched query.
  const alternatives=document.createElement('nav');
  alternatives.className='zip-suggest';
  alternatives.setAttribute('aria-label','Try another category');
  for(const id of ['puzzle','arcade','racing']){
    const link=buttons.find(btn=>btn.dataset.group===id).cloneNode(true);
    link.removeAttribute('aria-current');
    alternatives.append(link);
  }
  const empty=results.querySelector('.zip-empty');
  empty.after(alternatives);
  function refresh(){
    const query=q.value.trim().toLowerCase();
    const active=!!(query||filter||savedOnly);
    let list = query ? search(query) :
      savedOnly?resolve([...saved].reverse()):filter?groupList(filter):priority;
    if(sort.value!=='recommended')list=list.slice().sort((a,b)=>a.name.localeCompare(b.name)*(sort.value==='za'?-1:1));
    buttons.forEach(btn=>{if(!query&&!savedOnly&&btn.dataset.group===(filter?.[0]||''))btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')});
    find('zip-saved').setAttribute('aria-pressed',String(savedOnly&&!query));
    results.hidden=!active;
    root.classList.toggle('is-browsing',active);
    if(!active)return;
    const label=query?'Search results':savedOnly?'Saved games':filter[1]+' games';
    const heading=results.querySelector('h2,h1');
    heading.textContent=label+' · '+list.length;
    results.querySelector('.zip-grid').innerHTML=list.map(card).join('');
    empty.hidden=alternatives.hidden=!!list.length;
    empty.textContent=query?'No matches for “'+q.value.trim()+'”. Try a category below.':'Tap the heart on a game to save it here on this device.';
    sort.hidden=list.length<2;
  }
  const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
  /* INP fix (2027-01-01): each keystroke re-ran refresh() synchronously, rebuilding the whole result
     grid with <img> cards. On Android 9-11 (the largest mobile cohort, 55% of mobile PV) that cost
     400ms+ per key — the home page's p75 INP of 224-316ms in BI was this handler. Yield the search
     work off the input event: render after the frame so the key paints first. IME composition
     (keyCode 229 / isComposing) must not refresh mid-composition. */
  let pendingSearch=0;
  function scheduleSearch(){
    if(pendingSearch)return;
    // setTimeout (not rAF): rAF callbacks run BEFORE paint, so the heavy rebuild would still
    // delay the frame that shows the typed character. A 0ms timeout lets that frame paint first.
    pendingSearch=setTimeout(()=>{pendingSearch=0;if(!q.__composing)refresh()},0);
  }
  q.addEventListener('compositionstart',()=>{q.__composing=true});
  q.addEventListener('compositionend',()=>{q.__composing=false;scheduleSearch()});
  q.addEventListener('input',()=>{savedOnly=false;scheduleSearch()});
  q.addEventListener('keydown',e=>{if(!e.isComposing&&e.keyCode!==229&&e.key==='Enter'&&q.value.trim()){if(pendingSearch){clearTimeout(pendingSearch);pendingSearch=0}refresh();results.querySelector('a.pk-card')?.click()}});
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();q.focus();q.select()}
    if(e.key==='Escape'&&(q.value||savedOnly)){e.preventDefault();q.value='';savedOnly=false;refresh();goTop();q.focus({preventScroll:true})}
  });
  sort.onchange=refresh;
  results.querySelector('.zip-reset').onclick=()=>{if(!home||filter)location.href='/';else{q.value='';savedOnly=false;refresh();goTop();q.focus({preventScroll:true})}};
  find('zip-saved').onclick=()=>{savedOnly=!savedOnly;q.value='';refresh();goTop()};
  find('zip-random').onclick=()=>{location.href=primary[Math.floor(Math.random()*primary.length)].url};
  root.addEventListener('click',e=>{
    const btn=e.target.closest('[data-save]');if(!btn)return;
    const id=btn.dataset.save;
    if(saved.has(id))saved.delete(id);else saved.add(id);
    try{localStorage.setItem('gz_saved_v1',JSON.stringify([...saved]))}catch{}
    root.querySelectorAll('[data-save="'+id+'"]').forEach(b=>b.setAttribute('aria-pressed',saved.has(id)));
    if(savedOnly){refresh();(results.querySelector('[data-save]')||find('zip-saved')).focus()}
  });
  // The browser history entry owns this view. Keep personal queries out of URLs.
  q.value=q.value||view?.query||new URLSearchParams(location.search).get('q')||'';
  if(view){
    savedOnly=!!view.saved && !q.value;
    if(['az','za'].includes(view.sort))sort.value=view.sort;
  }
  function rememberView(card){
    const gzCatalog={query:q.value,sort:sort.value,saved:savedOnly};
    if(home)gzCatalog.editions=find("pk-editions")?.open;
    const box=card?.closest('.zip-item')?.getBoundingClientRect();
    if(box && box.bottom>0 && box.top<innerHeight){
      gzCatalog.anchor={path:card.pathname,top:box.top,recent:!!card.closest('#pk-recent')};
    }
    try{history.replaceState({...history.state,gzCatalog},'')}catch{}
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('a[href]') || event.target.closest('#zip-random'))rememberView(event.target.closest('a.pk-card'));
  },true);
  // Skip repetitive navigation and take keyboard users straight to playable results.
  document.querySelectorAll('a.gz-skip-link').forEach(a=>a.remove());
  const skip=document.createElement('button');
  skip.className='zip-skip';skip.type='button';skip.textContent='Skip to games';
  skip.onclick=()=>{
    const first=results.hidden?root.querySelector('#pk-recent a.pk-card, .pk-hero-game iframe, a.pk-card'):results.querySelector('a.pk-card');
    (first||q).focus();
  };
  nav.before(skip);
  if(!home)results.querySelector('h2').outerHTML='<h1 aria-live="polite"></h1>';
  refresh();
  document.body.classList.add('zip-ready');
  if(location.hash==='#pk-search')q.focus();
  // On history traversal, a new Recently played row can move the old card.
  // Let the browser handle cached pages and ordinary navigations.
  if(view?.anchor && performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
    const {path,top,recent:inRecent}=view.anchor;
    const target=Array.from(root.querySelectorAll('a.pk-card')).find(a=>a.pathname===path && !!a.closest('#pk-recent')===!!inRecent && a.getClientRects().length);
    if(target && Number.isFinite(top)){
      const restore=()=>{
        const r=target.closest('.zip-item').getBoundingClientRect();
        if(!r.height)return;
        const y=Math.max(0,Math.min(top,innerHeight-r.height));
        if(Math.abs(r.top-y)>1)window.scrollBy({top:r.top-y,behavior:'instant'});
      };
      restore();
      // Browser scroll restoration follows pageshow. Account for the final font metrics too.
      let interacted=false;
      const stop=()=>{interacted=true};
      for(const event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,stop,{once:true,passive:true});
      window.addEventListener('pageshow',e=>{
        if(e.persisted)return;
        const done=()=>{
          for(const event of ['wheel','touchstart','pointerdown','keydown'])window.removeEventListener(event,stop);
          if(!interacted)restore();
        };
        (document.fonts?.ready || Promise.resolve()).then(()=>requestAnimationFrame(done));
      },{once:true});
    }
  }
  function edges(){
    chips.classList.toggle('clip-left',chips.scrollLeft>1);
    chips.classList.toggle('clip-right',chips.scrollLeft+chips.clientWidth<chips.scrollWidth-1);
  }
  chips.addEventListener('scroll',edges,{passive:true});
  function reveal(link){
    if(!link)return;
    const bounds=chips.getBoundingClientRect(), rect=link.getBoundingClientRect();
    if(rect.left<bounds.left+4 || rect.right>bounds.right-4)
      chips.scrollLeft+=rect.left-bounds.left-(bounds.width-rect.width)/2;
  }
  function setExpanded(open){
    strip.classList.toggle('open',open);
    expand.setAttribute('aria-expanded',String(open));
    expand.setAttribute('aria-label',open?'Collapse categories':'Show all categories');
    expand.title=expand.getAttribute('aria-label');
    if(!open)reveal(chips.querySelector('[aria-current]'));
    edges();
  }
  function fitStrip(){
    // Measure the single row against the full width, including space taken by the toggle.
    const open=strip.classList.contains('open');
    strip.classList.remove('open');
    const fits=chips.scrollWidth<=strip.clientWidth+8;
    expand.hidden=fits;
    setExpanded(open&&!fits);
  }
  expand.onclick=()=>{
    const open=!strip.classList.contains('open');
    setExpanded(open);
    if(open && expand.matches(':focus-visible'))(chips.querySelector('[aria-current]')||buttons[0]).focus({preventScroll:true});
  };
  strip.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&strip.classList.contains('open')){
      e.preventDefault();e.stopPropagation();setExpanded(false);expand.focus();
    }
  });
  chips.addEventListener('focusin',e=>reveal(e.target.closest('a')));
  fitStrip();
  document.fonts?.ready.then(fitStrip);
  window.addEventListener('resize',fitStrip);
})();
