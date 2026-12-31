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
  const groups = [
    ['puzzle','Puzzle','magic-sort',/match|2048|2248|sort|sudoku|puzzle|number|maze|tangle|merge|block|tile|logic|clear|gomoku|word|idiom|jigsaw|link|spot|draw|riddle/],
    ['arcade','Arcade','tetris',/tetris|whale|alpine|courier|arcade|tower|rescue|turret|catch|shoot|aim|dash|run|hop|pop|bounce|jump|flap|rocket|stack|laser|war|knife|blast|siege|target|dogfight|strike|bullet|defen|speed|race|racing|drift|dunk/],
    ['casual','Casual','pixel-kitty-match-3d',/casual|pet|color|tower|sort|idle|letter|fruit|candy|match|whale|cat|kitty|relax|cute|dress|bowl|bloom|melon/],
    ['card','Cards & board','neon-gomoku-ai-pro',/card|mahjong|hanafuda|solitaire|gomoku|chess|board|memory|dice|poker/],
    ['idle','Tap & manage','potion-pantry',/idle|sim|tycoon|clinic|hospital|farm|restaurant|bistro|clicker|bakery|cafe|store|market|manager|hotel|shop|potion-pantry|stack-the-sun|merge-dream-home|mega-melon/],
    ['racing','Racing','turbo-pals-grand-prix',/racing|race|kart|prix|traffic|drift|car-|drive|motor/],
    ['strategy','Strategy','starship-dogfight',/defense|defence|tactics|turret|guard|commander|strategy|siege|gomoku|chess|tower-td/]
  ];
  const primary = live.filter(g => !g.editionOf);
  const groupList = group => primary.filter(g=>group[3].test([g.slug,g.cat==='puzzle'?'':g.cat,...(g.tags||[]).filter(t=>t!=='Puzzle')].join(' ').toLowerCase()));
  const top = resolve(['tetris','abyss-whale','magic-sort','starship-dogfight','turbo-pals-grand-prix','stack-the-sun','pixel-kitty-match-3d','neon-gomoku-ai-pro']);
  const picks = resolve(['alpine-courier','hanafuda-rings','pixel-ball-laser-bounce','void-mahjong-slide-pair','glacier-rescue','neon-mega-melon-3d','void-tangle-knot-3d','saltline','turbo-tails','turbo-judge-idiom-court','iron-shelf-match-master','sky-periscope']).filter(g=>!g.editionOf);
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
    '<a data-group="'+id+'" href="'+(i<5?'/'+id+'-games.html':'/?genre='+id)+'"><img width="26" height="26" alt="" src="/covers/'+thumb+'.webp">'+label+'</a>').join('');
  const buttons = Array.from(chips.children);
  const heading = home?.querySelector('h1');
  if(heading){heading.removeAttribute('role');heading.removeAttribute('tabindex');heading.removeAttribute('style');heading.removeAttribute('title');heading.removeAttribute('onclick');heading.removeAttribute('onkeydown');heading.textContent='Free online games';}
  const discover = home?.querySelector('.zip-discover') || document.createElement('div'); discover.className='zip-discover';
  const results = document.createElement('section'); results.className='zip-results'; results.hidden=true;
  results.innerHTML='<div class="zip-row"><h2 aria-live="polite"></h2><select id="pk-sort" aria-label="Sort games"><option value="recommended">Recommended</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select></div><div class="zip-grid"></div><p class="zip-empty" hidden></p><button class="zip-reset">Browse all games</button>';
  const card=(g,pos=100)=>'<div class="zip-item"><a class="pk-card" href="'+g.url+'" aria-label="'+esc(g.name+(g.editionLabel?' · '+g.editionLabel:''))+'" title="'+esc(g.name)+'">'+(g.editionLabel?'<span class="edition-tag">'+esc(g.editionLabel)+'</span>':'')+'<div class="pk-art"><img width="408" height="408" '+(pos<8?'':'loading="lazy" ')+'decoding="async" src="/covers/'+g.slug+'.webp" alt=""></div><span class="pk-title">'+esc(g.name)+'</span></a><button class="zip-save" type="button" data-save="'+g.slug+'" aria-label="Save '+esc(g.name)+'" aria-pressed="'+saved.has(g.slug)+'">'+icon('heart')+'</button></div>';
  const row=(id,title,list,c='')=>'<section id="'+id+'" class="gz-pk-row '+c+'"><h2>'+title+'</h2><div class="zip-grid">'+list.map(g=>card(g)).join('')+'</div></section>';
  const hero=find('gz-pk-hero');
  if(home){
    if(recent.length)hero.insertAdjacentHTML('beforebegin',row('pk-recent','Recently played',recent));
    hero.insertAdjacentHTML('beforeend',top.map(card).join(''));
    discover.append(heading,...(find('pk-recent')?[find('pk-recent')]:[]));
    // Do not reparent the iframe. Detaching it discards a player's in-progress board.
    root.insertBefore(discover,hero);
    hero.insertAdjacentHTML('afterend',row('pk-trending','More to play',picks.slice(0,6))+row('pk-new','Explore all games',priority.filter(g=>!top.includes(g)&&!picks.slice(0,6).includes(g)&&g.slug!=='2048'&&!g.editionOf))+
      row('pk-editions','Other editions',priority.filter(g=>g.editionOf)));
    find('pk-editions').querySelector('h2').insertAdjacentHTML('afterend','<p class="edition-note">These listings share gameplay with games above. The label shows which game opens.</p>');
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
  root.prepend(chips);chips.after(results);
  let filter = groups.find(([id])=>id===(cat||new URLSearchParams(location.search).get('genre'))), savedOnly=false;
  const sort=find('pk-sort');
  function refresh(){
    const query=q.value.trim().toLowerCase();
    const active=!!(query||filter||savedOnly);
    let list = query?priority.filter(g=>query.split(/\s+/).every(word=>[g.name,g.slug,...(g.tags||[])].join(' ').toLowerCase().includes(word))):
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
    const empty=results.querySelector('.zip-empty');empty.hidden=!!list.length;
    empty.textContent=query?'No matches for “'+q.value.trim()+'”. Try “sort”, “racing” or “2048”.':'Use the heart on any game to save it on this device.';
    sort.hidden=list.length<2;
  }
  const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
  q.addEventListener('input',()=>{savedOnly=false;refresh();goTop()});
  q.addEventListener('keydown',e=>{if(e.key==='Enter'&&q.value.trim())results.querySelector('a.pk-card')?.click()});
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();q.focus();q.select()}
    if(e.key==='Escape'&&(q.value||savedOnly||document.activeElement===q)){q.value='';savedOnly=false;refresh();q.blur()}
  });
  sort.onchange=refresh;
  results.querySelector('.zip-reset').onclick=()=>{if(!home||filter)location.href='/';else{q.value='';savedOnly=false;refresh();goTop()}};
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
  const view=history.state?.gzCatalog;
  q.value=q.value||view?.query||new URLSearchParams(location.search).get('q')||'';
  if(view){
    savedOnly=!!view.saved && !q.value;
    if(['az','za'].includes(view.sort))sort.value=view.sort;
  }
  function rememberView(){
    const gzCatalog={query:q.value,sort:sort.value,saved:savedOnly};
    try{history.replaceState({...history.state,gzCatalog},'')}catch{}
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('a[href]') || event.target.closest('#zip-random'))rememberView();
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
  const chip=chips.querySelector('[aria-current]');
  if(chip&&chip.offsetLeft+chip.offsetWidth>chips.clientWidth)chips.scrollLeft=chip.offsetLeft-40;
})();
